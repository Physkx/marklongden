import {
	FIELD_DATA,
	SHADING,
	SHIMMER_SPEED,
	createGrid,
	renderLayers,
	resolveLayers,
	type AsciiFrame,
	type Grid
} from '#lib/ascii.js';
import { acquireDevice, validateGpu } from '#lib/gpu-device.js';
import wgsl from './ascii.wgsl?raw';

declare const GPUBufferUsage: Record<
	'COPY_DST' | 'COPY_SRC' | 'MAP_READ' | 'STORAGE' | 'UNIFORM',
	GPUBufferUsageFlags
>;
declare const GPUMapMode: Record<'READ', GPUMapModeFlags>;

const TAU = Math.PI * 2;
const PHASE_SPAN = 16;

const TOLERANCE = 2 ** -11;
const PROOF_TOLERANCE = TOLERANCE / 4;
const PROOF_COLS = 160;
const PROOF_ROWS = 72;
const PROOF_TIME = PHASE_SPAN * 78 - 0.25;

const CELLS_PER_WORD = 4;
const WORKGROUP_WORDS = 64;
const FRAME_BYTES = 24;

const FLOAT_BYTES = Float32Array.BYTES_PER_ELEMENT;
const PHASE_PLANE = 5;
const OVERLAY_PLANE = 6;
const PLANE_COUNT = 7;

type SoupFrame = AsciiFrame & { overlay: Float32Array<ArrayBuffer> };

export type AsciiRaster = {
	draw: (frame: AsciiFrame & { overlay: Float32Array }) => void;
	dispose: () => void;
};

export type AsciiCompute = {
	lost: AbortSignal;
	createRaster: (grid: Grid, present: (layers: string[]) => void) => AsciiRaster;
	dispose: () => void;
};

type Program = { device: GPUDevice; pipeline: GPUComputePipeline; field: GPUBuffer };

function nearestTurn(angle: number): number {
	return angle - TAU * Math.round(angle / TAU);
}

function createReadback({ device, pipeline, field }: Program, grid: Grid, tolerance: number) {
	const { queue } = device;
	const count = grid.cols * grid.rows;
	const words = Math.ceil(count / CELLS_PER_WORD);
	const glyphBytes = words * Uint32Array.BYTES_PER_ELEMENT;
	const buffer = (size: number, usage: GPUBufferUsageFlags) => device.createBuffer({ size, usage });

	const uniforms = buffer(FRAME_BYTES, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
	const cells = buffer(count * PLANE_COUNT * FLOAT_BYTES, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST);
	const glyphs = buffer(glyphBytes, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC);
	const staging = buffer(glyphBytes, GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST);

	const group = device.createBindGroup({
		layout: pipeline.getBindGroupLayout(0),
		entries: [uniforms, field, cells, glyphs].map((resource, binding) => ({ binding, resource: { buffer: resource } }))
	});

	const writePlane = (plane: number, values: Float32Array<ArrayBuffer>) =>
		queue.writeBuffer(cells, plane * count * FLOAT_BYTES, values);
	[grid.sourceRadius, grid.omega, grid.gain, grid.add, grid.soupGain].forEach((values, plane) =>
		writePlane(plane, values)
	);

	const params = new ArrayBuffer(FRAME_BYTES);
	const integers = new Uint32Array(params);
	const floats = new Float32Array(params);
	integers.set([grid.cols, count]);
	floats[5] = tolerance;

	const phase = new Float32Array(count);
	let phaseTime = -1;

	const upload = (frame: SoupFrame) => {
		const base = Math.floor(frame.time / PHASE_SPAN) * PHASE_SPAN;
		if (base !== phaseTime) {
			phaseTime = base;
			for (let i = 0; i < count; i++) phase[i] = nearestTurn(grid.angle[i] - grid.omega[i] * base);
			writePlane(PHASE_PLANE, phase);
		}
		floats[2] = frame.time - base;
		floats[3] = nearestTurn(frame.time * SHIMMER_SPEED);
		floats[4] = frame.overlayScale;
		queue.writeBuffer(uniforms, 0, params);
		writePlane(OVERLAY_PLANE, frame.overlay);
	};

	return {
		count,
		read: async (frame: SoupFrame): Promise<string[]> => {
			upload(frame);
			const encoder = device.createCommandEncoder();
			const pass = encoder.beginComputePass();
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, group);
			pass.dispatchWorkgroups(Math.ceil(words / WORKGROUP_WORDS));
			pass.end();
			encoder.copyBufferToBuffer(glyphs, 0, staging, 0, glyphBytes);
			queue.submit([encoder.finish()]);

			await staging.mapAsync(GPUMapMode.READ);
			try {
				return resolveLayers(grid, frame, new Uint8Array(staging.getMappedRange()));
			} finally {
				staging.unmap();
			}
		},
		dispose: () => {
			for (const resource of [uniforms, cells, glyphs, staging]) resource.destroy();
		}
	};
}

async function matchesCpu(program: Program): Promise<boolean> {
	const grid = createGrid(PROOF_COLS, PROOF_ROWS);
	const overlay = Float32Array.from({ length: PROOF_COLS * PROOF_ROWS }, (_, i) => (i * 0.6180339887) % 1);
	const readback = createReadback(program, grid, PROOF_TOLERANCE);
	try {
		const layers = await readback.read({ time: PROOF_TIME, overlay, overlayScale: 1 });
		return renderLayers(grid, PROOF_TIME, overlay).every((layer, i) => layer === layers[i]);
	} finally {
		readback.dispose();
	}
}

export async function createAsciiCompute(signal: AbortSignal): Promise<AsciiCompute | null> {
	const { device, lost, release } = await acquireDevice('low-power');
	let field: GPUBuffer | undefined;
	const dispose = () => {
		field?.destroy();
		release();
	};
	try {
		signal.throwIfAborted();
		if (!device) throw new Error('No hardware WebGPU device');
		const pipeline = await validateGpu(device, () => device.createComputePipelineAsync({
			layout: 'auto',
			compute: { module: device.createShaderModule({ code: wgsl }), entryPoint: 'shade', constants: SHADING }
		}));
		signal.throwIfAborted();
		lost.throwIfAborted();
		field = device.createBuffer({
			size: FIELD_DATA.byteLength,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
		});
		device.queue.writeBuffer(field, 0, FIELD_DATA);
		const program = { device, pipeline, field };
		if (!(await matchesCpu(program))) throw new Error('WebGPU glyphs differ from the CPU field');
		signal.throwIfAborted();
		lost.throwIfAborted();

		const failure = new AbortController();
		return {
			lost: AbortSignal.any([lost, failure.signal]),
			createRaster: (grid, present) => createRaster(program, grid, present, () => failure.abort()),
			dispose
		};
	} catch (error) {
		dispose();
		if (import.meta.env.DEV && device && !signal.aborted) console.warn('WebGPU field initialization failed', error);
		return null;
	}
}

function createRaster(
	program: Program,
	grid: Grid,
	present: (layers: string[]) => void,
	fail: () => void
): AsciiRaster {
	const readback = createReadback(program, grid, TOLERANCE);
	let spareOverlay = new Float32Array(readback.count);
	let readingOverlay = new Float32Array(readback.count);
	let waiting: SoupFrame | null = null;
	let reading = false;
	let disposed = false;

	const pump = async () => {
		reading = true;
		try {
			while (waiting) {
				const frame = waiting;
				waiting = null;
				[readingOverlay, spareOverlay] = [spareOverlay, readingOverlay];
				const layers = await readback.read(frame);
				if (disposed) return;
				present(layers);
			}
		} catch {
			if (!disposed) fail();
		} finally {
			reading = false;
		}
	};

	return {
		draw: ({ time, overlay, overlayScale }) => {
			spareOverlay.set(overlay);
			waiting = { time, overlay: spareOverlay, overlayScale };
			if (!reading) void pump();
		},
		dispose: () => {
			disposed = true;
			waiting = null;
			readback.dispose();
		}
	};
}
