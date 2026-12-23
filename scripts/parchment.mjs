import { mulberry32 } from './hypergraph.ts';

const PAPER = [252, 246, 196];
export const INK = [24, 18, 12];
const SWING = [2, 6, 20];
const MOTTLE = 1.15;
const GRAIN = 0.55;
const LATTICE = 10;
const FOX_COUNT = 420;
const FOX_TINT = [-40, -56, -86];
const BORDER_FRAC = 0.055;
const BORDER_TINT = [-30, -40, -66];
export const PAPER_SEED = 1772;

function valueOctave(lattice, rand, size) {
	const grid = new Float32Array(lattice * lattice);
	for (let i = 0; i < grid.length; i++) grid[i] = rand() * 2 - 1;
	const out = new Float32Array(size * size);
	for (let y = 0; y < size; y++) {
		const gy = (y / size) * lattice;
		const y0 = Math.floor(gy);
		const fy = gy - y0;
		const wy = fy * fy * (3 - 2 * fy);
		const r0 = (y0 % lattice) * lattice;
		const r1 = ((y0 + 1) % lattice) * lattice;
		for (let x = 0; x < size; x++) {
			const gx = (x / size) * lattice;
			const x0 = Math.floor(gx);
			const fx = gx - x0;
			const wx = fx * fx * (3 - 2 * fx);
			const c0 = x0 % lattice;
			const c1 = (x0 + 1) % lattice;
			const top = grid[r0 + c0] + (grid[r0 + c1] - grid[r0 + c0]) * wx;
			const bot = grid[r1 + c0] + (grid[r1 + c1] - grid[r1 + c0]) * wx;
			out[y * size + x] = top + (bot - top) * wy;
		}
	}
	return out;
}

export function agedSheet(size) {
	const rand = mulberry32(PAPER_SEED);
	const coarse = valueOctave(LATTICE, rand, size);
	const fine = valueOctave(LATTICE * 3, rand, size);

	const foxes = [];
	for (let i = 0; i < FOX_COUNT; i++) {
		foxes.push({
			x: rand() * size,
			y: rand() * size,
			r: 4 + rand() * rand() * 46,
			a: 0.22 + rand() * 0.5
		});
	}

	const px = new Float32Array(size * size * 3);
	for (let y = 0; y < size; y++) {
		const ey = Math.min(y, size - 1 - y) / (size * BORDER_FRAC);
		for (let x = 0; x < size; x++) {
			const i = y * size + x;
			const ex = Math.min(x, size - 1 - x) / (size * BORDER_FRAC);
			const edge = Math.max(0, 1 - Math.min(1, Math.min(ex, ey)));
			const worn = edge * edge * (0.55 + 0.45 * (coarse[i] * 0.5 + 0.5));

			let fox = 0;
			for (const f of foxes) {
				const d = Math.hypot(x - f.x, y - f.y) / f.r;
				if (d < 1) fox += f.a * (1 - d) * (1 - d);
			}
			fox = Math.min(1, fox);

			const fibre = ((coarse[i] * 2 + fine[i]) / 3) * MOTTLE + (rand() * 2 - 1) * GRAIN;
			for (let c = 0; c < 3; c++) {
				px[i * 3 + c] =
					PAPER[c] + fibre * SWING[c] + fox * FOX_TINT[c] + worn * BORDER_TINT[c];
			}
		}
	}
	return px;
}
