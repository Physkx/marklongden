import assert from 'node:assert/strict';
import test from 'node:test';

import {
	SEED,
	initialGraph,
	layoutStep,
	mulberry32,
	rewrite,
	seatNewNodes
} from '../scripts/hypergraph.ts';

const NODES_AT = [1, 2, 4, 7, 13, 23, 42, 78, 143, 265, 484];

test('wm6655: edges are twice nodes at every generation, pinned counts', () => {
	let graph = initialGraph();
	assert.equal(graph.nodeCount, NODES_AT[0]);
	assert.equal(graph.edges.length, 2 * graph.nodeCount);
	for (let gen = 1; gen < NODES_AT.length; gen++) {
		graph = rewrite(graph).graph;
		assert.equal(graph.nodeCount, NODES_AT[gen], `nodes at generation ${gen}`);
		assert.equal(graph.edges.length, 2 * graph.nodeCount, `edges at generation ${gen}`);
	}
});

test('ordered edge multisets after generations 1 and 2', () => {
	let graph = initialGraph();
	graph = rewrite(graph).graph;
	assert.deepEqual(graph.edges, [
		[0, 0],
		[0, 1],
		[0, 1],
		[0, 1]
	]);
	assert.equal(graph.nodeCount, 2);
	graph = rewrite(graph).graph;
	assert.deepEqual(graph.edges, [
		[0, 0],
		[0, 2],
		[0, 2],
		[1, 2],
		[0, 1],
		[0, 3],
		[1, 3],
		[1, 3]
	]);
	assert.equal(graph.nodeCount, 4);
});

test('a budget limits the events and never consumes an edge twice', () => {
	let graph = initialGraph();
	for (let gen = 0; gen < 6; gen++) graph = rewrite(graph).graph;
	const full = rewrite(graph).born.length;
	assert.ok(full > 3, 'the full generation has more events than the budget');

	const { graph: next, born } = rewrite(graph, 3);
	assert.equal(born.length, 3);
	assert.equal(next.nodeCount, graph.nodeCount + 3);
	assert.deepEqual(
		born.map((ev) => ev.w),
		[graph.nodeCount, graph.nodeCount + 1, graph.nodeCount + 2]
	);

	const remaining = new Map();
	for (const [a, b] of graph.edges) remaining.set(`${a},${b}`, (remaining.get(`${a},${b}`) ?? 0) + 1);
	for (const [a, b] of next.edges.slice(0, graph.edges.length - 2 * born.length)) {
		remaining.set(`${a},${b}`, (remaining.get(`${a},${b}`) ?? 0) - 1);
	}
	for (const ev of born) {
		for (const key of [`${ev.x},${ev.y}`, `${ev.x},${ev.z}`]) {
			const left = remaining.get(key) ?? 0;
			assert.ok(left > 0, `edge ${key} consumed more often than it occurs`);
			remaining.set(key, left - 1);
		}
	}
	for (const [key, left] of remaining) assert.equal(left, 0, `edge ${key} vanished without an event`);
});

test('a lone node stays at the centre; two nodes are not flung to corners', () => {
	const one = initialGraph();
	const pos1 = new Float32Array([0.5, 0.5]);
	const vel1 = new Float32Array(2);
	layoutStep(one, pos1, vel1);
	assert.equal(pos1[0], 0.5);
	assert.equal(pos1[1], 0.5);

	const two = rewrite(one).graph;
	const pos2 = new Float64Array([0.5, 0.5, 0.51, 0.5]);
	const vel2 = new Float64Array(4);
	for (let i = 0; i < 8; i++) layoutStep(two, pos2, vel2);
	for (let i = 0; i < 2; i++) {
		assert.ok(pos2[i * 2] > 0.2 && pos2[i * 2] < 0.8, `node ${i} x`);
		assert.ok(pos2[i * 2 + 1] > 0.2 && pos2[i * 2 + 1] < 0.8, `node ${i} y`);
	}
});

test('a budded node is seated on its parent, within one offset', () => {
	const rng = mulberry32(SEED);
	const one = initialGraph();
	const two = rewrite(one).graph;
	const { positions, velocities } = seatNewNodes(
		two,
		one.nodeCount,
		new Float64Array([0.5, 0.5]),
		new Float64Array([0.001, -0.002]),
		rng
	);
	assert.equal(positions.length, two.nodeCount * 2);
	assert.equal(positions[0], 0.5);
	assert.equal(positions[1], 0.5);
	assert.ok(Math.abs(positions[2] - 0.5) <= 0.02, 'budded x within one offset of parent');
	assert.ok(Math.abs(positions[3] - 0.5) <= 0.02, 'budded y within one offset of parent');

	assert.equal(velocities.length, two.nodeCount * 2);
	assert.equal(velocities[0], 0.001, 'the existing node keeps its velocity');
	assert.equal(velocities[2], 0, 'a new node arrives at rest');
});

test('the layout is deterministic from the seed', () => {
	const walk = () => {
		const rng = mulberry32(SEED);
		let graph = initialGraph();
		let positions = new Float64Array(2);
		let velocities = new Float64Array(2);
		for (let gen = 0; gen < 5; gen++) {
			const old = graph.nodeCount;
			graph = rewrite(graph).graph;
			({ positions, velocities } = seatNewNodes(graph, old, positions, velocities, rng));
			for (let s = 0; s < 10; s++) layoutStep(graph, positions, velocities);
		}
		return positions;
	};
	const a = walk();
	const b = walk();
	assert.equal(a.length, b.length);
	let differ = 0;
	for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) differ++;
	assert.equal(differ, 0, `${differ} of ${a.length} positions differ between runs`);
});
