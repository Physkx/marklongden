import {
	DISSOLVE_TAU,
	DISSOLVE_TIME,
	HISTORY,
	RISE_TAU,
	ROOT_SEED,
	SOUP_DENSITY,
	STASIS_GENERATIONS,
	advanceChain,
	approachTone,
	bakeInk,
	brush,
	hashCells,
	mulberry32,
	stepConway,
	trackStasis
} from './life.ts';

const GENERATION = 1 / 6;

const FALL_TAU = 0.7;

const MAX_RUN = 1080;

export type Soup = {
	cols: number;
	rows: number;
	cells: Uint8Array;
	next: Uint8Array;
	tone: Float32Array;
	ink: Float32Array;
	dead: Uint8Array | null;
	generations: number;
	dissolving: boolean;
	sinceStep: number;
	sinceDissolve: number;
	chain: number;
	history: Uint32Array;
	historyAt: number;
	cycling: number;
};

export function createSoup(cols: number, rows: number, dead: Uint8Array | null = null): Soup {
	const count = cols * rows;
	const soup: Soup = {
		cols,
		rows,
		cells: new Uint8Array(count),
		next: new Uint8Array(count),
		tone: new Float32Array(count),
		ink: new Float32Array(count),
		dead,
		generations: 0,
		dissolving: false,
		sinceStep: 0,
		sinceDissolve: 0,
		chain: ROOT_SEED,
		history: new Uint32Array(HISTORY),
		historyAt: 0,
		cycling: 0
	};

	seedSoup(soup);
	return soup;
}

function seedSoup(soup: Soup): void {
	const rand = mulberry32(soup.chain);
	soup.chain = advanceChain(soup.chain);

	const count = soup.cols * soup.rows;
	for (let i = 0; i < count; i++) soup.cells[i] = rand() < SOUP_DENSITY ? 1 : 0;
	if (soup.dead) {
		for (let i = 0; i < count; i++) {
			if (soup.dead[i]) soup.cells[i] = 0;
		}
	}

	soup.history.fill(0);
	soup.historyAt = 0;
	soup.cycling = 0;
	soup.generations = 0;
	soup.dissolving = false;
	soup.sinceDissolve = 0;
}

function stepSoup(soup: Soup): boolean {
	const { cols, rows, cells, next, dead } = soup;
	stepConway(cells, next, cols, rows);

	if (dead) {
		for (let i = 0; i < next.length; i++) {
			if (dead[i]) next[i] = 0;
		}
	}

	soup.cells = next;
	soup.next = cells;
	soup.generations++;
	trackStasis(soup, hashCells(next));

	return soup.cycling >= STASIS_GENERATIONS || soup.generations >= MAX_RUN;
}

function easeSoup(soup: Soup, dt: number): void {
	const { cells, tone } = soup;
	const rise = 1 - Math.exp(-dt / RISE_TAU);
	const fall = 1 - Math.exp(-dt / (soup.dissolving ? DISSOLVE_TAU : FALL_TAU));

	for (let i = 0; i < tone.length; i++) {
		const target = soup.dissolving ? 0 : cells[i];
		const current = tone[i];
		if (current === target) continue;
		tone[i] = approachTone(current, target, rise, fall);
	}
}

function runSoup(soup: Soup, dt: number): void {
	if (soup.dissolving) {
		soup.sinceDissolve += dt;
		if (soup.sinceDissolve >= DISSOLVE_TIME) seedSoup(soup);
		return;
	}

	soup.sinceStep += dt;
	while (soup.sinceStep >= GENERATION) {
		soup.sinceStep -= GENERATION;
		if (stepSoup(soup)) {
			soup.dissolving = true;
			break;
		}
	}
}

export function advanceSoup(soup: Soup, dt: number): void {
	runSoup(soup, dt);
	easeSoup(soup, dt);
}

export function scatterSoup(soup: Soup, col: number, row: number): void {
	const { cells, dead } = soup;
	brush(soup.cols, soup.rows, col, row, (i) => {
		if (dead && dead[i]) return;
		cells[i] = 1;
	});
}

export function inkSoup(soup: Soup): Float32Array {
	const { tone, ink } = soup;
	for (let i = 0; i < tone.length; i++) ink[i] = bakeInk(tone[i]);
	return ink;
}
