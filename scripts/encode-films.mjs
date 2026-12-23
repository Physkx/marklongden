import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { percentileBand } from './bake-cell.mjs';

const OUT_DIR = 'static/films';
const META_FILE = 'src/lib/content/film-meta.ts';

const FILMS = {
	'fig-conway': { clip: 'art/raw/fig-life-draft.mp4', crop: '432:432:291:0', mode: 'hold', hold: 3 },
	'fig-metamorphosis': {
		clip: 'art/raw/fig-metamorphosis-redo2.mp4',
		scale: 1200,
		mode: 'once'
	},
	'fig-cycle': {
		clip: 'art/raw/fig-circle-draft.mp4',
		crop: '432:432:283:0',
		mode: 'loop',
		loop: 0.8
	},
	'fig-regression': {
		clip: 'art/raw/h3/inheritance-web-20260909/p5-1200x504.mp4',
		mode: 'loop',
		loop: 0.6,
		offset: 48 / 24
	},
	'fig-painter': {
		clip: 'art/raw/fig-painter.mp4',
		mode: 'loop',
		loop: 0
	},
	'fig-hypergraph': {
		clip: 'art/raw/first-light-site.mp4',
		mode: 'once',
		loop: 0,
		scored: true,
		posterAt: 23.2,
		colour: true
	},
	'fig-scales': {
		clip: 'art/raw/fig-scales.mp4',
		scale: 800,
		crf: 29,
		mode: 'loop',
		loop: 0,
		offset: 228 / 30
	},
	'fig-wave': {
		clip: 'art/raw/fig-wave-geometric.mp4',
		mode: 'loop',
		loop: 0,
		colour: true
	},
	'fig-tribar': {
		clip: 'art/raw/fig-tribar.mp4',
		mode: 'loop',
		loop: 0
	},
	'fig-hopf': {
		clip: 'art/raw/fig-hopf.mp4',
		mode: 'loop',
		loop: 0,
		colour: true
	}
};

function ffmpeg(args) {
	const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
		stdio: 'inherit'
	});
	if (result.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
}

function probeDuration(clip) {
	const result = spawnSync('ffprobe', [
		'-v',
		'error',
		'-show_entries',
		'format=duration',
		'-of',
		'csv=p=0',
		clip
	]);
	if (result.status !== 0) throw new Error(`ffprobe failed on ${clip}`);
	return parseFloat(result.stdout.toString());
}

async function inkRange(still) {
	const [lo, hi] = await percentileBand(still);
	return [lo / 255, hi / 255];
}

const codec = (crf = 21) => ['-an', '-c:v', 'libx264', '-crf', String(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];

const colourCodec = (crf = 18) => [
	'-an', '-c:v', 'libx264', '-crf', String(crf), '-preset', 'slow',
	'-x264-params', 'aq-mode=3', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'
];
const codecFor = (film) => (film.colour ? colourCodec(film.crf) : codec(film.crf));

function probeSize(file) {
	const result = spawnSync('ffprobe', [
		'-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file
	]);
	if (result.status !== 0) throw new Error(`ffprobe failed on ${file}`);
	return result.stdout.toString().trim().split(',').map(Number);
}

async function poster(name, out, at = 0) {
	const frame = spawnSync('ffmpeg', [
		'-hide_banner', '-loglevel', 'error', '-ss', String(at), '-i', out, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'
	], { maxBuffer: 64 * 1024 * 1024 });
	if (frame.status !== 0) throw new Error(`ffmpeg failed reading ${out}`);
	const file = `${OUT_DIR}/${name}-poster.webp`;
	await sharp(frame.stdout).webp({ quality: 88, effort: 6 }).toFile(file);
	console.log(file);
}

await mkdir(OUT_DIR, { recursive: true });

const only = process.argv.slice(2);
for (const name of only) {
	if (!FILMS[name]) throw new Error(`unknown film "${name}"`);
}

for (const name of only.length ? only : Object.keys(FILMS)) {
	const film = FILMS[name];
	const out = `${OUT_DIR}/${name}.mp4`;
	const steps = [];
	if (film.crop) steps.push(`crop=${film.crop}`);
	if (film.scale) steps.push(`scale=${film.scale}:-2:flags=lanczos`);

	const start = film.offset ?? film.loop ?? 0;
	if (film.scored) {
		if ((await stat(film.clip)).size >= 25 * 1024 * 1024) throw new Error(`${name}: exceeds site budget`);
		const probe = spawnSync('ffprobe', [
			'-v', 'error', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', film.clip
		]);
		if (probe.status !== 0 || probe.stdout.toString().trim() !== 'h264\naac') {
			throw new Error(`${name}: expected H.264 and AAC`);
		}
		await copyFile(film.clip, out);
	} else if (start > 0) {
		if (start < film.loop) throw new Error(`${name}: offset must be >= loop`);
		const chain = steps.length ? `${steps.join(',')},` : '';
		const join =
			film.loop > 0
				? `xfade=transition=fade:duration=${film.loop}:offset=${(probeDuration(film.clip) - start - film.loop).toFixed(6)}`
				: 'concat=n=2:v=1:a=0';
		ffmpeg([
			'-i',
			film.clip,
			'-filter_complex',
			`[0:v]${chain}split[a][b];` +
				`[a]trim=start=${start},setpts=PTS-STARTPTS[main];` +
				`[b]trim=duration=${start},setpts=PTS-STARTPTS[head];` +
				`[main][head]${join}`,
			...codecFor(film),
			out
		]);
	} else {
		if (film.hold) steps.push(`tpad=stop_mode=clone:stop_duration=${film.hold}`);
		ffmpeg(['-i', film.clip, ...(steps.length ? ['-vf', steps.join(',')] : []), ...codecFor(film), out]);
	}
	console.log(out);
	if (film.colour) await poster(name, out, film.posterAt);
}

const meta = {};

for (const [name, film] of Object.entries(FILMS)) {
	const [inkMin, inkMax] = await inkRange(`art/src/${name}.png`);
	meta[name] = { inkMin, inkMax, mode: film.mode };
	if (film.colour) {
		const [w, h] = probeSize(`${OUT_DIR}/${name}.mp4`);
		Object.assign(meta[name], { colour: true, w, h });
	}
}

const rows = Object.keys(meta)
	.sort()
	.map((name) => {
		const { inkMin, inkMax, mode, colour, w, h } = meta[name];
		const sound = FILMS[name].scored ? ', scored: true' : '';
		const shown = colour ? `, colour: true, w: ${w}, h: ${h}` : '';
		return `\t'${name}': { inkMin: ${inkMin.toFixed(4)}, inkMax: ${inkMax.toFixed(4)}, mode: '${mode}'${sound}${shown} }`;
	})
	.join(',\n');

await writeFile(
	META_FILE,
	`type BaseFilmMeta = {
	inkMin: number;
	inkMax: number;
	mode: 'hold' | 'loop' | 'once';
	scored?: true;
};

export type PlateFilmMeta = BaseFilmMeta & { colour?: never };

export type ColourFilmMeta = BaseFilmMeta & { colour: true; w: number; h: number };

export type FilmMeta = PlateFilmMeta | ColourFilmMeta;

export const films: Record<string, FilmMeta> = {
${rows}
};
`
);
console.log(META_FILE);
