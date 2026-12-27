export type ContractionModeId = 'contraction' | 'crossing' | 'spiral';

export type ContractionModeInfo = {
	id: ContractionModeId;
	code: number;
	label: string;
	section: string;
};

export const CONTRACTION_MODES: readonly ContractionModeInfo[] = [
	{ id: 'contraction', code: 0, label: 'Contraction', section: 'XVI' },
	{ id: 'crossing', code: 1, label: 'Crossing', section: 'X' },
	{ id: 'spiral', code: 2, label: 'Spiral', section: 'III' }
];

export const PLATE_WIDTH = 960;
export const PLATE_HEIGHT = 540;
export const MIN_PARTICLES = 512;
export const MAX_PARTICLES = 2048;
export const MIN_COHESION = 0.25;
export const MAX_COHESION = 1.6;
export const DEFAULT_COHESION = 1.0;

export type ContractionHand = {
	x: number;
	y: number;
	dx: number;
	dy: number;
	pull: number;
};

type ContractionExports = {
	memory: WebAssembly.Memory;
	__wasm_call_ctors?: () => void;
	blood_alloc: (bytes: number, align: number) => number;
	blood_free: (ptr: number, bytes: number) => void;
	contraction_particle_size: () => number;
	contraction_grain_size: () => number;
	contraction_grid_width: () => number;
	contraction_grid_height: () => number;
	contraction_pour: (drops: number, count: number, mode: number) => void;
	contraction_step: (
		drops: number,
		count: number,
		x: number,
		y: number,
		dx: number,
		dy: number,
		pull: number,
		time: number,
		dt: number,
		mode: number,
		cohesion: number
	) => void;
	contraction_splash: (drops: number, count: number, x: number, y: number, force: number) => void;
	contraction_collapse: (drops: number, count: number, x: number, y: number, strength: number) => void;
	contraction_seed: (drops: number, count: number, grains: number, n: number, grid: number, cells: number) => void;
	contraction_grains: (drops: number, count: number, grains: number, n: number, grid: number, cells: number, dt: number) => void;
	contraction_surface: (drops: number, count: number, field: number, length: number, rgba: number, bytes: number) => void;
};

function isFn(value: WebAssembly.ExportValue | undefined): value is (...args: number[]) => number {
	return typeof value === 'function';
}

function readExports(exports: WebAssembly.Exports): ContractionExports | null {
	if (!(exports.memory instanceof WebAssembly.Memory)) return null;
	if (
		!isFn(exports.blood_alloc) ||
		!isFn(exports.blood_free) ||
		!isFn(exports.contraction_particle_size) ||
		!isFn(exports.contraction_grain_size) ||
		!isFn(exports.contraction_grid_width) ||
		!isFn(exports.contraction_grid_height) ||
		!isFn(exports.contraction_pour) ||
		!isFn(exports.contraction_step) ||
		!isFn(exports.contraction_splash) ||
		!isFn(exports.contraction_collapse) ||
		!isFn(exports.contraction_seed) ||
		!isFn(exports.contraction_grains) ||
		!isFn(exports.contraction_surface)
	) {
		return null;
	}
	return {
		memory: exports.memory,
		__wasm_call_ctors: isFn(exports.__wasm_call_ctors) ? exports.__wasm_call_ctors : undefined,
		blood_alloc: exports.blood_alloc,
		blood_free: exports.blood_free,
		contraction_particle_size: exports.contraction_particle_size,
		contraction_grain_size: exports.contraction_grain_size,
		contraction_grid_width: exports.contraction_grid_width,
		contraction_grid_height: exports.contraction_grid_height,
		contraction_pour: exports.contraction_pour,
		contraction_step: exports.contraction_step,
		contraction_splash: exports.contraction_splash,
		contraction_collapse: exports.contraction_collapse,
		contraction_seed: exports.contraction_seed,
		contraction_grains: exports.contraction_grains,
		contraction_surface: exports.contraction_surface
	};
}

let compiledModule: Promise<WebAssembly.Module> | undefined;

export function loadContractionWasm(): Promise<WebAssembly.Module> {
	if (!compiledModule) {
		const url = new URL('./contraction.wasm?no-inline', import.meta.url);
		compiledModule = (async () => {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`contraction.wasm: ${response.status}`);
			if (typeof WebAssembly.compileStreaming === 'function') {
				try {
					return await WebAssembly.compileStreaming(response.clone());
				} catch {
					return WebAssembly.compile(await response.arrayBuffer());
				}
			}
			return WebAssembly.compile(await response.arrayBuffer());
		})().catch((error) => {
			compiledModule = undefined;
			throw error;
		});
	}
	return compiledModule;
}

export type ContractionSim = {
	readonly capacity: number;
	readonly grainsPerDrop: number;
	readonly grainStride: number;
	readonly gridWidth: number;
	readonly gridHeight: number;
	pour(count: number, mode: number): void;
	seed(count: number): void;
	step(count: number, hand: ContractionHand, time: number, dt: number, mode: number, cohesion: number): void;
	stepGrains(count: number, dt: number): void;
	rebuildSurface(count: number): void;
	splash(count: number, x: number, y: number, force: number): void;
	collapse(count: number, x: number, y: number, strength: number): void;
	surfaceView(): Uint8Array<ArrayBuffer>;
	grainsView(count: number): Float32Array<ArrayBuffer>;
	dispose(): void;
};

export function createContractionSim(
	module: WebAssembly.Module,
	capacity: number,
	grainsPerDrop: number
): ContractionSim {
	const instance = new WebAssembly.Instance(module);
	const wasm = readExports(instance.exports);
	if (!wasm) throw new Error('Invalid contraction.wasm exports');
	wasm.__wasm_call_ctors?.();

	const particleSize = wasm.contraction_particle_size() >>> 0;
	const grainStride = wasm.contraction_grain_size() >>> 0;
	const gridWidth = wasm.contraction_grid_width() >>> 0;
	const gridHeight = wasm.contraction_grid_height() >>> 0;
	const gridSize = gridWidth * gridHeight;

	const dropsBytes = particleSize * capacity;
	const fieldBytes = gridSize * 12;
	const surfaceBytes = gridSize * 4;
	const grainsBytes = grainStride * grainsPerDrop * capacity;

	const dropsPtr = wasm.blood_alloc(dropsBytes, 16) >>> 0;
	const fieldPtr = wasm.blood_alloc(fieldBytes, 16) >>> 0;
	const surfacePtr = wasm.blood_alloc(surfaceBytes, 16) >>> 0;
	const grainsPtr = wasm.blood_alloc(grainsBytes, 16) >>> 0;
	if (!dropsPtr || !fieldPtr || !surfacePtr || !grainsPtr) {
		throw new Error('Blood allocator exhausted');
	}

	let disposed = false;
	const floatsPerGrain = grainStride / 4;

	return {
		capacity,
		grainsPerDrop,
		grainStride,
		gridWidth,
		gridHeight,
		pour(count, mode) {
			if (disposed) return;
			wasm.contraction_pour(dropsPtr, count, mode);
		},
		seed(count) {
			if (disposed) return;
			wasm.contraction_seed(dropsPtr, count, grainsPtr, count * grainsPerDrop, fieldPtr, gridSize * 3);
		},
		step(count, hand, time, dt, mode, cohesion) {
			if (disposed) return;
			wasm.contraction_step(dropsPtr, count, hand.x, hand.y, hand.dx, hand.dy, hand.pull, time, dt, mode, cohesion);
		},
		stepGrains(count, dt) {
			if (disposed) return;
			wasm.contraction_grains(dropsPtr, count, grainsPtr, count * grainsPerDrop, fieldPtr, gridSize * 3, dt);
		},
		rebuildSurface(count) {
			if (disposed) return;
			wasm.contraction_surface(dropsPtr, count, fieldPtr, gridSize * 3, surfacePtr, surfaceBytes);
		},
		splash(count, x, y, force) {
			if (disposed) return;
			wasm.contraction_splash(dropsPtr, count, x, y, force);
		},
		collapse(count, x, y, strength) {
			if (disposed) return;
			wasm.contraction_collapse(dropsPtr, count, x, y, strength);
		},
		surfaceView() {
			return new Uint8Array(wasm.memory.buffer as ArrayBuffer, surfacePtr, surfaceBytes);
		},
		grainsView(count) {
			return new Float32Array(wasm.memory.buffer as ArrayBuffer, grainsPtr, count * grainsPerDrop * floatsPerGrain);
		},
		dispose() {
			if (disposed) return;
			disposed = true;
			wasm.blood_free(grainsPtr, grainsBytes);
			wasm.blood_free(surfacePtr, surfaceBytes);
			wasm.blood_free(fieldPtr, fieldBytes);
			wasm.blood_free(dropsPtr, dropsBytes);
		}
	};
}
