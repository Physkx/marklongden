import assert from 'node:assert/strict';
import test from 'node:test';

import { createFlowDriver } from '../src/lib/shaders/life-flow.ts';

const VIEW = { left: 0, top: 0, cellPx: 18 };

function startFlow() {
	const seen = { sharpness: [], codes: [] };
	const flow = createFlowDriver({
		setLayout: ({ density }) => seen.sharpness.push(density),
		setCells: (codes) => seen.codes.push([...codes]),
		draw() {}
	});
	flow.resize(1000, 500, 1);
	return { flow, seen };
}

function boardOf(cells, { age = cells, dissolving = false } = {}) {
	return { cells: Uint8Array.from(cells), age: Uint8Array.from(age), cols: cells.length, rows: 1, dissolving };
}

function play(frameSeconds, seconds = 12) {
	const { flow, seen } = startFlow();
	flow.upload(boardOf([1]));
	for (let clock = 0; clock < seconds;) {
		const step = frameSeconds(seen.sharpness.at(-1));
		clock += step;
		if (!flow.render(step, VIEW)) return { keptUp: false, sharpness: seen.sharpness.at(-1), clock };
	}
	return { keptUp: true, sharpness: seen.sharpness.at(-1) };
}

test('the flow trades sharpness for speed, and gives up only when that cannot save it', () => {
	const fast = play(() => 1 / 60);
	assert.deepEqual(fast, { keptUp: true, sharpness: 1 });

	const fillBound = play((sharpness) => Math.max(1 / 60, 0.032 * sharpness ** 2));
	assert.deepEqual(fillBound, { keptUp: true, sharpness: 0.7 });

	const cappedAt30 = play(() => 1 / 30);
	assert.deepEqual(cappedAt30, { keptUp: true, sharpness: 1 });

	let frames = 0;
	const oneStall = play(() => (++frames === 100 ? 2 : 1 / 60));
	assert.deepEqual(oneStall, { keptUp: true, sharpness: 1 });

	const weakGpu = (sharpness) => 0.2 * (0.3 + 0.7 * sharpness ** 2);
	const software = () => 0.43;
	for (const machine of [weakGpu, software]) {
		const { keptUp, clock } = play(machine);
		assert.equal(keptUp, false);
		assert.ok(clock < 8, `gave up after ${clock.toFixed(1)}s`);
	}
});

test('a cell flashes once at birth, counts its age, then dies once', () => {
	const { flow, seen } = startFlow();
	flow.upload(boardOf([1, 0]));
	flow.upload(boardOf([1, 0]));
	flow.upload(boardOf([1, 1], { age: [4, 1] }));
	flow.upload(boardOf([0, 1], { age: [0, 2] }));
	flow.upload(boardOf([0, 1], { age: [0, 3], dissolving: true }));
	assert.deepEqual(seen.codes, [[2, 0], [3, 0], [6, 2], [1, 4], [0, 1]]);
});
