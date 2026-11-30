import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import sharp from 'sharp';

const SOURCE = 'art/frames/h3/fig-painter-v11-s2.png';
const STILL = 'art/src/fig-painter.png';
const RAW = 'art/raw/fig-painter.mp4';

const QUAD = [
	{ x: 378, y: 332 },
	{ x: 783, y: 356 },
	{ x: 782, y: 792 },
	{ x: 378, y: 803 }
];

const R = { x: 378, y: 332, w: 420, h: 471 };

const C = { x: 270, y: 220, w: 700, h: 785 };

const BRUSH = { x: 741, y: 536, w: 57, h: 38 };
const BRUSH_CUT = 175;
const BRUSH_SOFT = 45;
const BRUSH_ALPHA = 0.88;
const BRUSH_SCALE_Y = 0.55;
const BRUSH_ANCHOR_Y = 563;

const EDGE = { width: 8, grey: 48 };

const S = R.w / C.w;
const N = 192;
const LEVELS = 16;
const OUT_W = 1200;
const OUT_H = 1346;
const FPS = 24;

const P_STAR = {
	x: (R.x - S * C.x) / (1 - S),
	y: (R.y - S * C.y) / (1 - S)
};

const DW = Math.ceil(OUT_W / S);
const DH = Math.round((DW * C.h) / C.w);

const C_CENTRE = { x: C.x + C.w / 2, y: C.y + C.h / 2 };

function windowAt(t) {
	const scale = S ** (1 - t);
	const w = C.w * scale;
	const h = C.h * scale;
	const cx = P_STAR.x + scale * (C_CENTRE.x - P_STAR.x);
	const cy = P_STAR.y + scale * (C_CENTRE.y - P_STAR.y);
	return { x: cx - w / 2, y: cy - h / 2, w, h };
}

function roundBox(box) {
	const x = Math.round(box.x);
	const y = Math.round(box.y);
	return { x, y, w: Math.round(box.x + box.w) - x, h: Math.round(box.y + box.h) - y };
}

function srcToWorking(box) {
	return {
		x: ((box.x - C.x) * DW) / C.w,
		y: ((box.y - C.y) * DH) / C.h,
		w: (box.w * DW) / C.w,
		h: (box.h * DH) / C.h
	};
}

function solveHomography(src, dst) {
	const a = [];
	const b = [];
	for (let i = 0; i < 4; i++) {
		const { x, y } = src[i];
		const { x: u, y: v } = dst[i];
		a.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
		b.push(u);
		a.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
		b.push(v);
	}
	for (let col = 0; col < 8; col++) {
		let pivot = col;
		for (let row = col + 1; row < 8; row++) {
			if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
		}
		[a[col], a[pivot]] = [a[pivot], a[col]];
		[b[col], b[pivot]] = [b[pivot], b[col]];
		for (let row = 0; row < 8; row++) {
			if (row === col) continue;
			const f = a[row][col] / a[col][col];
			for (let k = col; k < 8; k++) a[row][k] -= f * a[col][k];
			b[row] -= f * b[col];
		}
	}
	const h = b.map((value, i) => value / a[i][i]);
	return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

function project(h, x, y) {
	const w = h[6] * x + h[7] * y + h[8];
	return { x: (h[0] * x + h[1] * y + h[2]) / w, y: (h[3] * x + h[4] * y + h[5]) / w };
}

function openSource(source) {
	return typeof source?.clone === 'function' ? source.clone() : sharp(source);
}

async function rectified(source) {
	const image = openSource(source).removeAlpha();
	const { width, height } = await image.metadata();
	const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
	const channels = info.channels;
	const corners = [
		{ x: R.x, y: R.y },
		{ x: R.x + R.w, y: R.y },
		{ x: R.x + R.w, y: R.y + R.h },
		{ x: R.x, y: R.y + R.h }
	];
	const inverse = solveHomography(corners, QUAD);
	const out = Buffer.alloc(width * height * channels, 255);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const source = project(inverse, x + 0.5, y + 0.5);
			const sx = source.x - 0.5;
			const sy = source.y - 0.5;
			const x0 = Math.floor(sx);
			const y0 = Math.floor(sy);
			const fx = sx - x0;
			const fy = sy - y0;
			const target = (y * width + x) * channels;
			for (let c = 0; c < channels; c++) {
				let acc = 0;
				for (let dy = 0; dy < 2; dy++) {
					for (let dx = 0; dx < 2; dx++) {
						const px = Math.min(width - 1, Math.max(0, x0 + dx));
						const py = Math.min(height - 1, Math.max(0, y0 + dy));
						const weight = (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy);
						acc += weight * data[(py * width + px) * channels + c];
					}
				}
				out[target + c] = Math.round(acc);
			}
		}
	}
	return sharp(out, { raw: { width, height, channels } }).png().toBuffer();
}

async function loadCrop(source) {
	const flat = await rectified(source);
	return sharp(flat)
		.extract({ left: C.x, top: C.y, width: C.w, height: C.h })
		.toBuffer();
}

async function brushSprite(base) {
	const from = roundBox(srcToWorking(BRUSH));
	const to = roundBox(
		srcToWorking({
			x: BRUSH.x,
			y: BRUSH_ANCHOR_Y + (BRUSH.y - BRUSH_ANCHOR_Y) * BRUSH_SCALE_Y,
			w: BRUSH.w,
			h: BRUSH.h * BRUSH_SCALE_Y
		})
	);
	const { data, info } = await sharp(base)
		.extract({ left: from.x, top: from.y, width: from.w, height: from.h })
		.raw()
		.toBuffer({ resolveWithObject: true });
	const rgba = Buffer.alloc(info.width * info.height * 4);
	for (let i = 0; i < info.width * info.height; i++) {
		const s = i * info.channels;
		const r = data[s];
		const g = data[s + 1];
		const b = data[s + 2];
		const lum = 0.299 * r + 0.587 * g + 0.114 * b;
		const cut = Math.min(1, Math.max(0, (BRUSH_CUT - lum) / BRUSH_SOFT));
		const o = i * 4;
		rgba[o] = r;
		rgba[o + 1] = g;
		rgba[o + 2] = b;
		rgba[o + 3] = Math.round(cut * BRUSH_ALPHA * 255);
	}
	const sprite = await sharp(rgba, {
		raw: { width: info.width, height: info.height, channels: 4 }
	})
		.resize(to.w, to.h, { fit: 'fill', kernel: 'lanczos3' })
		.png()
		.toBuffer();
	return { sprite, left: to.x, top: to.y };
}

async function compose(cropBuf) {
	const paste = roundBox(srcToWorking(R));
	let nested = await sharp(cropBuf)
		.resize(DW, DH, { fit: 'fill', kernel: 'lanczos3' })
		.toBuffer();
	const base = nested;
	const brush = await brushSprite(base);
	const inset = EDGE.width / 2;
	const ink = `rgb(${EDGE.grey},${EDGE.grey},${EDGE.grey})`;
	const edge = Buffer.from(
		`<svg width="${paste.w}" height="${paste.h}"><rect x="${inset}" y="${inset}" ` +
			`width="${paste.w - EDGE.width}" height="${paste.h - EDGE.width}" fill="none" ` +
			`stroke="${ink}" stroke-width="${EDGE.width}"/></svg>`
	);
	for (let k = 0; k < LEVELS; k++) {
		const small = await sharp(nested)
			.resize(paste.w, paste.h, { fit: 'fill', kernel: 'lanczos3' })
			.toBuffer();
		nested = await sharp(base)
			.composite([
				{ input: small, left: paste.x, top: paste.y },
				{ input: edge, left: paste.x, top: paste.y },
				{ input: brush.sprite, left: brush.left, top: brush.top }
			])
			.toBuffer();
	}
	return nested;
}

async function extractFrame(composed, t) {
	const win = roundBox(srcToWorking(windowAt(t)));
	const left = Math.max(0, Math.min(win.x, DW - 1));
	const top = Math.max(0, Math.min(win.y, DH - 1));
	const width = Math.max(1, Math.min(win.w, DW - left));
	const height = Math.max(1, Math.min(win.h, DH - top));
	return sharp(composed)
		.extract({ left, top, width, height })
		.resize(OUT_W, OUT_H, { fit: 'fill', kernel: 'lanczos3' })
		.png()
		.toBuffer();
}

export async function createDrosteRenderer(source = SOURCE) {
	const composed = await compose(await loadCrop(source));
	return { frame: (t) => extractFrame(composed, t) };
}

async function renderStillAndClip() {
	const renderer = await createDrosteRenderer();
	await mkdir('art/raw', { recursive: true });
	const dir = await mkdtemp(join('art/raw', '.droste-'));
	try {
		const still = join(dir, 'still.png');
		const clip = join(dir, 'clip.mp4');
		const frame0 = await renderer.frame(0);
		await writeFile(still, frame0);

		for (let i = 0; i < N; i++) {
			const t = i / N;
			const buf = i === 0 ? frame0 : await renderer.frame(t);
			await writeFile(join(dir, `frame_${String(i).padStart(4, '0')}.png`), buf);
			if (i % 32 === 0) console.log(`frame ${i}/${N}`);
		}

		const result = spawnSync(
			'ffmpeg',
			[
				'-y',
				'-framerate',
				String(FPS),
				'-i',
				join(dir, 'frame_%04d.png'),
				'-an',
				'-c:v',
				'libx264',
				'-crf',
				'12',
				'-preset',
				'slow',
				'-pix_fmt',
				'yuv420p',
				'-movflags',
				'+faststart',
				clip
			],
			{ stdio: 'inherit' }
		);
		if (result.status !== 0) throw new Error(`ffmpeg failed encoding ${RAW}`, { cause: result.error });
		await rename(still, STILL);
		await rename(clip, RAW);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
	console.log(STILL);
	console.log(RAW);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	await renderStillAndClip();
}
