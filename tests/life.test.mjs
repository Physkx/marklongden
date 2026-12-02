import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { enableLifeWasm } from '../src/lib/life-wasm.ts';

import {
	HISTORY,
	ROOT_SEED,
	SOUP_DENSITY,
	STASIS_GENERATIONS,
	WORLD_COLS,
	WORLD_ROWS,
	PACKETS,
	advanceChain,
	anchorCamera,
	anchorFor,
	bakeInk,
	bloomKernel,
	clampCamera,
	createBoard,
	easeBoard,
	fitScale,
	plant,
	quantise,
	renderBloomField,
	renderDensityField,
	resizeBoard,
	scatter,
	sow,
	seedFrom,
	seedGarden,
	stepBoard,
	toggle,
	zoomAbout
} from '../src/lib/life.ts';

function setCell(board, col, row, live) {
	const i = row * board.cols + col;
	board.cells[i] = live ? 1 : 0;
	board.age[i] = live ? 1 : 0;
}

function emptyBoard(cols, rows) {
	return createBoard(cols, rows, { seed: false });
}

test('the browser kernel preserves a running board across activation and resize', async () => {
	const bytes = await readFile(new URL('../src/lib/life.wasm', import.meta.url));
	const module = await WebAssembly.compile(bytes);
	const board = createBoard(17, 3);
	const reference = createBoard(17, 3);
	stepBoard(board);
	stepBoard(reference);
	enableLifeWasm(board, module);
	for (const [cols, rows] of [[17, 3], [197, 117], [2, 1]]) {
		for (const current of [board, reference]) resizeBoard(current, cols, rows);
		for (let generation = 0; generation < 45; generation++) {
			assert.equal(stepBoard(board), stepBoard(reference));
			assert.ok(board.cells.buffer === board.age.buffer);
			for (const key of ['cells', 'age', 'history']) {
				assert.ok(board[key].every((value, i) => value === reference[key][i]), key);
			}
			assert.equal(board.population, reference.population);
		}
	}
});

function surface(gridW, gridH) {
	return { field: new Float32Array(gridW * gridH), gridW, gridH };
}

function bins(gridW, gridH) {
	return { inkSum: new Float32Array(gridW * gridH), count: new Uint32Array(gridW * gridH) };
}

function whole(board) {
	return { col0: 0, row0: 0, col1: board.cols, row1: board.rows };
}

function settle(board) {
	for (let n = 0; n < 8; n++) easeBoard(board, 1);
}

test('torus stepping: blinker period 2 and a wrapping glider', () => {
	const board = emptyBoard(20, 20);

	setCell(board, 10, 10, true);
	setCell(board, 11, 10, true);
	setCell(board, 12, 10, true);
	board.population = 3;

	stepBoard(board);
	assert.equal(board.cells[9 * 20 + 11], 1);
	assert.equal(board.cells[10 * 20 + 11], 1);
	assert.equal(board.cells[11 * 20 + 11], 1);
	assert.equal(board.cells[10 * 20 + 10], 0);
	stepBoard(board);
	assert.equal(board.cells[10 * 20 + 10], 1);
	assert.equal(board.cells[10 * 20 + 11], 1);
	assert.equal(board.cells[10 * 20 + 12], 1);

	const glider = emptyBoard(20, 20);
	setCell(glider, 18, 17, true);
	setCell(glider, 19, 18, true);
	setCell(glider, 17, 19, true);
	setCell(glider, 18, 19, true);
	setCell(glider, 19, 19, true);
	glider.population = 5;

	for (let i = 0; i < 16; i++) {
		stepBoard(glider);
		assert.equal(glider.population, 5, `glider population at step ${i + 1}`);
	}

	let live = 0;
	let nearOrigin = false;
	for (let i = 0; i < glider.cells.length; i++) {
		if (!glider.cells[i]) continue;
		live++;
		const col = i % 20;
		const row = (i / 20) | 0;
		if (col <= 4 && row <= 4) nearOrigin = true;
	}
	assert.equal(live, 5);
	assert.equal(nearOrigin, true);
});

test('ages count generations and settled tone deepens from a newborn to an elder', () => {
	const board = emptyBoard(8, 8);
	setCell(board, 3, 3, true);
	setCell(board, 4, 3, true);
	setCell(board, 3, 4, true);
	setCell(board, 4, 4, true);
	setCell(board, 0, 7, true);

	settle(board);
	const newborn = board.tone[7 * 8];
	assert.ok(Math.abs(bakeInk(newborn) - 0.55) < 0.02);

	for (let n = 1; n <= 10; n++) {
		stepBoard(board);
		for (const [col, row] of [
			[3, 3],
			[4, 3],
			[3, 4],
			[4, 4]
		]) {
			assert.equal(board.age[row * 8 + col], n + 1);
		}
	}
	settle(board);
	const young = board.tone[3 * 8 + 3];
	assert.ok(young > newborn);
	assert.ok(young < 1);

	for (let n = 0; n < 50; n++) stepBoard(board);
	settle(board);
	assert.equal(board.tone[3 * 8 + 3], 1);
	assert.equal(bakeInk(1), 1);
	assert.equal(bakeInk(0), 0);
});

test('a three-neighbour birth is age 1, then death and easeBoard tones', () => {
	const cols = 8;
	const board = emptyBoard(cols, cols);
	setCell(board, 3, 3, true);
	setCell(board, 3, 4, true);
	setCell(board, 3, 5, true);
	board.population = 3;

	const i = 4 * cols + 4;
	assert.equal(board.cells[i], 0);
	stepBoard(board);
	assert.equal(board.cells[i], 1);
	assert.equal(board.age[i], 1);

	const dt = 1 / 60;
	let last = board.tone[i];
	for (let n = 0; n < 12; n++) {
		easeBoard(board, dt);
		assert.ok(board.tone[i] >= last);
		assert.ok(board.tone[i] <= 0.7);
		last = board.tone[i];
	}
	assert.ok(board.tone[i] > 0);

	let died = false;
	for (let n = 0; n < 20; n++) {
		stepBoard(board);
		if (board.age[i] === 0) {
			died = true;
			break;
		}
	}
	assert.equal(died, true);
	assert.equal(board.age[i], 0);

	last = board.tone[i];
	assert.ok(last > 0);
	for (let n = 0; n < 16; n++) {
		easeBoard(board, dt);
		assert.ok(board.tone[i] <= last);
		assert.ok(board.tone[i] >= 0);
		last = board.tone[i];
	}
});

test('a paused board of settled newborns stops marking itself dirty', () => {
	const board = emptyBoard(8, 8);
	setCell(board, 2, 2, true);
	setCell(board, 5, 6, true);
	settle(board);
	board.dirty = false;
	easeBoard(board, 1 / 60);
	easeBoard(board, 1 / 60, whole(board));
	assert.equal(board.dirty, false);
});

test('stasis honours touched', () => {
	const board = emptyBoard(16, 16);
	setCell(board, 7, 8, true);
	setCell(board, 8, 8, true);
	setCell(board, 9, 8, true);
	board.population = 3;

	let over = false;
	const limit = HISTORY + STASIS_GENERATIONS + 2;
	for (let i = 0; i < limit; i++) {
		if (stepBoard(board)) {
			over = true;
			break;
		}
	}
	assert.equal(over, true);

	const touched = emptyBoard(16, 16);
	setCell(touched, 7, 8, true);
	setCell(touched, 8, 8, true);
	setCell(touched, 9, 8, true);
	plant(touched, 0, 0);
	assert.equal(touched.touched, true);
	for (let i = 0; i < 500; i++) {
		assert.equal(stepBoard(touched), false);
	}

	seedFrom(touched, 'soup');
	assert.equal(touched.touched, false);
});

test('resizeBoard keeps the overlapping top-left cells and the run flags', () => {
	const board = emptyBoard(8, 8);
	plant(board, 1, 1);
	plant(board, 2, 3);
	plant(board, 4, 4);
	board.age[1 * 8 + 1] = 9;
	board.tone[1 * 8 + 1] = 0.4;
	board.age[3 * 8 + 2] = 5;
	board.tone[3 * 8 + 2] = 0.2;
	board.age[4 * 8 + 4] = 3;
	board.tone[4 * 8 + 4] = 0.7;
	board.generations = 42;
	board.chain = 123456;
	board.dissolving = true;

	resizeBoard(board, 12, 10);
	assert.equal(board.cols, 12);
	assert.equal(board.rows, 10);
	assert.equal(board.cells[1 * 12 + 1], 1);
	assert.equal(board.age[1 * 12 + 1], 9);
	assert.ok(Math.abs(board.tone[1 * 12 + 1] - 0.4) < 1e-6);
	assert.equal(board.cells[3 * 12 + 2], 1);
	assert.equal(board.age[3 * 12 + 2], 5);
	assert.equal(board.cells[4 * 12 + 4], 1);
	assert.equal(board.population, 3);
	assert.equal(board.generations, 42);
	assert.equal(board.chain, 123456);
	assert.equal(board.touched, true);
	assert.equal(board.dissolving, true);

	resizeBoard(board, 3, 3);
	assert.equal(board.cells[1 * 3 + 1], 1);
	assert.equal(board.cells[2 * 3 + 2], 0);
	assert.equal(board.population, 1);
});

test('toggle and plant keep the population count and mark the board touched', () => {
	const board = emptyBoard(16, 16);

	toggle(board, 4, 5);
	assert.equal(board.cells[5 * 16 + 4], 1);
	assert.equal(board.age[5 * 16 + 4], 1);
	assert.equal(board.population, 1);
	assert.equal(board.touched, true);
	toggle(board, 4, 5);
	assert.equal(board.cells[5 * 16 + 4], 0);
	assert.equal(board.age[5 * 16 + 4], 0);
	assert.equal(board.population, 0);

	plant(board, 2, 2);
	plant(board, 2, 2);
	plant(board, 40, 2);
	assert.equal(board.population, 1);
});

test('scatter lights cells inside the brush without marking the board touched', () => {
	const board = emptyBoard(16, 16);
	board.dirty = false;
	scatter(board, 8, 8);

	let lit = 0;
	for (let row = 0; row < 16; row++) {
		for (let col = 0; col < 16; col++) {
			const i = row * 16 + col;
			if (!board.cells[i]) continue;
			lit++;
			assert.ok((col - 8) ** 2 + (row - 8) ** 2 <= 16, `${col},${row} is outside the brush`);
			assert.equal(board.age[i], 1);
		}
	}
	assert.ok(lit > 0);
	assert.equal(board.population, lit);
	assert.equal(board.dirty, true);
	assert.equal(board.touched, false);
});

test('packets stamp the documented populations and touched flags', () => {
	const board = createBoard(80, 50);
	sow(board, 'gun');
	assert.equal(board.population, 36);
	assert.equal(board.touched, true);
	sow(board, 'pulsar');
	assert.equal(board.population, 48);
	assert.equal(board.touched, true);
	sow(board, 'rpent');
	assert.equal(board.population, 5);
	sow(board, 'acorn');
	assert.equal(board.population, 7);
	assert.equal(board.touched, true);
});

test('seedFrom stamps the gun without marking touched and reseeds after steps', () => {
	const board = createBoard(80, 50);
	seedFrom(board, { packet: 'gun', at: { col: 20, row: 8 } });
	assert.equal(board.population, 36);
	assert.equal(board.touched, false);
	assert.equal(board.generations, 0);
	for (let i = 0; i < 40; i++) stepBoard(board);
	board.dissolving = true;
	seedFrom(board, { packet: 'gun', at: { col: 20, row: 8 } });
	assert.equal(board.population, 36);
	assert.equal(board.generations, 0);
	assert.equal(board.touched, false);
	assert.equal(board.dissolving, false);
	assert.equal(board.cycling, 0);
});

test('seedFrom wraps the gun safely onto a 5 by 4 board', () => {
	const board = createBoard(5, 4);
	assert.doesNotThrow(() => seedFrom(board, { packet: 'gun', at: { col: 20, row: 8 } }));
	assert.ok(board.population >= 1);
	assert.equal(board.touched, false);
	assert.equal(board.generations, 0);
	assert.equal(board.dissolving, false);
	assert.equal(board.cycling, 0);
});

test('kernel shape and quantised halo for span 6', () => {
	const span = 6;
	const kernel = bloomKernel(span);
	const centre = kernel.radius;
	assert.equal(kernel.taps[centre * kernel.size + centre], 1);

	for (let y = 0; y < kernel.size; y++) {
		for (let x = 0; x < kernel.size; x++) {
			const d = Math.hypot(x - centre, y - centre);
			if (d > 1.4 * span) assert.equal(kernel.taps[y * kernel.size + x], 0);
			assert.equal(
				kernel.taps[y * kernel.size + x],
				kernel.taps[(kernel.size - 1 - y) * kernel.size + (kernel.size - 1 - x)]
			);
		}
	}

	const board = emptyBoard(10, 10);
	board.tone[5 * 10 + 5] = 1;
	const out = surface(60, 60);
	renderBloomField(out, board, whole(board), { viewLeft: 0, viewTop: 0, scale: span }, kernel, false);
	const anchor = anchorFor(5, 0, span);

	let bodyOk = true;
	let haloHits = 0;
	let haloCells = 0;
	let farGlow = 0;
	let beyond = 0;
	for (let y = 0; y < out.gridH; y++) {
		for (let x = 0; x < out.gridW; x++) {
			const d = Math.hypot(x - anchor, y - anchor) / span;
			const index = quantise(Math.min(1, out.field[y * out.gridW + x]), x, y);
			if (d <= 0.36 && index !== 4) bodyOk = false;
			if (d >= 0.9 && d <= 1.1) {
				haloCells++;
				if (index >= 1) haloHits++;
			}
			if (d >= 1.25 && d <= 1.4 && index >= 1) farGlow++;
			if (d > 1.4 && index !== 0) beyond++;
		}
	}
	assert.equal(bodyOk, true);
	assert.ok(haloHits / haloCells >= 0.3);
	assert.ok(farGlow >= 1);
	assert.equal(beyond, 0);
});

test('integer raster: span 3 anchors and wrap without fractional keys', () => {
	assert.equal(anchorFor(0, 0, 3), 1);
	assert.equal(anchorFor(4, 0, 3), 13);

	const kernel = bloomKernel(3);
	let tapSum = 0;
	for (let i = 0; i < kernel.taps.length; i++) tapSum += kernel.taps[i];

	for (const [col, row] of [
		[0, 0],
		[4, 4]
	]) {
		const board = emptyBoard(5, 5);
		board.tone[row * 5 + col] = 1;
		const out = surface(15, 15);
		renderBloomField(out, board, whole(board), { viewLeft: 0, viewTop: 0, scale: 3 }, kernel, true);
		let sum = 0;
		for (let i = 0; i < out.field.length; i++) sum += out.field[i];
		assert.ok(Math.abs(sum - tapSum) < 1e-4);
		assert.equal(Object.keys(out.field).length, out.field.length);
	}
});

test('anchorFor lands on the middle dither cell at spans 3, 4 and 6', () => {
	for (const span of [3, 4, 6]) {
		for (let i = 0; i < 2000; i++) {
			assert.equal(anchorFor(i, 0, span), i * span + (span >> 1), `i=${i} span=${span}`);
		}
	}
});

function viewInWorld(cam, gridW, gridH) {
	assert.ok(cam.viewLeft >= -1e-12);
	assert.ok(cam.viewTop >= -1e-12);
	assert.ok(cam.viewLeft + gridW / cam.scale <= WORLD_COLS + 1e-12);
	assert.ok(cam.viewTop + gridH / cam.scale <= WORLD_ROWS + 1e-12);
}

test('clampCamera at extremes, fitScale, aspects, and after viewport growth', () => {
	const css = (w, h) => ({ gridW: Math.ceil(w / 3), gridH: Math.ceil(h / 3) });
	const deskCap = 6;

	const desk = css(1280, 720);
	const fitDesk = fitScale(desk.gridW, desk.gridH);
	assert.ok(Math.abs(fitDesk - 427 / WORLD_COLS) < 1e-12);

	const atFit = clampCamera(99, 99, fitDesk, desk.gridW, desk.gridH, deskCap);
	assert.equal(atFit.scale, fitDesk);
	assert.equal(atFit.viewLeft, 0);
	assert.ok(atFit.viewTop >= 0);
	assert.ok(atFit.viewTop <= WORLD_ROWS - desk.gridH / atFit.scale);

	const tight = clampCamera(0, 0, 0.01, desk.gridW, desk.gridH, deskCap);
	assert.equal(tight.scale, fitDesk);

	const wide = clampCamera(1e6, 1e6, 100, desk.gridW, desk.gridH, deskCap);
	assert.equal(wide.scale, deskCap);
	assert.ok(Math.abs(wide.viewLeft - (WORLD_COLS - desk.gridW / deskCap)) < 1e-9);
	assert.ok(Math.abs(wide.viewTop - (WORLD_ROWS - desk.gridH / deskCap)) < 1e-9);

	for (const [w, h] of [
		[3840, 2160],
		[3440, 1440],
		[1920, 1080],
		[1280, 720],
		[1280, 300],
		[400, 900]
	]) {
		const { gridW, gridH } = css(w, h);
		const fit = fitScale(gridW, gridH);
		const cap = w >= 1200 ? 6 : w >= 600 ? 4 : 3;
		const cam = clampCamera(0, 0, fit, gridW, gridH, cap);
		assert.ok(WORLD_COLS - gridW / cam.scale >= -1e-12, `${w}x${h} left range`);
		assert.ok(WORLD_ROWS - gridH / cam.scale >= -1e-12, `${w}x${h} top range`);
		assert.equal(cam.viewLeft, 0);
	}

	const small = css(1280, 720);
	const grown = css(3840, 2160);
	const zoomedOut = clampCamera(
		0,
		0,
		fitScale(small.gridW, small.gridH),
		small.gridW,
		small.gridH,
		deskCap
	);
	const after = clampCamera(
		zoomedOut.viewLeft,
		zoomedOut.viewTop,
		zoomedOut.scale,
		grown.gridW,
		grown.gridH,
		deskCap
	);
	const fitGrown = fitScale(grown.gridW, grown.gridH);
	assert.equal(after.scale, fitGrown);
	assert.equal(after.viewLeft, 0);
	assert.equal(after.viewTop, 0);

	const tall = css(400, 9000);
	const fitTall = fitScale(tall.gridW, tall.gridH);
	assert.ok(fitTall > 3);
	const locked = clampCamera(0, 0, 3, tall.gridW, tall.gridH, 3);
	assert.equal(locked.scale, fitTall);
	viewInWorld(locked, tall.gridW, tall.gridH);
});

test('zoomAbout composes across a moving pointer and stays in the world at both clamps', () => {
	const gridW = 427;
	const gridH = 240;
	const cap = 6;
	let cam = clampCamera(
		WORLD_COLS / 2 - gridW / 12,
		WORLD_ROWS / 2 - gridH / 12,
		6,
		gridW,
		gridH,
		cap
	);

	for (const [cx, cy, nextScale] of [
		[200, 90, 4],
		[240, 130, 2.2],
		[180, 70, 1.1]
	]) {
		const worldX = cam.viewLeft + cx / cam.scale;
		const worldY = cam.viewTop + cy / cam.scale;
		cam = zoomAbout(cam.viewLeft, cam.viewTop, cam.scale, nextScale, cx, cy, gridW, gridH, cap);
		assert.equal(cam.scale, nextScale);
		assert.ok(Math.abs(cam.viewLeft + cx / cam.scale - worldX) < 1e-9);
		assert.ok(Math.abs(cam.viewTop + cy / cam.scale - worldY) < 1e-9);
		viewInWorld(cam, gridW, gridH);
	}

	const fit = fitScale(gridW, gridH);
	const atFit = zoomAbout(cam.viewLeft, cam.viewTop, cam.scale, 0.001, 50, 40, gridW, gridH, cap);
	assert.equal(atFit.scale, fit);
	viewInWorld(atFit, gridW, gridH);

	const atCap = zoomAbout(atFit.viewLeft, atFit.viewTop, atFit.scale, 100, 300, 20, gridW, gridH, cap);
	assert.equal(atCap.scale, cap);
	viewInWorld(atCap, gridW, gridH);
});

test('zoom requests past the cap or the fit floor leave the view origin untouched', () => {
	const gridW = 427;
	const gridH = 240;
	const cap = 6;
	const fit = fitScale(gridW, gridH);
	for (const [scale, nextScale] of [
		[cap, cap * 1.3],
		[fit, fit / 1.3]
	]) {
		const start = clampCamera(301.7, 211.3, scale, gridW, gridH, cap);
		let cam = start;
		for (let n = 0; n < 50; n++) {
			cam = zoomAbout(cam.viewLeft, cam.viewTop, cam.scale, nextScale, 133.5, 71.25, gridW, gridH, cap);
		}
		assert.deepEqual(cam, start);
	}

	const atCap = clampCamera(301.7, 211.3, cap, gridW, gridH, cap);
	const pinched = anchorCamera(
		atCap.viewLeft + 133.5 / cap,
		atCap.viewTop + 71.25 / cap,
		133.5,
		71.25,
		100,
		gridW,
		gridH,
		cap
	);
	assert.equal(pinched.scale, cap);
	assert.ok(Math.abs(pinched.viewLeft - atCap.viewLeft) < 1e-9);
	assert.ok(Math.abs(pinched.viewTop - atCap.viewTop) < 1e-9);
});

function scaleOneDeposit() {
	return bloomKernel(1).taps.reduce((sum, tap) => sum + tap, 0);
}

test('density bins are uniform at fractional origins and match the scale-1 bloom deposit', () => {
	const gridW = 80;
	const gridH = 60;
	const board = emptyBoard(240, 200);
	board.tone.fill(1);
	const expected = scaleOneDeposit();
	assert.ok(expected > 1);

	for (const scale of [0.99, 0.75, 2 / 3, 0.5]) {
		const out = surface(gridW, gridH);
		renderDensityField(out, bins(gridW, gridH), board, whole(board), {
			viewLeft: 10.3,
			viewTop: 7.7,
			scale
		});
		for (let i = 0; i < out.field.length; i++) {
			assert.ok(Math.abs(out.field[i] - expected) < 1e-5, `scale ${scale} bin ${i}`);
		}
	}
});

test('sparse-cell density handoff at scale 1 agrees within 5 percent', () => {
	const gridW = 80;
	const gridH = 60;
	const board = emptyBoard(200, 200);
	for (const [col, row] of [
		[100, 100],
		[120, 90],
		[90, 130]
	]) {
		board.tone[row * 200 + col] = 1;
	}

	const bloom = surface(gridW, gridH);
	renderBloomField(bloom, board, whole(board), { viewLeft: 80, viewTop: 80, scale: 1 }, bloomKernel(1), false);
	const density = surface(gridW, gridH);
	renderDensityField(density, bins(gridW, gridH), board, whole(board), {
		viewLeft: 80,
		viewTop: 80,
		scale: 0.99
	});

	let bloomSum = 0;
	let densitySum = 0;
	for (let i = 0; i < bloom.field.length; i++) {
		bloomSum += bloom.field[i];
		densitySum += density.field[i];
	}
	assert.ok(bloomSum > 0);
	assert.ok(Math.abs(densitySum - bloomSum) / bloomSum < 0.05);
});

test('density skips cells outside the view and leaves unvisited bins as paper', () => {
	const gridW = 8;
	const gridH = 8;
	const board = emptyBoard(40, 40);
	board.tone.fill(1);
	const camera = { viewLeft: 0.4, viewTop: 0.4, scale: 0.5 };

	const out = surface(gridW, gridH);
	renderDensityField(out, bins(gridW, gridH), board, whole(board), camera);
	assert.equal(Object.keys(out.field).length, out.field.length);
	const expected = scaleOneDeposit();
	for (let i = 0; i < out.field.length; i++) assert.ok(Math.abs(out.field[i] - expected) < 1e-5);

	const offView = surface(gridW, gridH);
	renderDensityField(offView, bins(gridW, gridH), board, { col0: 30, row0: 30, col1: 40, row1: 40 }, camera);
	assert.equal(Object.keys(offView.field).length, offView.field.length);
	assert.equal(offView.field.every((v) => v === 0), true);
});

test('clipped bloom does not wrap; wrapped bloom does', () => {
	const kernel = bloomKernel(3);
	const board = emptyBoard(5, 5);
	board.tone[0] = 1;
	const camera = { viewLeft: 0, viewTop: 0, scale: 3 };

	const wrapped = surface(15, 15);
	renderBloomField(wrapped, board, whole(board), camera, kernel, true);
	const clipped = surface(15, 15);
	renderBloomField(clipped, board, whole(board), camera, kernel, false);

	let wrapFar = 0;
	let clipFar = 0;
	for (let y = 10; y < 15; y++) {
		for (let x = 10; x < 15; x++) {
			wrapFar += wrapped.field[y * 15 + x];
			clipFar += clipped.field[y * 15 + x];
		}
	}
	assert.ok(wrapFar > 0);
	assert.equal(clipFar, 0);
	assert.equal(Object.keys(clipped.field).length, clipped.field.length);
});

test('seedGarden soups an elliptical glade around the packet and leaves touched false', () => {
	const a = emptyBoard(WORLD_COLS, WORLD_ROWS);
	seedGarden(a, 'acorn');
	const b = emptyBoard(WORLD_COLS, WORLD_ROWS);
	seedGarden(b, 'acorn');

	assert.equal(a.touched, false);
	assert.equal(a.generations, 0);
	assert.equal(a.chain, advanceChain(ROOT_SEED));
	assert.equal(a.chain, b.chain);
	assert.deepEqual(a.cells, b.cells);
	assert.deepEqual(a.age, b.age);

	const packet = new Set();
	const rows = PACKETS.acorn.rows;
	const sx = Math.floor(WORLD_COLS / 2) - Math.floor(rows[0].length / 2);
	const sy = Math.floor(WORLD_ROWS / 2) - Math.floor(rows.length / 2);
	for (let y = 0; y < rows.length; y++) {
		for (let x = 0; x < rows[y].length; x++) {
			if (rows[y][x] === 'O') packet.add((sy + y) * WORLD_COLS + (sx + x));
		}
	}
	assert.equal(packet.size, 7);

	const cx = WORLD_COLS / 2;
	const cy = WORLD_ROWS / 2;
	let live = 0;
	let far = 0;
	let farLive = 0;
	let band = 0;
	let bandLive = 0;
	for (let row = 0; row < WORLD_ROWS; row++) {
		for (let col = 0; col < WORLD_COLS; col++) {
			const i = row * WORLD_COLS + col;
			const cell = a.cells[i];
			live += cell;
			if (Math.abs(col - cx) <= 107 && Math.abs(row - cy) <= 60) {
				assert.equal(cell, packet.has(i) ? 1 : 0, `opening view ${col},${row}`);
			}
			const d = Math.hypot((col - cx) / 170, (row - cy) / 96);
			if (d <= 1) {
				assert.equal(cell, packet.has(i) ? 1 : 0);
			} else if (d >= 1.55) {
				far++;
				farLive += cell;
			} else {
				band++;
				bandLive += cell;
			}
		}
	}
	const farDensity = farLive / far;
	assert.ok(farDensity > SOUP_DENSITY - 0.02);
	assert.ok(farDensity < SOUP_DENSITY + 0.02);
	const bandDensity = bandLive / band;
	assert.ok(bandDensity > 0);
	assert.ok(bandDensity < SOUP_DENSITY);
	assert.equal(a.population, live);
});
