import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { createGrid, renderLayers } from '../src/lib/ascii.ts';
import { createWasmLayers } from '../src/lib/shaders/ascii-cpu.ts';
import { advanceSoup, createSoup, inkSoup, scatterSoup } from '../src/lib/soup.ts';

const module = new WebAssembly.Module(
	readFileSync(join(import.meta.dirname, '../src/lib/shaders/ascii.wasm'))
);

function assertSameLayers(actual, expected, label) {
	assert.equal(actual.length, expected.length, label);
	const differing = expected.filter((layer, i) => layer !== actual[i]).length;
	assert.equal(differing, 0, `${label}: ${differing} layers differ`);
}

test('the Blood shader writes the same text as the TypeScript shader', () => {
	const render = createWasmLayers(new WebAssembly.Instance(module));
	for (const [cols, rows, aspect] of [[160, 72, 1.65], [100, 64, 100 / 64], [24, 16, 2.1], [400, 125, 1.83], [57, 141, 1.65]]) {
		const grid = createGrid(cols, rows, aspect);
		const soup = createSoup(cols, rows, grid.dead);
		for (const [frame, start] of [0, 8, 1247.75, 86_400, 1e7].entries()) {
			for (let step = 0; step < 6; step++) {
				const time = start + step / 24;
				scatterSoup(soup, (step * 7) % cols, (step * 5) % rows);
				advanceSoup(soup, 1 / 24);
				const overlay = frame === 1 ? null : inkSoup(soup);
				const scale = [0, 0.35, 0.68, 1][step % 4];
				const label = `${cols}x${rows} at ${time}s, overlay ${overlay ? scale : 'off'}`;
				assertSameLayers(render(grid, time, overlay, scale), renderLayers(grid, time, overlay, scale), label);
			}
		}
	}
});

test('text still matches after the sine reduction runs out of precision', () => {
	const render = createWasmLayers(new WebAssembly.Instance(module));
	const grid = createGrid(99, 57);
	const overlay = new Float32Array(99 * 57).fill(1);
	const scale = 0.0791643314225746;
	for (const time of [2 ** 24, 100_000_000.125]) {
		assertSameLayers(render(grid, time, overlay, scale), renderLayers(grid, time, overlay, scale), `${time}s`);
	}
});

test('a shader that traps hands the frame to TypeScript and is not called again', () => {
	const { exports } = new WebAssembly.Instance(module);
	let calls = 0;
	const shade = () => {
		calls++;
		throw new WebAssembly.RuntimeError('unreachable');
	};
	const render = createWasmLayers({ exports: { ...exports, shade } });
	const grid = createGrid(40, 24);
	assertSameLayers(render(grid, 1), renderLayers(grid, 1), 'trapped frame');
	assertSameLayers(render(grid, 2), renderLayers(grid, 2), 'next frame');
	assert.equal(calls, 1);
});
