import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import sharp from 'sharp';

import { createDrosteRenderer } from '../scripts/render-droste.mjs';

const SIZE = 1216;
const OUT_W = 1200;
const OUT_H = 1346;

function syntheticSource() {
	const data = Buffer.alloc(SIZE * SIZE * 3);
	for (let y = 0; y < SIZE; y++) {
		for (let x = 0; x < SIZE; x++) {
			const o = (y * SIZE + x) * 3;
			const checker = ((x >> 5) + (y >> 5)) & 1 ? 60 : 0;
			data[o] = (x < SIZE / 2 ? 200 : 90) - checker;
			data[o + 1] = (y < SIZE / 2 ? 210 : 70) - checker;
			data[o + 2] = Math.round((255 * (x + y)) / (2 * SIZE));
		}
	}
	return sharp(data, { raw: { width: SIZE, height: SIZE, channels: 3 } }).png().toBuffer();
}

async function pixels(png) {
	const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	return { data, info };
}

function meanAbsoluteDifference(a, b) {
	assert.equal(a.length, b.length);
	let total = 0;
	for (let i = 0; i < a.length; i++) total += Math.abs(a[i] - b[i]);
	return total / a.length;
}

let renderer;

before(async () => {
	renderer = await createDrosteRenderer(await syntheticSource());
});

test('frame(0) is a 1200x1346 PNG', async () => {
	const meta = await sharp(await renderer.frame(0)).metadata();
	assert.equal(meta.format, 'png');
	assert.equal(meta.width, OUT_W);
	assert.equal(meta.height, OUT_H);
});

test('frame(1) closes the loop onto frame(0)', async () => {
	const start = await pixels(await renderer.frame(0));
	const end = await pixels(await renderer.frame(1));
	const diff = meanAbsoluteDifference(start.data, end.data);
	assert.ok(diff < 4, `seam mean absolute difference ${diff.toFixed(2)} should stay below 4`);
});

test('frame(0.5) zooms away from frame(0)', async () => {
	const start = await pixels(await renderer.frame(0));
	const middle = await pixels(await renderer.frame(0.5));
	const diff = meanAbsoluteDifference(start.data, middle.data);
	assert.ok(diff > 15, `mid-loop mean absolute difference ${diff.toFixed(2)} should exceed 15`);
});
