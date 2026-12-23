import sharp from 'sharp';
import { bakeInk, CELL, quantiseStop } from '../src/lib/dither.ts';

export const WIDTH = 1200;

export async function bakeCell(src, { normalise = true } = {}) {
	let pipeline = sharp(src).resize({ width: Math.round(WIDTH / CELL) }).greyscale();
	if (normalise === true) pipeline = pipeline.normalise();
	const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
	if (normalise === 'percentile') {
		const [lo, hi] = await percentileBand(src);
		for (let i = 0; i < data.length; i++) {
			data[i] = Math.round(Math.min(Math.max((data[i] - lo) / Math.max(hi - lo, 1), 0), 1) * 255);
		}
	}

	const indices = new Uint8Array(info.width * info.height);
	for (let y = 0; y < info.height; y++) {
		for (let x = 0; x < info.width; x++) {
			const index = y * info.width + x;
			indices[index] = quantiseStop(bakeInk(1 - data[index] / 255), x, y);
		}
	}
	return { width: info.width, height: info.height, indices };
}

export async function percentileBand(src) {
	const { data, info } = await sharp(src).greyscale().raw().toBuffer({ resolveWithObject: true });
	const hist = new Array(256).fill(0);
	for (const value of data) hist[value]++;
	const cut = info.width * info.height * 0.01;
	let lo = 0;
	for (let i = 0, acc = 0; i < 256; i++) {
		acc += hist[i];
		if (acc >= cut) {
			lo = i;
			break;
		}
	}
	let hi = 255;
	for (let i = 255, acc = 0; i >= 0; i--) {
		acc += hist[i];
		if (acc >= cut) {
			hi = i;
			break;
		}
	}
	return [lo, hi];
}
