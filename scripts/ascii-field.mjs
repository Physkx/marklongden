#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = resolve(root, 'static/galaxy-ngc1300.webp');
const OUTPUT = resolve(root, 'src/lib/content/galaxy-field.ts');

const SIZE = 128;

const CROP = 840;

const SURVEY_W = 400;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decode(filter, width, height) {
	const result = spawnSync(
		'ffmpeg',
		['-v', 'error', '-i', SOURCE, '-vf', filter, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
		{ maxBuffer: 1 << 24 }
	);

	if (result.error) {
		console.error(`Could not run ffmpeg: ${result.error.message}`);
		console.error('Install it with: sudo apt install ffmpeg');
		process.exit(1);
	}
	if (result.status !== 0) {
		console.error(result.stderr.toString().trim() || `ffmpeg exited ${result.status}`);
		process.exit(1);
	}
	if (result.stdout.length !== width * height) {
		console.error(`Expected ${width * height} bytes from ffmpeg, got ${result.stdout.length}.`);
		process.exit(1);
	}
	return result.stdout;
}

const surveyH = Math.round((SURVEY_W * 912) / 1600);
const survey = decode(`scale=${SURVEY_W}:${surveyH},format=gray`, SURVEY_W, surveyH);

let weightSum = 0;
let xSum = 0;
let ySum = 0;
for (let y = 0; y < surveyH; y++) {
	for (let x = 0; x < SURVEY_W; x++) {
		const weight = Math.max(0, survey[y * SURVEY_W + x] / 255 - 0.55) ** 3;
		weightSum += weight;
		xSum += x * weight;
		ySum += y * weight;
	}
}

const probe = spawnSync('ffprobe', [
	'-v',
	'error',
	'-select_streams',
	'v:0',
	'-show_entries',
	'stream=width,height',
	'-of',
	'csv=p=0',
	SOURCE
]);
const [srcW, srcH] =
	probe.status === 0
		? probe.stdout.toString().trim().split(',').map(Number)
		: [1600, 912];

const coreX = (xSum / weightSum) * (srcW / SURVEY_W);
const coreY = (ySum / weightSum) * (srcH / surveyH);

const clamp = (v, lo, hi) => Math.round(Math.min(hi, Math.max(lo, v)));
const cropX = clamp(coreX - CROP / 2, 0, srcW - CROP);
const cropY = clamp(coreY - CROP / 2, 0, srcH - CROP);

const pixels = decode(
	`crop=${CROP}:${CROP}:${cropX}:${cropY},scale=${SIZE}:${SIZE}:flags=lanczos,format=gray`,
	SIZE,
	SIZE
);

let encoded = '';
for (const value of pixels) encoded += ALPHABET[value >> 2];

const sorted = [...pixels].sort((a, b) => a - b);
const mean = sorted.reduce((sum, v) => sum + v, 0) / sorted.length;
const percentile = (p) => sorted[Math.floor((sorted.length - 1) * p)];

const file = `export const FIELD_SIZE = ${SIZE};

export const FIELD_ALPHABET = '${ALPHABET}';

export const FIELD = '${encoded}';
`;

writeFileSync(OUTPUT, file);

console.log(`Wrote ${OUTPUT}`);
console.log(`  source ${srcW}x${srcH}, core at ${coreX.toFixed(0)},${coreY.toFixed(0)}`);
console.log(`  crop ${CROP}x${CROP} at ${cropX},${cropY} -> ${SIZE}x${SIZE}, ${encoded.length} chars`);
console.log(
	`  luminance: min ${sorted[0]}, p50 ${percentile(0.5)}, p90 ${percentile(0.9)}, ` +
		`p99 ${percentile(0.99)}, max ${sorted[sorted.length - 1]}, mean ${mean.toFixed(1)}`
);
