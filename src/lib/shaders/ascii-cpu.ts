import {
	GLYPH_OFFSETS,
	FIELD_DATA,
	SHADING,
	SHIMMER_SPEED,
	renderLayers,
	resolveLayers,
	type Grid
} from '../ascii.ts';

type RenderLayers = typeof renderLayers;

type Shader = WebAssembly.Exports & {
	memory: WebAssembly.Memory;
	blood_alloc: (bytes: number, alignment: number) => number;
	blood_free: (address: number, bytes: number) => void;
	shade: (...values: number[]) => void;
};

type Cells = {
	grid: Grid;
	address: number;
	bytes: number;
	planes: Float32Array<ArrayBuffer>;
	overlay: Float32Array<ArrayBuffer>;
	glyphs: Uint8Array<ArrayBuffer>;
};

const ALIGNMENT = 16;
const PLANE_COUNT = 7;
const OVERLAY_PLANE = 6;
const EXACT_TURN_SECONDS = 2 ** 24;

const TUNING = Float64Array.of(
	SHADING.FIELD_SIZE,
	SHADING.CHAR_STEPS,
	SHADING.BUCKET_STEPS,
	SHADING.BLACK_FLOOR,
	SHADING.GAMMA,
	SHADING.EXPOSURE,
	SHADING.SHIMMER,
	SHIMMER_SPEED
);

export function createWasmLayers(instance: WebAssembly.Instance): RenderLayers {
	const { memory, blood_alloc, blood_free, shade } = instance.exports as Shader;

	const allocate = (bytes: number) => {
		const address = blood_alloc(bytes, ALIGNMENT) >>> 0;
		if (!address) throw new Error('Character grid allocation failed');
		return address;
	};

	const offsets = allocate(GLYPH_OFFSETS.byteLength + TUNING.byteLength + FIELD_DATA.byteLength);
	const tuning = offsets + GLYPH_OFFSETS.byteLength;
	const field = tuning + TUNING.byteLength;
	new Float64Array(memory.buffer, offsets, GLYPH_OFFSETS.length).set(GLYPH_OFFSETS);
	new Float64Array(memory.buffer, tuning, TUNING.length).set(TUNING);
	new Float32Array(memory.buffer, field, FIELD_DATA.length).set(FIELD_DATA);

	let cells: Cells | null = null;

	const bind = (grid: Grid): Cells => {
		if (cells) blood_free(cells.address, cells.bytes);
		cells = null;
		const count = grid.cols * grid.rows;
		const planeBytes = count * Float32Array.BYTES_PER_ELEMENT;
		const bytes = planeBytes * PLANE_COUNT + count;
		const address = allocate(bytes);
		const planes = new Float32Array(memory.buffer, address, count * PLANE_COUNT);
		[grid.sourceRadius, grid.angle, grid.omega, grid.gain, grid.add, grid.soupGain].forEach((values, plane) =>
			planes.set(values, plane * count)
		);
		return {
			grid,
			address,
			bytes,
			planes,
			overlay: planes.subarray(OVERLAY_PLANE * count),
			glyphs: new Uint8Array(memory.buffer, address + planeBytes * PLANE_COUNT, count)
		};
	};

	const render: RenderLayers = (grid, time, overlay = null, overlayScale = 1) => {
		if (time > EXACT_TURN_SECONDS) return renderLayers(grid, time, overlay, overlayScale);
		if (cells?.grid !== grid) cells = bind(grid);
		const { planes, glyphs } = cells;
		if (overlay) cells.overlay.set(overlay);
		else cells.overlay.fill(0);
		shade(
			planes.byteOffset, planes.length,
			field, FIELD_DATA.length,
			offsets, GLYPH_OFFSETS.length,
			tuning, TUNING.length,
			glyphs.byteOffset, glyphs.length,
			grid.cols, time, overlayScale
		);
		return resolveLayers(grid, { time, overlay, overlayScale }, glyphs);
	};

	let current = render;
	return (...frame) => {
		try {
			return current(...frame);
		} catch (error) {
			if (current === renderLayers) throw error;
			current = renderLayers;
			return renderLayers(...frame);
		}
	};
}

async function loadWasmLayers(signal: AbortSignal): Promise<RenderLayers> {
	const response = await fetch(new URL('./ascii.wasm?no-inline', import.meta.url), { signal });
	if (!response.ok) throw new Error(`ascii.wasm: ${response.status}`);
	const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
	signal.throwIfAborted();
	return createWasmLayers(instance);
}

export function createCpuLayers(signal: AbortSignal): RenderLayers {
	let render = renderLayers;
	loadWasmLayers(signal).then(
		(loaded) => {
			render = loaded;
		},
		(error) => {
			if (import.meta.env.DEV && !signal.aborted) console.warn('Character shading module unavailable', error);
		}
	);
	return (...frame) => render(...frame);
}
