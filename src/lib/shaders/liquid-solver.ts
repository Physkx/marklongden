export type LiquidDrive = {
	time: number;
	fromX: number;
	fromY: number;
	toX: number;
	toY: number;
	brush: number;
	shiftY: number;
	scroll: number;
};

export const STEP_SECONDS = 1 / 120;
export const NOISE_SIZE = 256;
const NOISE_LATTICE = 16;
const NOISE_EDGE = 0.34;

function seededRandom(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

export function tileableNoise(): Uint8Array<ArrayBuffer> {
	const random = seededRandom(0x51ed270b);
	const lattice = Array.from({ length: 3 }, () =>
		Float32Array.from({ length: NOISE_LATTICE * NOISE_LATTICE }, random)
	);
	const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
	const sharpen = (value: number) =>
		ease(Math.min(1, Math.max(0, (value - 0.5) / (NOISE_EDGE * 2) + 0.5)));
	const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
	const cell = NOISE_SIZE / NOISE_LATTICE;
	for (let y = 0; y < NOISE_SIZE; y++) {
		const row = Math.floor(y / cell);
		const blendY = ease(y / cell - row);
		for (let x = 0; x < NOISE_SIZE; x++) {
			const column = Math.floor(x / cell);
			const blendX = ease(x / cell - column);
			const nextColumn = (column + 1) % NOISE_LATTICE;
			const nextRow = (row + 1) % NOISE_LATTICE;
			const index = (y * NOISE_SIZE + x) * 4;
			for (let channel = 0; channel < 3; channel++) {
				const values = lattice[channel];
				const top =
					values[row * NOISE_LATTICE + column] * (1 - blendX) +
					values[row * NOISE_LATTICE + nextColumn] * blendX;
				const bottom =
					values[nextRow * NOISE_LATTICE + column] * (1 - blendX) +
					values[nextRow * NOISE_LATTICE + nextColumn] * blendX;
				data[index + channel] = Math.round(sharpen(top * (1 - blendY) + bottom * blendY) * 255);
			}
			data[index + 3] = 255;
		}
	}
	return data;
}
