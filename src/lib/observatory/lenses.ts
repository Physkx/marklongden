import { createInk } from '#lib/aeon/ink.js';
import { scene } from '#lib/aeon/scene.js';
import { createSimulation } from '#lib/aeon/simulation.js';
import { createView } from '#lib/aeon/view.js';
import { createGrid } from '#lib/ascii.js';
import { PULSE_SLOTS, type ContractionPalette, type ContractionPulse } from '#lib/contraction/types.js';
import { createContractionSim, loadContractionWasm, PLATE_HEIGHT, PLATE_WIDTH } from '#lib/contraction/wasm.js';
import { createWebGl2ContractionRenderer } from '#lib/contraction/webgl2.js';
import { mulberry32, stepConway } from '#lib/life.js';
import { DOCK_ROWS, TICK, createStage, idleHand, loadMachine } from '#lib/oldest-machine.js';
import { observePixelSize } from '#lib/pixel-size.js';
import { createCpuLayers } from '#lib/shaders/ascii-cpu.js';
import { createGlSurface } from '#lib/shaders/native-surface.js';
import { advanceSoup, createSoup, inkSoup } from '#lib/soup.js';
import { observeActive } from '#lib/viewport-gate.js';

export type Piece = 'singularity' | 'aeon' | 'contraction' | 'machine' | 'life';
type Lens = { canvas: HTMLCanvasElement; fps: number; draw: (seconds: number) => void };

const LENS_PALETTE: ContractionPalette = {
	stops: [
		[6, 5, 4],
		[80, 63, 36],
		[150, 118, 63],
		[201, 168, 106],
		[240, 220, 171]
	],
	highlight: [246, 240, 228],
	inverted: false
};

const EMPTY_PULSES: readonly ContractionPulse[] = Array.from({ length: PULSE_SLOTS }, () => ({
	x: 0,
	y: 0,
	age: -1,
	strength: 0
}));

async function contraction(signal: AbortSignal): Promise<Lens> {
	const count = 512;
	const per = 4;
	const module = await loadContractionWasm();
	signal.throwIfAborted();
	const sim = createContractionSim(module, count, per);
	try {
		sim.pour(count, 0);
		sim.seed(count);
		let elapsed = 0;
		const idleHand = { x: PLATE_WIDTH * 0.5, y: PLATE_HEIGHT * 0.5, dx: 0, dy: 0, pull: 0 };
		for (let i = 0; i < 12; i++) {
			sim.step(count, idleHand, elapsed, 0.55, 0, 1.0);
			sim.stepGrains(count, 0.55);
			elapsed += 0.55 / 60;
		}
		const stage = await createGlSurface(
			{ powerPreference: 'low-power', alpha: false },
			(context) => createWebGl2ContractionRenderer(context, sim.gridWidth, sim.gridHeight, count * per, sim.grainStride),
			signal
		);
		signal.addEventListener(
			'abort',
			() => {
				stage.dispose();
				sim.dispose();
			},
			{ once: true }
		);
		stage.resize(420, 420, 1, 'lens');
		return {
			canvas: stage.canvas,
			fps: 24,
			draw(dt) {
				if (dt > 0) {
					const stepDt = Math.min(0.7, dt * 33);
					sim.step(count, idleHand, elapsed, stepDt, 0, 1.0);
					sim.stepGrains(count, stepDt);
					elapsed += stepDt / 60;
				}
				sim.rebuildSurface(count);
				stage.draw({
					surface: sim.surfaceView(),
					grains: sim.grainsView(count),
					grainCount: count * per,
					retireStart: count * per,
					retireEnd: count * per,
					retireFade: 1,
					time: elapsed,
					mode: 0,
					cohesion: 1.0,
					pullStrength: 0,
					pointerPlateX: PLATE_WIDTH * 0.5,
					pointerPlateY: PLATE_HEIGHT * 0.5,
					pulses: EMPTY_PULSES,
					palette: LENS_PALETTE
				});
			}
		};
	} catch (error) {
		sim.dispose();
		throw error;
	}
}

async function aeon(signal: AbortSignal): Promise<Lens> {
	const simulation = await createSimulation(signal);
	const view = createView(simulation);
	const stage = await createGlSurface(
		{ powerPreference: 'low-power', alpha: false },
		(context) => scene(context, simulation, view),
		signal
	).catch(() => {
		signal.throwIfAborted();
		return createInk(simulation, view);
	});
	signal.addEventListener('abort', stage.dispose, { once: true });
	view.resize(stage.canvas, 420, 420);
	stage.fit();
	return {
		canvas: stage.canvas,
		fps: 24,
		draw(dt) {
			if (dt) simulation.advance(dt);
			stage.draw(false);
		}
	};
}

function plate(size: number) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = size;
	const ctx = canvas.getContext('2d', { alpha: false });
	if (!ctx) throw new Error('Canvas unavailable');
	return ctx;
}

function singularity(signal: AbortSignal): Lens {
	const cols = 100;
	const rows = 64;
	const grid = createGrid(cols, rows, cols / rows);
	const soup = createSoup(cols, rows, grid.dead);
	const renderLayers = createCpuLayers(signal);
	advanceSoup(soup, 0.1);
	const size = 800;
	const ctx = plate(size);
	const ink = ['#88572f', '#d89845', '#ffce78', '#fff2c6'];
	ctx.font = 'bold 14px monospace';
	ctx.scale(size / cols / ctx.measureText('0').width, 1);
	ctx.textBaseline = 'middle';
	const width = cols * ctx.measureText('0').width;
	let time = 8;
	return {
		canvas: ctx.canvas,
		fps: 12,
		draw(dt) {
			time += dt * 2;
			ctx.fillStyle = '#060504';
			ctx.fillRect(0, 0, width, size);
			advanceSoup(soup, dt);
			const layers = renderLayers(grid, time, inkSoup(soup), 0.68);
			for (let i = 0; i < layers.length; i++) {
				ctx.fillStyle = ink[i];
				const lines = layers[i].split('\n');
				for (let y = 0; y < rows; y++) {
					if (lines[y]) ctx.fillText(lines[y], 0, (y + 0.5) * size / rows);
				}
			}
		}
	};
}

async function machine(host: HTMLElement, signal: AbortSignal): Promise<Lens> {
	const fluid = await loadMachine(1400, 6);
	signal.throwIfAborted();
	const canvas = document.createElement('canvas');
	const stage = createStage(fluid, canvas, DOCK_ROWS);
	fluid.dye([[6, 5, 4], [80, 63, 36], [150, 118, 63], [201, 168, 106], [240, 220, 171]], false);
	const fit = () => {
		const width = host.clientWidth;
		const cell = Math.max(1, Math.round(width * devicePixelRatio / 120)) / devicePixelRatio;
		const rim = Math.round(width * 0.08 / cell) * cell;
		canvas.style.margin = `${rim}px`;
		stage.fit(width - 2 * rim, width - 2 * rim, cell);
	};
	fit();
	signal.addEventListener('abort', observePixelSize(host, fit), { once: true });
	const hand = idleHand();
	const settling = 0.5;
	let owed = settling;
	return {
		canvas,
		fps: 30,
		draw(dt) {
			for (owed += dt; owed >= TICK; owed -= TICK) fluid.step(hand);
			stage.paint(1 - owed / TICK);
		}
	};
}

function life(): Lens {
	const count = 65;
	const mid = (count - 1) / 2;
	const cell = 10;
	const ctx = plate(count * cell);
	let cells = new Uint8Array(count * count);
	let next = cells.slice();
	const trails = cells.slice();
	const colours = ['#221a11', '#301e0f', '#513115', '#784517', '#ae641e', '#e2993a', '#ffca6e', '#ffedb6'];
	let age = 0;

	function seed() {
		const random = mulberry32(3819);
		for (let y = 0; y <= mid; y++) {
			for (let x = y; x <= mid; x++) {
				const alive = Number(Math.hypot(x, y) < mid - 1 && random() < 0.36);
				for (const dx of [-x, x]) {
					for (const dy of [-y, y]) {
						cells[(mid + dx) * count + mid + dy] = cells[(mid + dy) * count + mid + dx] = alive;
					}
				}
			}
		}
		age = 0;
		for (let i = 0; i < 8; i++) step();
	}

	function step() {
		stepConway(cells, next, count, count);
		[cells, next] = [next, cells];
		for (let i = 0; i < cells.length; i++) {
			trails[i] = cells[i] ? 7 : Math.max(0, trails[i] - 1);
		}
		age++;
	}

	seed();
	return {
		canvas: ctx.canvas,
		fps: 5,
		draw(dt) {
			if (age >= 120) seed();
			else if (dt) step();
			ctx.fillStyle = '#070504';
			ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
			for (let i = 0; i < cells.length; i++) {
				const tone = trails[i];
				ctx.fillStyle = colours[tone];
				const inset = tone > 5 ? 0.6 : tone === 0 ? 3.8 : 1.8;
				ctx.fillRect(i % count * cell + inset, Math.floor(i / count) * cell + inset, cell - 2 * inset, cell - 2 * inset);
			}
		}
	};
}

export async function createLens(host: HTMLElement, piece: Piece, signal: AbortSignal) {
	signal.throwIfAborted();
	const lens = await {
		singularity: () => singularity(signal),
		aeon: () => aeon(signal),
		contraction: () => contraction(signal),
		machine: () => machine(host, signal),
		life
	}[piece]();
	signal.throwIfAborted();
	lens.draw(0);
	host.append(lens.canvas);
	let frame = 0;
	let previous = 0;
	let playing = false;

	function tick(now: number) {
		if (!previous || now - previous >= 1000 / lens.fps - 1) {
			lens.draw(previous ? Math.min((now - previous) / 1000, 0.12) : 0);
			previous = now;
		}
		frame = requestAnimationFrame(tick);
	}

	function update() {
		cancelAnimationFrame(frame);
		previous = 0;
		if (playing && visibility.isActive() && lens.canvas.isConnected) frame = requestAnimationFrame(tick);
	}

	const visibility = observeActive(host, update);
	const dispose = () => {
		visibility.dispose();
		cancelAnimationFrame(frame);
		lens.canvas.remove();
	};
	signal.addEventListener('abort', dispose, { once: true });
	lens.canvas.addEventListener('webglcontextlost', dispose, { once: true, signal });
	return (run: boolean) => {
		playing = run;
		update();
	};
}
