import sharp from 'sharp';
import { readFile, readdir, mkdir, unlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CELL, quantiseStop } from '../src/lib/dither.ts';
import { films } from '../src/lib/content/film-meta.ts';
import { transparentDarkPlates } from '../src/lib/content/transparent-plates.ts';
import { readAppPalette } from './app-css-palette.mjs';
import { bakeCell, WIDTH } from './bake-cell.mjs';

const SRC_DIR = 'art/src';
const OUT_DIR = 'static/plates';
const SOURCE_DIR = 'static/plates/source';
const SIZES_FILE = 'src/lib/content/plate-sizes.ts';
const SOURCE_EXTENSIONS = ['webp', 'png', 'jpg', 'jpeg'];

const CELL_OPTIONS = {
	'fig-regression': { normalise: 'percentile' },
	'fig-scales': { normalise: 'percentile' },
	'fig-tribar': { normalise: 'percentile' }
};

const PAD = {
	staircase: { top: 0.0095, bottom: 0.0345, left: 0.012, right: 0.0226 }
};

const FIELD_RADIUS = {
	gallery: 0.467
};

const PAGE_PLATES = ['fig-bench-automaton-wide'];

const ESSAY_SURFACE_FIELD = (name) => name.startsWith('fig-');

async function pad(src, amounts) {
	if (!amounts) return src;

	const img = sharp(src);
	const { width, height } = await img.metadata();
	const { channels } = await img.stats();
	const [r, g, b] = channels.map((c) => c.max);

	return img
		.extend({
			top: Math.round(height * (amounts.top ?? 0)),
			bottom: Math.round(height * (amounts.bottom ?? 0)),
			left: Math.round(width * (amounts.left ?? 0)),
			right: Math.round(width * (amounts.right ?? 0)),
			background: { r, g, b }
		})
		.png()
		.toBuffer();
}

function clearOutsideField({ width, height, indices }, fieldRadius) {
	const canvasWidth = width * CELL;
	const canvasHeight = height * CELL;
	const fieldRadiusPx = Math.min(canvasWidth, canvasHeight) * fieldRadius;

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const cellX = x * CELL + Math.floor(CELL / 2);
			const cellY = y * CELL + Math.floor(CELL / 2);
			if (Math.hypot(cellX - canvasWidth / 2, cellY - canvasHeight / 2) > fieldRadiusPx) {
				indices[y * width + x] = 0;
			}
		}
	}
}

async function finishStaircase({ width, height, indices }) {
	const aligned = await sharp(findSource('staircase-proof'))
		.extract({ left: 169, top: 177, width: 2064, height: 1548 })
		.png()
		.toBuffer();
	const proof = await bakeCell(aligned);
	if (width !== 400 || height !== 300 || proof.width !== width || proof.height !== height) {
		throw new Error('Recheck staircase corner alignment before baking');
	}
	for (let y = 286; y < 292; y++) {
		const start = y * width + 185;
		indices.set(proof.indices.subarray(start, y * width + 207), start);
	}

	const shadowDepth = 42;
	for (let y = 278; y < height; y++) {
		const fade = Math.min(1, (height - 1 - y) / 6);
		for (let x = 0; x < width; x++) {
			const belowWall = y - 291 + Math.abs(x - 197) * (2 / 3);
			if (belowWall <= 0 || belowWall >= shadowDepth) continue;
			const ink = 0.185 * (1 - belowWall / shadowDepth) ** 2 * fade;
			const i = y * width + x;
			indices[i] = Math.max(indices[i], quantiseStop(ink, x, y));
		}
	}

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const roof = 10 + Math.abs(x - 199) * 0.61;
			const shadow = 291 + shadowDepth - Math.abs(x - 197) * (2 / 3);
			if (y < roof || y > shadow) indices[y * width + x] = 0;
		}
	}
}

async function writePlate({ width, height, indices }, out, ramp) {
	const channels = ramp[0].length;
	const px = Buffer.alloc(width * height * channels);
	for (let i = 0; i < indices.length; i++) px.set(ramp[indices[i]], i * channels);

	await sharp(px, { raw: { width, height, channels } })
		.resize({ width: WIDTH, kernel: 'nearest' })
		.png({ palette: false, compressionLevel: 9, effort: 10 })
		.toFile(out);
}

async function engraving(src, out) {
	const { width, height } = await sharp(src)
		.resize({ width: WIDTH })
		.webp({ quality: 86, effort: 6 })
		.toFile(out);

	return [width, height];
}

async function assertFieldClean(out, fieldRadius, field) {
	const { data, info } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
	const radius = Math.min(info.width, info.height) * fieldRadius;
	for (let y = 0; y < info.height; y++) {
		for (let x = 0; x < info.width; x++) {
			if (Math.hypot(x + 0.5 - info.width / 2, y + 0.5 - info.height / 2) <= radius + CELL) continue;
			const offset = (y * info.width + x) * info.channels;
			if (field.some((value, c) => data[offset + c] !== value)) {
				throw new Error(`${out}: stray ink at ${x},${y} outside the field`);
			}
		}
	}
}

function findSource(name) {
	for (const ext of SOURCE_EXTENSIONS) {
		const file = join(SRC_DIR, `${name}.${ext}`);
		if (existsSync(file)) return file;
	}
	return undefined;
}

async function prune(dir, keep, ext) {
	for (const file of await readdir(dir)) {
		if (file.endsWith(ext) && !keep.has(file)) {
			await unlink(join(dir, file));
			console.log(`removed ${join(dir, file)}`);
		}
	}
}

const galleryNames = [
	...(await readFile('src/lib/content/plates.ts', 'utf8')).matchAll(/name:\s*'([^']+)'/g)
].map((match) => match[1]);
if (!galleryNames.length) throw new Error('src/lib/content/plates.ts lists no gallery plates');

const plateNames = [
	...new Set([
		...galleryNames,
		'ouroboros',
		...PAGE_PLATES,
		...Object.keys(films).filter((name) => !films[name].colour)
	])
];

const palette = readAppPalette(await readFile('src/app.css', 'utf8'));
await mkdir(OUT_DIR, { recursive: true });
await mkdir(SOURCE_DIR, { recursive: true });

const sizes = {};
const sourceSizes = {};
const keptSlides = new Set();
const keptPlates = new Set();

for (const name of galleryNames) {
	const slide = findSource(`${name}-proof`) ? `${name}-proof` : name;
	const file = findSource(slide);
	if (!file) throw new Error(`${SRC_DIR} has no source for gallery plate "${name}"`);

	const engraved = join(SOURCE_DIR, `${slide}.webp`);
	sourceSizes[slide] = await engraving(await pad(file, PAD[slide]), engraved);
	keptSlides.add(`${slide}.webp`);
	console.log(engraved);
}

for (const name of plateNames) {
	const file = findSource(name);
	if (!file) throw new Error(`${SRC_DIR} has no source for plate "${name}"`);
	const cells = await bakeCell(await pad(file, PAD[name]), CELL_OPTIONS[name]);
	if (name === 'staircase') await finishStaircase(cells);
	if (FIELD_RADIUS[name]) clearOutsideField(cells, FIELD_RADIUS[name]);

	for (const theme of ['dark', 'light']) {
		const out = join(OUT_DIR, `${name}-${theme}.png`);
		const ramp =
			theme === 'dark' && ESSAY_SURFACE_FIELD(name)
				? [palette.dark.figPageRgb, ...palette.dark.ramp.slice(1)]
				: palette[theme].ramp;
		const transparentField = theme === 'dark' && transparentDarkPlates.has(name);
		await writePlate(cells, out, transparentField ? ramp.map((rgb, stop) => [...rgb, stop === 0 ? 0 : 255]) : ramp);
		if (FIELD_RADIUS[name]) await assertFieldClean(out, FIELD_RADIUS[name], ramp[0]);
		sizes[name] = await sharp(out).metadata().then(({ width, height }) => [width, height]);
		keptPlates.add(`${name}-${theme}.png`);
		console.log(out);
	}
}

await prune(OUT_DIR, keptPlates, '.png');
await prune(SOURCE_DIR, keptSlides, '.webp');

const table = (entries) =>
	Object.keys(entries)
		.sort()
		.map((name) => `\t'${name}': [${entries[name].join(', ')}]`)
		.join(',\n');

const sizesFile = `export const plateSizes: Record<string, [number, number]> = {
${table(sizes)}
};

export const plateSourceSizes: Record<string, [number, number]> = {
${table(sourceSizes)}
};
`;

await writeFile(SIZES_FILE, sizesFile);
console.log(SIZES_FILE);
