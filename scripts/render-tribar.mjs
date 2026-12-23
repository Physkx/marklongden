import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { INK, agedSheet } from './parchment.mjs';

const SIZE = 1200;
const SS = 2;
const RASTER = SIZE * SS;
const FRAMES = 96;
const FPS = 24;
const TILES_PER_CYCLE = 3;

const OUT_STILL = 'art/src/fig-tribar.png';
const OUT_CLIP = 'art/raw/fig-tribar.mp4';

const SCALE = (1200 / 558) * SS;
const OFF_X = 0;
const OFF_Y = ((1200 - 530 * (1200 / 558)) / 2 - 8) * SS;

const G = [
	[0 * SCALE, -37.2 * SCALE],
	[33.1 * SCALE, 18.2 * SCALE],
	[-33.1 * SCALE, 19.0 * SCALE]
];

const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const scale = (a, s) => [a[0] * s, a[1] * s];

const r0 = 0.25;
const L = 7.0;

const C = [
	[148.0 * SCALE + OFF_X, 203.0 * SCALE + OFF_Y],
	[0, 0],
	[0, 0]
];
for (let m = 0; m < 2; m++) {
	const step = add(
		add(scale(G[m], r0 + 3), scale(G[(m + 1) % 3], L)),
		scale(G[(m + 2) % 3], r0)
	);
	C[m + 1] = add(C[m], step);
}

function maxS(j) {
	let uMax;
	if (j <= 3 - r0) {
		uMax = L - 3 + r0 + j;
	} else {
		const dj = j - (3 - r0);
		uMax = L - 3 + j + Math.sqrt(Math.max(0, r0 * r0 - dj * dj));
	}
	return 12 + (uMax / L) * 5;
}

function solve2x2(u, v, rhs) {
	const det = u[0] * v[1] - u[1] * v[0];
	return [(rhs[0] * v[1] - rhs[1] * v[0]) / det, (u[0] * rhs[1] - u[1] * rhs[0]) / det];
}

const lenG = Math.hypot(G[0][0], G[0][1]);

function lookupPixel(x, y) {
	const P = [x, y];
	for (let m = 0; m < 3; m++) {
		const mPrev = (m + 2) % 3;
		const mNext = (m + 1) % 3;
		const wVec = scale(G[mNext], -1);

		{
			const [a, b] = solve2x2(wVec, G[m], [P[0] - C[m][0], P[1] - C[m][1]]);
			if (a >= 0 && b >= 0) {
				const r = Math.hypot(a, b);
				const j = r - r0;
				if (j >= 0 && j <= 3) {
					const th = Math.atan2(b, a);
					const s = 8 + (th / (Math.PI / 2)) * 4;
					const dsPerUnit = 4 / (Math.max(r, 0.32) * (Math.PI / 2));
					return {
						m,
						s,
						j,
						dsPx: dsPerUnit / lenG,
						djPx: 1 / lenG,
						sMax: maxS(j),
						cylShade: 0
					};
				}
			}
		}

		{
			const start = add(C[mPrev], scale(G[mPrev], r0 + 3));
			const [u, j] = solve2x2(G[m], wVec, [P[0] - start[0], P[1] - start[1]]);
			if (u >= 0 && u <= L && j >= 0 && j <= 3) {
				const s = 3 + (u / L) * 5;
				return {
					m,
					s,
					j,
					dsPx: 5 / L / lenG,
					djPx: 1 / lenG,
					sMax: maxS(j),
					cylShade: 0
				};
			}
		}

		{
			const [rj, u] = solve2x2(G[m], G[mNext], [P[0] - C[m][0], P[1] - C[m][1]]);
			const j = rj - r0;
			if (u >= 0 && j >= 0 && j <= 3) {
				const s = 12 + (u / L) * 5;
				const sMax = maxS(j);
				if (s <= sMax) {
					return {
						m,
						s,
						j,
						dsPx: 5 / L / lenG,
						djPx: 1 / lenG,
						sMax,
						cylShade: 0
					};
				}
			}
		}

		{
			const [A, B] = solve2x2(G[m], G[mPrev], [P[0] - C[mPrev][0], P[1] - C[mPrev][1]]);
			const R = r0 + 3;
			const ratio = (B - A) / (R * Math.SQRT2);
			if (ratio >= Math.SQRT1_2 && ratio <= 1.0001) {
				const th = Math.PI / 4 + Math.acos(Math.min(1, ratio));
				const j = A + R * Math.cos(th);
				if (j >= 0 && j <= 3) {
					const u = (th - Math.PI / 4) / (Math.PI / 4);
					const s = u * 3;
					const foreshorten = Math.max(0.28, Math.sin(th - Math.PI / 4) * Math.SQRT2);
					const dsPerUnit = 3 / (R * (Math.PI / 4) * foreshorten);
					const cylShade = Math.pow(1 - u, 1.6);
					return {
						m,
						s,
						j,
						dsPx: dsPerUnit / lenG,
						djPx: 1 / lenG,
						sMax: maxS(j),
						cylShade
					};
				}
			}
		}
	}
	return null;
}

const lineHalfPx = 3.1 * SS;
const edgeHalfPx = 3.5 * SS;
const featherPx = 0.85 * SS;

let hitCount = 0;
for (let y = 0; y < RASTER; y++) {
	for (let x = 0; x < RASTER; x++) {
		if (lookupPixel(x + 0.5, y + 0.5)) hitCount++;
	}
}

const hitIdx = new Int32Array(hitCount);
const hitM = new Uint8Array(hitCount);
const hitS = new Float32Array(hitCount);
const hitJ = new Float32Array(hitCount);
const hitDsPx = new Float32Array(hitCount);
const hitStaticMask = new Float32Array(hitCount);
const hitCylShade = new Float32Array(hitCount);

let ptr = 0;
for (let y = 0; y < RASTER; y++) {
	const outY = y >> 1;
	for (let x = 0; x < RASTER; x++) {
		const hit = lookupPixel(x + 0.5, y + 0.5);
		if (!hit) continue;
		const { m, s, j, dsPx, djPx, sMax, cylShade } = hit;
		const outX = x >> 1;
		hitIdx[ptr] = outY * SIZE + outX;
		hitM[ptr] = m;
		hitS[ptr] = s;
		hitJ[ptr] = j;
		hitDsPx[ptr] = dsPx;
		hitCylShade[ptr] = cylShade;

		const fracJ = j - Math.floor(j);
		const distJ_px = Math.min(fracJ, 1 - fracJ) / djPx;
		const gridJMask =
			distJ_px <= lineHalfPx
				? 1
				: distJ_px >= lineHalfPx + featherPx
					? 0
					: 1 - (distJ_px - lineHalfPx) / featherPx;

		const distBoundJ_px = Math.min(j, 3 - j) / djPx;
		const distOcc_px = (sMax - s) / dsPx;
		const distEdge_px = Math.min(distBoundJ_px, distOcc_px);
		const edgeMask =
			distEdge_px <= edgeHalfPx
				? 1
				: distEdge_px >= edgeHalfPx + featherPx
					? 0
					: 1 - (distEdge_px - edgeHalfPx) / featherPx;

		hitStaticMask[ptr] = Math.max(gridJMask, edgeMask);
		ptr++;
	}
}

function startFfmpegPipe(outPath, crf = 18) {
	const proc = spawn(
		'ffmpeg',
		[
			'-hide_banner',
			'-loglevel',
			'error',
			'-y',
			'-f',
			'rawvideo',
			'-pix_fmt',
			'rgb24',
			'-s',
			`${SIZE}x${SIZE}`,
			'-r',
			String(FPS),
			'-i',
			'-',
			'-an',
			'-c:v',
			'libx264',
			'-crf',
			String(crf),
			'-preset',
			'slow',
			'-pix_fmt',
			'yuv420p',
			'-movflags',
			'+faststart',
			outPath
		],
		{ stdio: ['pipe', 'inherit', 'inherit'] }
	);
	const done = new Promise((resolve, reject) => {
		proc.on('close', (code) =>
			code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code} for ${outPath}`))
		);
	});
	return {
		write(buf) {
			if (!proc.stdin.write(buf)) {
				return new Promise((r) => proc.stdin.once('drain', r));
			}
			return Promise.resolve();
		},
		async close() {
			proc.stdin.end();
			await done;
		}
	};
}

await mkdir('art/raw', { recursive: true });

const sheet = agedSheet(SIZE);
const baseFrame = Buffer.alloc(SIZE * SIZE * 3);
for (let i = 0; i < SIZE * SIZE * 3; i++) {
	const v = sheet[i];
	baseFrame[i] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

const rawPipe = startFfmpegPipe(OUT_CLIP, 18);
const acc = new Float32Array(SIZE * SIZE);
const frameBuf = Buffer.alloc(SIZE * SIZE * 3);

const faceInk_arr = [0.86, 0.36, 0.58];
const prevInk_arr = [0.58, 0.86, 0.36];

for (let f = 0; f < FRAMES; f++) {
	const sOffset = (f / FRAMES) * TILES_PER_CYCLE;
	acc.fill(0);

	for (let k = 0; k < hitCount; k++) {
		const m = hitM[k];
		const s = hitS[k];
		const j = hitJ[k];
		const dsPx = hitDsPx[k];
		const staticMask = hitStaticMask[k];
		const cylShade = hitCylShade[k];

		const sShift = s - sOffset;
		const fracS = sShift - Math.floor(sShift);
		const distS_px = Math.min(fracS, 1 - fracS) / dsPx;
		const gridSMask =
			distS_px <= lineHalfPx
				? 1
				: distS_px >= lineHalfPx + featherPx
					? 0
					: 1 - (distS_px - lineHalfPx) / featherPx;
		const lineMask = gridSMask > staticMask ? gridSMask : staticMask;

		const u =
			sShift / 3 +
			0.19 * j +
			0.31 * m +
			0.06 * Math.sin(2 * Math.PI * (sShift / 3 - 0.25 * j));
		const v = (2 * sShift) / 3 - 0.28 * j + 0.53 * m;
		const c1 = Math.abs(Math.sin(Math.PI * u));
		const c2 = Math.abs(Math.sin(Math.PI * (v + 0.18 * Math.cos(2 * Math.PI * u))));
		const vein1 = c1 < 1 / 5.2 ? Math.pow(1 - c1 * 5.2, 1.8) : 0;
		const vein2 = c2 < 1 / 6.5 ? 0.7 * Math.pow(1 - c2 * 6.5, 2.0) : 0;
		const vein = vein1 > vein2 ? vein1 : vein2;

		const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * (sShift / 3 - 0.22 * j + 0.37 * m));
		const hatch = 0.5 + 0.5 * Math.cos(2 * Math.PI * (4 * sShift + 4 * j));

		const base =
			faceInk_arr[m] * (1 - 0.55 * cylShade) + prevInk_arr[m] * (0.55 * cylShade);
		let tileInk = base + 0.12 * (wave - 0.5) + 0.06 * (hatch - 0.5) - 0.3 * vein;
		if (tileInk < 0.16) tileInk = 0.16;
		else if (tileInk > 0.98) tileInk = 0.98;

		const idx = hitIdx[k];
		acc[idx] += tileInk * (1 - lineMask * 0.98) * 0.25;
	}

	baseFrame.copy(frameBuf);
	for (let i = 0; i < SIZE * SIZE; i++) {
		const a = acc[i];
		if (a > 0) {
			const i3 = i * 3;
			for (let c = 0; c < 3; c++) {
				const paper = sheet[i3 + c];
				const v = paper + (INK[c] - paper) * a;
				frameBuf[i3 + c] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
			}
		}
	}

	if (f === 0) {
		await sharp(frameBuf, { raw: { width: SIZE, height: SIZE, channels: 3 } })
			.png()
			.toFile(OUT_STILL);
		console.log(OUT_STILL);
	}

	await rawPipe.write(frameBuf);
}

await rawPipe.close();
console.log(OUT_CLIP);
