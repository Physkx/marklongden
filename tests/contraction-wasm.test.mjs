import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { createContractionSim } from '../src/lib/contraction/wasm.ts';

const wasmPath = join(process.cwd(), 'src', 'lib', 'contraction', 'contraction.wasm');
const module = new WebAssembly.Module(readFileSync(wasmPath));

test('contraction.wasm pours, steps, splashes, collapses and builds surface across all three regimes', () => {
	const count = 512;
	const grainsPerDrop = 2;
	const sim = createContractionSim(module, count, grainsPerDrop);
	try {
		assert.equal(sim.gridWidth, 240);
		assert.equal(sim.gridHeight, 135);
		assert.equal(sim.grainStride, 32);

		for (const mode of [0, 1, 2]) {
			sim.pour(count, mode);
			sim.seed(count);
			for (let i = 0; i < 6; i++) {
				sim.step(count, { x: 480, y: 270, dx: 6, dy: -4, pull: mode === 0 ? 0.5 : 0 }, i * 0.016, 0.55, mode, 1.0);
				sim.stepGrains(count, 0.55);
			}
			sim.splash(count, 480, 270, 18);
			sim.collapse(count, 480, 270, 6);
			sim.rebuildSurface(count);

			const surface = sim.surfaceView();
			let wetPixels = 0;
			for (let i = 3; i < surface.length; i += 4) {
				if (surface[i] > 20) wetPixels++;
			}
			assert.ok(wetPixels > 100, `mode ${mode} wet pixel count ${wetPixels}`);

			const grains = sim.grainsView(count);
			let invalid = 0;
			for (let i = 0; i < grains.length; i += 8) {
				if (!Number.isFinite(grains[i]) || !Number.isFinite(grains[i + 1])) invalid++;
			}
			assert.equal(invalid, 0, `mode ${mode} grain positions must stay finite`);
		}
	} finally {
		sim.dispose();
	}
});
