import { bakeInk, quantiseStop } from './dither.ts';

export { bakeInk, quantiseStop as quantise };

export const ROOT_SEED = 1970;
export const SOUP_DENSITY = 0.35;
export const HISTORY = 16;
export const STASIS_GENERATIONS = 24;
const MAX_RUN = 4000;
const BRUSH_RADIUS = 4;
const BRUSH_DENSITY = 0.4;
export const RISE_TAU = 0.045;
const FALL_TAU = 0.18;
export const DISSOLVE_TAU = 0.22;
export const DISSOLVE_TIME = 0.9;

const INK_YOUNG = 0.68;

const ELDER_AGE = 45;
const MAX_AGE = 65000;

const BLOOM_BODY = 0.36;

const BLOOM_REACH = 1.4;

const BLOOM_GLOW = 0.5;

export const WORLD_COLS = 1280;
export const WORLD_ROWS = 720;

const CLEARING_A = 170;
const CLEARING_B = 96;
const CLEARING_FEATHER = 1.55;

const DENSITY_GAIN =
	1 + (4 * (BLOOM_GLOW * (BLOOM_REACH - 1))) / (BLOOM_REACH - BLOOM_BODY);

export type Board = {
	advance?: () => number | undefined;
	cols: number;
	rows: number;
	cells: Uint8Array;
	next: Uint8Array;
	age: Uint16Array;
	tone: Float32Array;
	history: Uint32Array;
	historyAt: number;
	cycling: number;
	generations: number;
	population: number;
	chain: number;
	touched: boolean;
	dissolving: boolean;
	dirty: boolean;
};

export type PacketName = 'gun' | 'pulsar' | 'rpent' | 'acorn';

export type GardenSeed = 'soup' | { packet: PacketName; at?: { col: number; row: number } };

export type Kernel = {
	radius: number;
	size: number;
	taps: Float32Array;
};

type Camera = {
	scale: number;
	viewLeft: number;
	viewTop: number;
};

export type Surface = {
	field: Float32Array;
	gridW: number;
	gridH: number;
};

export type DensityBins = {
	inkSum: Float32Array;
	count: Uint32Array;
};

export type CellWindow = {
	col0: number;
	row0: number;
	col1: number;
	row1: number;
};

type StasisRing = {
	history: Uint32Array;
	historyAt: number;
	cycling: number;
	generations: number;
};

export function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function recount(board: Board): void {
	let population = 0;
	const { cells } = board;
	for (let i = 0; i < cells.length; i++) if (cells[i]) population++;
	board.population = population;
}

export function advanceChain(chain: number): number {
	return (Math.imul(chain, 1664525) + 1013904223) >>> 0;
}

export function hashCells(cells: Uint8Array): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < cells.length; i++) {
		h = Math.imul(h ^ cells[i], 0x01000193);
	}
	return h >>> 0;
}

export function stepConway(cells: Uint8Array, next: Uint8Array, cols: number, rows: number): void {
	for (let y = 0; y < rows; y++) {
		const up = (y === 0 ? rows - 1 : y - 1) * cols;
		const mid = y * cols;
		const down = (y + 1 === rows ? 0 : y + 1) * cols;
		let leftSum = cells[up + cols - 1] + cells[mid + cols - 1] + cells[down + cols - 1];
		let centerSum = cells[up] + cells[mid] + cells[down];
		for (let x = 0; x < cols; x++) {
			const right = x + 1 === cols ? 0 : x + 1;
			const rightSum = cells[up + right] + cells[mid + right] + cells[down + right];
			const i = mid + x;
			const neighbours = leftSum + centerSum + rightSum - cells[i];
			const survivesWithTwo = Number(neighbours === 2) & Number(cells[i] !== 0);
			next[i] = Number(neighbours === 3) | survivesWithTwo;
			leftSum = centerSum;
			centerSum = rightSum;
		}
	}
}

export function trackStasis(ring: StasisRing, hash: number): void {
	if (ring.generations > HISTORY) {
		let seen = false;
		for (let i = 0; i < HISTORY; i++) {
			if (ring.history[i] === hash) {
				seen = true;
				break;
			}
		}
		ring.cycling = seen ? ring.cycling + 1 : 0;
	}
	ring.history[ring.historyAt] = hash;
	ring.historyAt = (ring.historyAt + 1) % HISTORY;
}

export function approachTone(current: number, target: number, rise: number, fall: number): number {
	const moved = current + (target - current) * (target > current ? rise : fall);
	return Math.abs(moved - target) < 0.002 ? target : moved;
}

export function brush(
	cols: number,
	rows: number,
	col: number,
	row: number,
	paint: (i: number) => void
): void {
	for (let dy = -BRUSH_RADIUS; dy <= BRUSH_RADIUS; dy++) {
		for (let dx = -BRUSH_RADIUS; dx <= BRUSH_RADIUS; dx++) {
			if (dx * dx + dy * dy > BRUSH_RADIUS * BRUSH_RADIUS) continue;
			if (Math.random() >= BRUSH_DENSITY) continue;
			const x = (col + dx + cols) % cols;
			const y = (row + dy + rows) % rows;
			paint(y * cols + x);
		}
	}
}

function inkForAge(age: number): number {
	if (age <= 0) return 0;
	const t = Math.min(1, (age - 1) / (ELDER_AGE - 1));
	return INK_YOUNG + (1 - INK_YOUNG) * (1 - (1 - t) ** 2);
}

export function anchorFor(index: number, origin: number, scale: number): number {
	return Math.round((index - origin) * scale + (scale - 1) / 2);
}

export function bloomKernel(span: number): Kernel {
	const radius = Math.ceil(BLOOM_REACH * span);
	const size = 2 * radius + 1;
	const taps = new Float32Array(size * size);
	const rb = BLOOM_BODY * span;
	const rg = BLOOM_REACH * span;
	const spanGlow = rg - rb;
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const dx = x - radius;
			const dy = y - radius;
			const d = Math.hypot(dx, dy);
			taps[y * size + x] = d <= rb ? 1 : d >= rg ? 0 : (BLOOM_GLOW * (rg - d)) / spanGlow;
		}
	}
	return { radius, size, taps };
}

function splat(
	surface: Surface,
	kernel: Kernel,
	ax: number,
	ay: number,
	ink: number,
	wrap: boolean
): void {
	const { field, gridW, gridH } = surface;
	const { radius, size, taps } = kernel;
	for (let ky = 0; ky < size; ky++) {
		let gy = ay + (ky - radius);
		if (wrap) gy = ((gy % gridH) + gridH) % gridH;
		else if (gy < 0 || gy >= gridH) continue;
		const row = gy * gridW;
		const tapRow = ky * size;
		for (let kx = 0; kx < size; kx++) {
			const tap = taps[tapRow + kx];
			if (tap === 0) continue;
			let gx = ax + (kx - radius);
			if (wrap) gx = ((gx % gridW) + gridW) % gridW;
			else if (gx < 0 || gx >= gridW) continue;
			field[row + gx] += tap * ink;
		}
	}
}

export function renderBloomField(
	surface: Surface,
	board: Board,
	window: CellWindow,
	camera: Camera,
	kernel: Kernel,
	wrap: boolean
): void {
	surface.field.fill(0);
	const { cols, tone } = board;
	const { viewLeft, viewTop, scale } = camera;
	for (let row = window.row0; row < window.row1; row++) {
		const base = row * cols;
		const ay = anchorFor(row, viewTop, scale);
		for (let col = window.col0; col < window.col1; col++) {
			const ink = bakeInk(tone[base + col]);
			if (ink <= 0) continue;
			splat(surface, kernel, anchorFor(col, viewLeft, scale), ay, ink, wrap);
		}
	}
}

export function renderDensityField(
	surface: Surface,
	bins: DensityBins,
	board: Board,
	window: CellWindow,
	camera: Camera
): void {
	const { field, gridW, gridH } = surface;
	const { inkSum, count } = bins;
	const { cols, tone } = board;
	const { viewLeft, viewTop, scale } = camera;
	inkSum.fill(0);
	count.fill(0);
	for (let row = window.row0; row < window.row1; row++) {
		const gy = Math.floor((row - viewTop) * scale);
		if (gy < 0 || gy >= gridH) continue;
		const bin = gy * gridW;
		const base = row * cols;
		for (let col = window.col0; col < window.col1; col++) {
			const gx = Math.floor((col - viewLeft) * scale);
			if (gx < 0 || gx >= gridW) continue;
			inkSum[bin + gx] += bakeInk(tone[base + col]);
			count[bin + gx] += 1;
		}
	}
	const n = gridW * gridH;
	for (let i = 0; i < n; i++) {
		field[i] = count[i] === 0 ? 0 : (inkSum[i] / count[i]) * DENSITY_GAIN;
	}
}

export function fitScale(gridW: number, gridH: number): number {
	return Math.max(gridW / WORLD_COLS, gridH / WORLD_ROWS);
}

function clampScale(scale: number, gridW: number, gridH: number, maxScale: number): number {
	const fit = fitScale(gridW, gridH);
	return Math.min(Math.max(maxScale, fit), Math.max(fit, scale));
}

export function clampCamera(
	viewLeft: number,
	viewTop: number,
	scale: number,
	gridW: number,
	gridH: number,
	maxScale: number
): Camera {
	const s = clampScale(scale, gridW, gridH, maxScale);
	const maxLeft = WORLD_COLS - gridW / s;
	const maxTop = WORLD_ROWS - gridH / s;
	return {
		scale: s,
		viewLeft: Math.min(maxLeft, Math.max(0, viewLeft)),
		viewTop: Math.min(maxTop, Math.max(0, viewTop))
	};
}

export function zoomAbout(
	viewLeft: number,
	viewTop: number,
	scale: number,
	nextScale: number,
	cursorDitherX: number,
	cursorDitherY: number,
	gridW: number,
	gridH: number,
	maxScale: number
): Camera {
	if (clampScale(nextScale, gridW, gridH, maxScale) === scale) {
		return clampCamera(viewLeft, viewTop, scale, gridW, gridH, maxScale);
	}
	return anchorCamera(
		viewLeft + cursorDitherX / scale,
		viewTop + cursorDitherY / scale,
		cursorDitherX,
		cursorDitherY,
		nextScale,
		gridW,
		gridH,
		maxScale
	);
}

export function anchorCamera(
	worldX: number,
	worldY: number,
	ditherX: number,
	ditherY: number,
	nextScale: number,
	gridW: number,
	gridH: number,
	maxScale: number
): Camera {
	const s = clampScale(nextScale, gridW, gridH, maxScale);
	return clampCamera(worldX - ditherX / s, worldY - ditherY / s, s, gridW, gridH, maxScale);
}

export function createBoard(cols: number, rows: number, options: { seed?: boolean } = {}): Board {
	const n = cols * rows;
	const board: Board = {
		cols,
		rows,
		cells: new Uint8Array(n),
		next: new Uint8Array(n),
		age: new Uint16Array(n),
		tone: new Float32Array(n),
		history: new Uint32Array(HISTORY),
		historyAt: 0,
		cycling: 0,
		generations: 0,
		population: 0,
		chain: ROOT_SEED,
		touched: false,
		dissolving: false,
		dirty: true
	};
	if (options.seed ?? true) seedBoard(board);
	return board;
}

function restartRun(board: Board): void {
	board.history.fill(0);
	board.historyAt = 0;
	board.cycling = 0;
	board.generations = 0;
	board.touched = false;
	board.dissolving = false;
	board.dirty = true;
}

function fillSoup(board: Board, densityAt: (col: number, row: number) => number): void {
	const rand = mulberry32(board.chain);
	board.chain = advanceChain(board.chain);
	const { cols, rows, cells, age } = board;
	let population = 0;
	for (let row = 0; row < rows; row++) {
		const base = row * cols;
		for (let col = 0; col < cols; col++) {
			const live = rand() < densityAt(col, row) ? 1 : 0;
			cells[base + col] = live;
			age[base + col] = live;
			population += live;
		}
	}
	board.population = population;
	restartRun(board);
}

export function seedBoard(board: Board): void {
	fillSoup(board, () => SOUP_DENSITY);
}

export function resizeBoard(board: Board, cols: number, rows: number): void {
	const nextCells = new Uint8Array(cols * rows);
	const nextNext = new Uint8Array(cols * rows);
	const nextAge = new Uint16Array(cols * rows);
	const nextTone = new Float32Array(cols * rows);
	const copyCols = Math.min(cols, board.cols);
	const copyRows = Math.min(rows, board.rows);
	for (let y = 0; y < copyRows; y++) {
		const src = y * board.cols;
		const dst = y * cols;
		for (let x = 0; x < copyCols; x++) {
			nextCells[dst + x] = board.cells[src + x];
			nextAge[dst + x] = board.age[src + x];
			nextTone[dst + x] = board.tone[src + x];
		}
	}
	board.cols = cols;
	board.rows = rows;
	board.cells = nextCells;
	board.next = nextNext;
	board.age = nextAge;
	board.tone = nextTone;
	board.history = new Uint32Array(HISTORY);
	board.historyAt = 0;
	board.cycling = 0;
	board.dirty = true;
	recount(board);
}

function advanceCells(board: Board): number {
	const { cols, rows, cells, next, age } = board;
	stepConway(cells, next, cols, rows);

	let population = 0;
	for (let i = 0; i < next.length; i++) {
		const live = next[i];
		age[i] = live * Math.min(Number(cells[i] !== 0) * age[i] + 1, MAX_AGE);
		population += live;
	}
	board.population = population;
	return board.touched ? 0 : hashCells(next);
}

export function stepBoard(board: Board): boolean {
	const hash = board.advance?.() ?? advanceCells(board);
	const cells = board.cells;
	board.cells = board.next;
	board.next = cells;
	board.generations++;
	board.dirty = true;

	if (!board.touched) trackStasis(board, hash);

	return !board.touched && (board.cycling >= STASIS_GENERATIONS || board.generations >= MAX_RUN);
}

export function easeBoard(board: Board, dt: number, window?: CellWindow): void {
	const rise = 1 - Math.exp(-dt / RISE_TAU);
	const fall = 1 - Math.exp(-dt / (board.dissolving ? DISSOLVE_TAU : FALL_TAU));
	const { age, tone } = board;

	const easeAt = (i: number) => {
		const target = board.dissolving ? 0 : inkForAge(age[i]);
		const current = tone[i];
		if (current === Math.fround(target)) return;
		const next = Math.fround(approachTone(current, target, rise, fall));
		if (next === current) return;
		tone[i] = next;
		board.dirty = true;
	};

	if (!window) {
		for (let i = 0; i < tone.length; i++) easeAt(i);
		return;
	}

	const { cols } = board;
	for (let row = window.row0; row < window.row1; row++) {
		const base = row * cols;
		for (let col = window.col0; col < window.col1; col++) {
			easeAt(base + col);
		}
	}
}

export function snapEnteredTone(board: Board, prev: CellWindow, next: CellWindow): void {
	const { age, tone, cols } = board;
	for (let row = next.row0; row < next.row1; row++) {
		const base = row * cols;
		for (let col = next.col0; col < next.col1; col++) {
			if (col >= prev.col0 && col < prev.col1 && row >= prev.row0 && row < prev.row1) {
				continue;
			}
			const i = base + col;
			const target = Math.fround(board.dissolving ? 0 : inkForAge(age[i]));
			if (tone[i] === target) continue;
			tone[i] = target;
			board.dirty = true;
		}
	}
}

export function scatter(board: Board, col: number, row: number): void {
	const { cells, age } = board;
	brush(board.cols, board.rows, col, row, (i) => {
		if (!cells[i]) board.population++;
		cells[i] = 1;
		age[i] = 1;
	});
	board.dirty = true;
}

export function plant(board: Board, col: number, row: number): void {
	if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) return;
	const i = row * board.cols + col;
	if (!board.cells[i]) board.population++;
	board.cells[i] = 1;
	board.age[i] = 1;
	board.touched = true;
	board.dirty = true;
}

export function toggle(board: Board, col: number, row: number): void {
	if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) return;
	const i = row * board.cols + col;
	const live = board.cells[i] ? 0 : 1;
	board.cells[i] = live;
	board.age[i] = live;
	board.population += live ? 1 : -1;
	board.touched = true;
	board.dirty = true;
}

export const PACKETS: Record<PacketName, { title: string; rows: string[] }> = {
	gun: {
		title: 'Gosper Gun',
		rows: [
			'........................O...........',
			'......................O.O...........',
			'............OO......OO............OO',
			'...........O...O....OO............OO',
			'OO........O.....O...OO..............',
			'OO........O...O.OO....O.O...........',
			'..........O.....O.......O...........',
			'...........O...O....................',
			'............OO......................'
		]
	},
	pulsar: {
		title: 'Pulsar',
		rows: [
			'..OOO...OOO..',
			'.............',
			'O....O.O....O',
			'O....O.O....O',
			'O....O.O....O',
			'..OOO...OOO..',
			'.............',
			'..OOO...OOO..',
			'O....O.O....O',
			'O....O.O....O',
			'O....O.O....O',
			'.............',
			'..OOO...OOO..'
		]
	},
	rpent: {
		title: 'R-Pentomino',
		rows: ['.OO', 'OO.', '.O.']
	},
	acorn: {
		title: 'Acorn',
		rows: ['.O.....', '...O...', 'OO..OOO']
	}
};

function stampPacket(
	board: Board,
	packet: PacketName,
	at?: { col: number; row: number }
): void {
	const pattern = PACKETS[packet].rows;
	const h = pattern.length;
	const w = pattern[0].length;
	const cx = at?.col ?? Math.floor(board.cols / 2);
	const cy = at?.row ?? Math.floor(board.rows / 2);
	const sx = cx - Math.floor(w / 2);
	const sy = cy - Math.floor(h / 2);
	const { cols, rows, cells, age } = board;

	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			if (pattern[y][x] !== 'O') continue;
			const gx = ((sx + x) % cols + cols) % cols;
			const gy = ((sy + y) % rows + rows) % rows;
			const i = gy * cols + gx;
			if (!cells[i]) board.population++;
			cells[i] = 1;
			age[i] = 1;
		}
	}

	board.dirty = true;
}

function placePacket(
	board: Board,
	packet: PacketName,
	at?: { col: number; row: number }
): void {
	board.cells.fill(0);
	board.age.fill(0);
	board.population = 0;
	restartRun(board);
	stampPacket(board, packet, at);
}

function soupAt(d: number): number {
	if (d <= 1) return 0;
	if (d >= CLEARING_FEATHER) return SOUP_DENSITY;
	const t = (d - 1) / (CLEARING_FEATHER - 1);
	return SOUP_DENSITY * (t * t * (3 - 2 * t));
}

export function seedGarden(
	board: Board,
	packet: PacketName,
	at?: { col: number; row: number }
): void {
	const cx = board.cols / 2;
	const cy = board.rows / 2;
	fillSoup(board, (col, row) =>
		soupAt(Math.hypot((col - cx) / CLEARING_A, (row - cy) / CLEARING_B))
	);
	stampPacket(board, packet, at);
}

export function sow(board: Board, packet: PacketName, at?: { col: number; row: number }): void {
	placePacket(board, packet, at);
	board.touched = true;
}

export function seedFrom(board: Board, seed: GardenSeed): void {
	if (seed === 'soup') seedBoard(board);
	else placePacket(board, seed.packet, seed.at);
}
