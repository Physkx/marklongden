import { FIELD, FIELD_ALPHABET, FIELD_SIZE } from './content/galaxy-field.ts';
import { LEVELS } from './dither.ts';

const RAMP = ' .:-=+*#%@';
const CHAR_STEPS = RAMP.length - 1;
const BUCKET_STEPS = LEVELS - 1;

export const GREETING = 'Complexity arises from simple rules.';

const COMMENT_COLS = 72;
const COMMENT_ROWS = 46;

const DEFAULT_CELL_ASPECT = 1.65;

const BLACK_FLOOR = 0.26;
const GAMMA = 1.4;
const EXPOSURE = 1.5;

const LENS_POWER = 0.85;
const RING_GAIN = 0.4;
const RING_WIDTH = 0.03;

export const GALAXY_FIT = 0.9;
const HORIZON = 0.18;
const GREETING_GAP = 1;

const OMEGA = 0.03;
const SWIRL = 0.1;
const SWIRL_SOFT = 0.3;

const SHIMMER = 0.014;
export const SHIMMER_SPEED = 1.6;

const VIGNETTE_IN = 0.86;
const VIGNETTE_OUT = 1.08;

const SOUP_LEVEL = 0.62;
const SOUP_IN = 0.55;
const SOUP_OUT = 1.05;

export const SHADING = {
	FIELD_SIZE,
	CHAR_STEPS,
	BUCKET_STEPS,
	BLACK_FLOOR,
	GAMMA,
	EXPOSURE,
	SHIMMER
};

const CHAR_BITS = 0x0f;
const BUCKET_SHIFT = 4;
const BUCKET_BITS = 0x07;
const RECHECK = 0x80;

export const FIELD_DATA = decodeField();

function decodeField(): Float32Array<ArrayBuffer> {
	const out = new Float32Array(FIELD_SIZE * FIELD_SIZE);
	for (let i = 0; i < out.length; i++) {
		out[i] = FIELD_ALPHABET.indexOf(FIELD[i]) / 63;
	}
	return out;
}

function sampleField(u: number, v: number): number {
	if (u < 0 || u > 1 || v < 0 || v > 1) return 0;

	const fx = u * (FIELD_SIZE - 1);
	const fy = v * (FIELD_SIZE - 1);
	const x0 = fx | 0;
	const y0 = fy | 0;
	const x1 = x0 + 1 < FIELD_SIZE ? x0 + 1 : x0;
	const y1 = y0 + 1 < FIELD_SIZE ? y0 + 1 : y0;
	const tx = fx - x0;
	const ty = fy - y0;

	const top = FIELD_DATA[y0 * FIELD_SIZE + x0] * (1 - tx) + FIELD_DATA[y0 * FIELD_SIZE + x1] * tx;
	const bot = FIELD_DATA[y1 * FIELD_SIZE + x0] * (1 - tx) + FIELD_DATA[y1 * FIELD_SIZE + x1] * tx;
	return top * (1 - ty) + bot * ty;
}

export const GLYPH_OFFSETS = Float64Array.from(buildBayer(), (rank) => (rank - 0.5) / BUCKET_STEPS);

function buildBayer(): Float32Array {
	const out = new Float32Array(64);
	for (let y = 0; y < 8; y++) {
		for (let x = 0; x < 8; x++) {
			let value = 0;
			let bits = 0;
			for (let bit = 4; bit > 0; bit >>= 1) {
				value |= ((x ^ y) & bit ? 1 : 0) << bits++;
				value |= (y & bit ? 1 : 0) << bits++;
			}
			out[y * 8 + x] = value / 64;
		}
	}
	return out;
}

export type Grid = {
	cols: number;
	rows: number;
	sourceRadius: Float32Array<ArrayBuffer>;
	angle: Float32Array<ArrayBuffer>;
	omega: Float32Array<ArrayBuffer>;
	gain: Float32Array<ArrayBuffer>;
	add: Float32Array<ArrayBuffer>;
	soupGain: Float32Array<ArrayBuffer>;
	dead: Uint8Array;
	chars: Uint8Array;
	buckets: Uint8Array;
	cellAspect: number;
};

export type AsciiFrame = {
	time: number;
	overlay: Float32Array | null;
	overlayScale: number;
};

function smoothstep(edge0: number, edge1: number, x: number): number {
	const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
	return t * t * (3 - 2 * t);
}

function fieldScale(cols: number, rows: number, cellAspect: number): number {
	return GALAXY_FIT * Math.min(cols / 2, (rows / 2) * cellAspect);
}

export function createGrid(cols: number, rows: number, cellAspect?: number): Grid;
export function createGrid(
	cols: number,
	rows: number,
	greeting: string,
	cellAspect?: number
): Grid;
export function createGrid(
	cols: number,
	rows: number,
	cellAspectOrGreeting: number | string = DEFAULT_CELL_ASPECT,
	maybeCellAspect = DEFAULT_CELL_ASPECT
): Grid {
	const cellAspect =
		typeof cellAspectOrGreeting === 'string' ? maybeCellAspect : cellAspectOrGreeting;
	const count = cols * rows;
	const scale = fieldScale(cols, rows, cellAspect);

	const grid: Grid = {
		cols,
		rows,
		sourceRadius: new Float32Array(count),
		angle: new Float32Array(count),
		omega: new Float32Array(count),
		gain: new Float32Array(count),
		add: new Float32Array(count),
		soupGain: new Float32Array(count),
		dead: new Uint8Array(count),
		chars: new Uint8Array(count),
		buckets: new Uint8Array(count),
		cellAspect
	};

	const cx = (cols - 1) / 2;
	const cy = (rows - 1) / 2;

	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			const i = y * cols + x;

			const dx = (x - cx) / scale;
			const dy = ((y - cy) * cellAspect) / scale;
			const r = Math.hypot(dx, dy);

			grid.angle[i] = Math.atan2(dy, dx);
			grid.omega[i] = OMEGA * (1 + SWIRL / (r + SWIRL_SOFT));
			grid.soupGain[i] = SOUP_LEVEL * smoothstep(SOUP_IN, SOUP_OUT, r);
			grid.dead[i] = r < HORIZON ? 1 : 0;

			if (r < HORIZON) {
				grid.sourceRadius[i] = -1;
				continue;
			}

			grid.sourceRadius[i] = Math.pow((r - HORIZON) / (1 - HORIZON), LENS_POWER);
			grid.gain[i] = smoothstep(VIGNETTE_OUT, VIGNETTE_IN, r);
			grid.add[i] = RING_GAIN * Math.exp(-(((r - HORIZON) / RING_WIDTH) ** 2));
		}
	}

	return grid;
}

function layOutGreeting(greeting: string, cols: number, rows: number, cellAspect: number): string[] {
	const lines = greeting.split('\n');
	const scale = fieldScale(cols, rows, cellAspect);
	const top = Math.max(
		0,
		Math.min(
			rows - lines.length,
			Math.round((rows - 1) / 2 + scale / cellAspect) + GREETING_GAP
		)
	);
	const out: string[] = [];

	for (let y = 0; y < rows; y++) {
		const line = lines[y - top];
		if (line === undefined) {
			out.push('');
			continue;
		}
		const left = Math.max(0, Math.round((cols - line.length) / 2));
		out.push(' '.repeat(left) + line);
	}

	return out;
}

function shadeCell(grid: Grid, i: number, x: number, y: number, frame: AsciiFrame): void {
	const { time, overlay, overlayScale } = frame;

	const sr0 = grid.sourceRadius[i];
	if (sr0 < 0) {
		grid.chars[i] = 0;
		grid.buckets[i] = 0;
		return;
	}

	const theta = grid.angle[i] - grid.omega[i] * time;

	const sr = sr0 + SHIMMER * Math.sin(theta * 5 + sr0 * 9 + time * SHIMMER_SPEED);

	let lum = sampleField(0.5 + sr * Math.cos(theta) * 0.5, 0.5 + sr * Math.sin(theta) * 0.5);

	lum = Math.pow(Math.max(0, (lum - BLACK_FLOOR) / (1 - BLACK_FLOOR)), GAMMA);
	lum = (lum * EXPOSURE + grid.add[i]) * grid.gain[i];

	if (overlay) lum += overlay[i] * grid.soupGain[i] * overlayScale;

	lum = Math.min(1, Math.max(0, lum + GLYPH_OFFSETS[((y & 7) << 3) | (x & 7)]));

	grid.chars[i] = Math.round(lum * CHAR_STEPS);
	grid.buckets[i] = Math.round(lum * BUCKET_STEPS);
}

function shade(grid: Grid, frame: AsciiFrame): void {
	const { cols, rows } = grid;

	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) shadeCell(grid, y * cols + x, x, y, frame);
	}
}

export function renderLayers(
	grid: Grid,
	time: number,
	overlay: Float32Array | null = null,
	overlayScale = 1
): string[] {
	shade(grid, { time, overlay, overlayScale });
	return composeLayers(grid);
}

export function resolveLayers(grid: Grid, frame: AsciiFrame, glyphs: Uint8Array): string[] {
	const { cols, rows, chars, buckets } = grid;

	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			const i = y * cols + x;
			const glyph = glyphs[i];
			if (glyph & RECHECK) {
				shadeCell(grid, i, x, y, frame);
				continue;
			}
			chars[i] = glyph & CHAR_BITS;
			buckets[i] = (glyph >> BUCKET_SHIFT) & BUCKET_BITS;
		}
	}

	return composeLayers(grid);
}

function composeLayers(grid: Grid): string[] {
	const { cols, rows, chars, buckets } = grid;
	const out: string[] = [];

	const rowChars: string[] = new Array(cols);

	for (let layer = 1; layer < LEVELS; layer++) {
		const lines: string[] = new Array(rows);

		for (let y = 0; y < rows; y++) {
			const rowStart = y * cols;
			let last = -1;

			for (let x = 0; x < cols; x++) {
				const i = rowStart + x;
				if (buckets[i] === layer) {
					rowChars[x] = RAMP[chars[i]];
					last = x;
				} else {
					rowChars[x] = ' ';
				}
			}

			lines[y] = last < 0 ? '' : rowChars.slice(0, last + 1).join('');
		}

		out.push(lines.join('\n'));
	}

	return out;
}

function renderFlat(grid: Grid, time: number, greeting: string): string {
	shade(grid, { time, overlay: null, overlayScale: 1 });

	const { cols, rows, chars, buckets, cellAspect } = grid;
	const greetingRows = layOutGreeting(greeting, cols, rows, cellAspect);
	const out: string[] = [];

	for (let y = 0; y < rows; y++) {
		const overlay = greetingRows[y] ?? '';
		let line = '';

		for (let x = 0; x < cols; x++) {
			const i = y * cols + x;
			const over = overlay[x];
			if (over !== undefined && over !== ' ') {
				line += over;
				continue;
			}
			line += buckets[i] > 0 ? RAMP[chars[i]] : ' ';
		}

		out.push(line.replace(/\s+$/, ''));
	}

	return out.join('\n');
}

function assertCommentSafe(text: string): string {
	if (/[<>]/.test(text)) {
		throw new Error('ASCII comment contains an angle bracket, which can break out of the comment');
	}
	return text;
}

function buildSourceComment(): string {
	const lines = renderFlat(createGrid(COMMENT_COLS, COMMENT_ROWS), 0, GREETING).split('\n');
	while (lines.length && !lines[0].trim()) lines.shift();
	while (lines.length && !lines[lines.length - 1].trim()) lines.pop();

	const art = lines.map((line) => (line ? `\t${line}` : '')).join('\n');

	return `<!--\n${assertCommentSafe(art)}\n-->`;
}

let cachedSourceComment: string | undefined;

export function sourceComment(): string {
	cachedSourceComment ??= buildSourceComment();
	return cachedSourceComment;
}
