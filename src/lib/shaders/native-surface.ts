import { acquireDevice, validateGpu, type PowerPreference } from '#lib/gpu-device.js';

export type NativeContext = (
	| { backend: 'webgpu'; device: GPUDevice; context: GPUCanvasContext; format: GPUTextureFormat }
	| { backend: 'webgl2'; gl: WebGL2RenderingContext }
) & { canvas: HTMLCanvasElement; cleanup: (dispose: () => void) => void };

export type GpuContext = Extract<NativeContext, { backend: 'webgpu' }>;
export type GlContext = Extract<NativeContext, { backend: 'webgl2' }>;

type SurfaceOptions = {
	powerPreference: PowerPreference;
	alpha: boolean;
	createCanvas?: () => HTMLCanvasElement | Promise<HTMLCanvasElement>;
};

function resourceStack() {
	const resources: Array<() => void> = [];
	return {
		cleanup: (free: () => void) => { resources.push(free); },
		dispose: () => {
			for (const free of resources.splice(0).reverse()) free();
		}
	};
}

export async function createGpuSurface<T extends object>(
	{ powerPreference, alpha, createCanvas }: SurfaceOptions,
	initialize: (ctx: GpuContext) => T | Promise<T>,
	signal?: AbortSignal
) {
	signal?.throwIfAborted();
	const { cleanup, dispose } = resourceStack();
	const { device, lost, release } = await acquireDevice(powerPreference);
	cleanup(release);
	try {
		signal?.throwIfAborted();
		if (!device) throw new Error('No hardware WebGPU device');
		const canvas = createCanvas ? await createCanvas() : document.createElement('canvas');
		signal?.throwIfAborted();
		lost.throwIfAborted();
		const context = canvas.getContext('webgpu');
		if (!(context instanceof GPUCanvasContext)) throw new Error('WebGPU canvas unavailable');
		const format = navigator.gpu.getPreferredCanvasFormat();
		const stage = await validateGpu(device, () => {
			cleanup(() => context.unconfigure());
			context.configure({ device, format, alphaMode: alpha ? 'premultiplied' : 'opaque' });
			return initialize({ backend: 'webgpu', canvas, context, device, format, cleanup });
		});
		await device.queue.onSubmittedWorkDone();
		signal?.throwIfAborted();
		lost.throwIfAborted();
		canvas.dataset.backend = 'webgpu';
		return { ...stage, canvas, backend: 'webgpu' as const, lost, dispose };
	} catch (error) {
		dispose();
		throw error;
	}
}

export async function createNativeSurface<T extends object>(
	options: SurfaceOptions & { forceWebGL?: boolean },
	initialize: (ctx: GpuContext) => T,
	initializeGl: (ctx: GlContext) => Promise<T>,
	signal?: AbortSignal
) {
	if (!options.forceWebGL) {
		try {
			return await createGpuSurface(options, initialize, signal);
		} catch (error) {
			if (import.meta.env.DEV && !signal?.aborted) console.warn('WebGPU surface initialization failed', error);
		}
	}
	signal?.throwIfAborted();
	return createGlSurface(options, initializeGl, signal);
}

export async function createGlSurface<T extends object>(
	{ powerPreference, alpha, createCanvas }: SurfaceOptions,
	initialize: (ctx: GlContext) => T | Promise<T>,
	signal?: AbortSignal
) {
	const { cleanup, dispose } = resourceStack();
	try {
		const canvas = createCanvas ? await createCanvas() : document.createElement('canvas');
		signal?.throwIfAborted();
		const gl = canvas.getContext('webgl2', {
			alpha, antialias: false, depth: false, powerPreference
		});
		if (!gl) throw new Error('WebGL2 canvas unavailable');
		const loss = new AbortController();
		const onLost = () => loss.abort();
		canvas.addEventListener('webglcontextlost', onLost);
		cleanup(() => {
			canvas.removeEventListener('webglcontextlost', onLost);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		});
		const stage = await initialize({ backend: 'webgl2', canvas, gl, cleanup });
		signal?.throwIfAborted();
		if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL2 initialization failed');
		canvas.dataset.backend = 'webgl2';
		return { ...stage, canvas, backend: 'webgl2' as const, lost: loss.signal, dispose };
	} catch (error) {
		dispose();
		throw error;
	}
}
