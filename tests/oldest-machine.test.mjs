import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { DOCK_ROWS, TICK, createMachine } from '../src/lib/oldest-machine.ts';

const module = await WebAssembly.compile(await readFile(new URL('../src/lib/oldest-machine.wasm', import.meta.url)));

const COLS = 160;
const ROWS = 100;

const DROPS = 1200;
const AWAY = { x: -1e4, y: -1e4, dx: 0, dy: 0, pull: 0 };
const GOLD = [
	[0, 0, 0],
	[80, 63, 36],
	[150, 118, 63],
	[201, 168, 106],
	[240, 220, 171]
];

function pour(clock, cols = COLS, rows = ROWS) {
	const machine = createMachine(module, DROPS, clock);
	machine.resize(cols, rows);
	machine.dye(GOLD, false);
	return machine;
}

function run(machine, seconds, hand = AWAY) {
	for (let i = Math.round(seconds / TICK); i > 0; i--) machine.step(hand);
}

function read(machine, cols = COLS, rows = ROWS) {
	const { pixels, stride, margin } = machine.draw(0);
	const words = new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.length / 4);
	return Array.from({ length: rows }, (_, y) =>
		Array.from({ length: cols }, (_, x) => words[(y + margin) * stride + x + margin])
	);
}

const inked = (picture, ground) => picture.flat().filter((word) => word !== ground).length;

test('the loop paints a closed ring in ramp colours only', () => {
	const machine = pour(10);
	run(machine, 0.5);
	const picture = read(machine);
	const ramp = GOLD.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);
	assert.equal(picture.flat().filter((word) => !ramp.includes(word)).length, 0);

	const wet = (x, y) => {
		let count = 0;
		for (let row = y - 2; row <= y + 2; row++) {
			for (let col = x - 2; col <= x + 2; col++) if (picture[row][col] !== ramp[0]) count++;
		}
		return count > 12;
	};
	const middle = { x: COLS / 2, y: (ROWS - DOCK_ROWS) / 2 };
	assert.equal(wet(middle.x, middle.y), false, 'the ring is open in the middle');
	const spokes = 24;
	const crossed = Array.from({ length: spokes }, (_, i) => {
		const angle = (i / spokes) * 2 * Math.PI;
		for (let reach = 8; reach < 46; reach++) {
			const x = Math.round(middle.x + reach * Math.cos(angle));
			const y = Math.round(middle.y + reach * Math.sin(angle));
			if (y > 2 && y < ROWS - 2 && wet(x, y)) return true;
		}
		return false;
	}).filter(Boolean).length;
	assert.equal(crossed, spokes, 'the ring has no gap');
});

test('the clock wraps after the mirrored cycle and the machine keeps running', () => {
	const machine = pour(107.5);
	run(machine, 1);
	assert.ok(machine.clock < 1, `clock ${machine.clock}`);
	run(machine, 4);
	assert.ok(inked(read(machine), 0xff000000) > 200);
});

test('a splash and a long pull both change the picture', () => {
	const calm = pour(20);
	const splashed = pour(20);
	const pulled = pour(20);
	splashed.splash(COLS / 2 + 30, ROWS / 2, 0.6);
	run(calm, 0.5);
	run(splashed, 0.5);
	run(pulled, 0.5, { ...AWAY, x: COLS / 2, y: ROWS / 2, pull: 1 });
	const still = read(calm).flat();
	const changed = (machine) => read(machine).flat().filter((word, i) => word !== still[i]).length;
	assert.ok(changed(splashed) > 300);
	assert.ok(changed(pulled) > 300);
});

test('resizing and halving keep the ring filling the same share of the sheet', () => {
	const machine = pour(12);
	run(machine, 1);
	const before = inked(read(machine), 0xff000000) / (COLS * ROWS);
	machine.halve();
	assert.equal(machine.drops, DROPS / 2);
	run(machine, 0.5);
	const halved = inked(read(machine), 0xff000000) / (COLS * ROWS);
	assert.ok(Math.abs(halved - before) < 0.06, `${before} against ${halved}`);
	machine.resize(2 * COLS, 2 * ROWS);
	const grown = inked(read(machine, 2 * COLS, 2 * ROWS), 0xff000000) / (4 * COLS * ROWS);
	assert.ok(Math.abs(grown - halved) < 0.06, `${halved} against ${grown}`);
});
