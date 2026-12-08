import { acquireDevice, type PowerPreference } from '#lib/gpu-device.js';
import vertex from './hero.vert.glsl?raw';

export type NativeContext = (
	| { backend: 'webgpu'; device: GPUDevice; context: GPUCanvasContext; format: GPUTextureFormat }
	| { backend: 'webgl2'; gl: WebGL2RenderingContext }
) & { canvas: HTMLCanvasElement; cleanup: (dispose: () => void) => void };

type Options = {
	powerPreference: PowerPreference;
	alpha: boolean;
	forceWebGL?: boolean;
	createCanvas?: () => HTMLCanvasElement;
};

function deviceLoss(device: GPUDevice) {
	const loss = new AbortController();
	void device.lost.then(() => loss.abort());
	return loss.signal;
}

export async function createNativeSurface<T extends object>(
	options: Options,
	initialize: (ctx: NativeContext) => T,
	signal?: AbortSignal
) {
	const createCanvas = options.createCanvas ?? (() => document.createElement('canvas'));
	const resources: Array<() => void> = [];
	const cleanup = (free: () => void) => { resources.push(free); };
	const dispose = () => {
		for (const free of resources.splice(0).reverse()) free();
	};

	signal?.throwIfAborted();
	if (!options.forceWebGL) {
		const lease = await acquireDevice(options.powerPreference);
		cleanup(lease.release);
		try {
			signal?.throwIfAborted();
			const device = lease.device;
			if (device) {
				const canvas = createCanvas();
				const context = canvas.getContext('webgpu');
				if (!(context instanceof GPUCanvasContext)) throw new Error('WebGPU canvas unavailable');
				const format = navigator.gpu.getPreferredCanvasFormat();
				const lost = deviceLoss(device);
				device.pushErrorScope('validation');
				let stage: T;
				try {
					cleanup(() => context.unconfigure());
					context.configure({ device, format, alphaMode: options.alpha ? 'premultiplied' : 'opaque' });
					stage = initialize({ backend: 'webgpu', canvas, context, device, format, cleanup });
				} finally {
					const error = await device.popErrorScope();
					if (error) throw new Error(error.message);
				}
				signal?.throwIfAborted();
				lost.throwIfAborted();
				return { ...stage, canvas, backend: 'webgpu' as const, lost, dispose };
			}
		} catch (error) {
			if (import.meta.env.DEV && !signal?.aborted) console.warn('WebGPU surface initialization failed', error);
		}
		dispose();
	}

	signal?.throwIfAborted();
	try {
		const canvas = createCanvas();
		const gl = canvas.getContext('webgl2', {
			alpha: options.alpha, antialias: false, depth: false, powerPreference: options.powerPreference
		});
		if (!gl) throw new Error('WebGL2 canvas unavailable');
		const loss = new AbortController();
		const onLost = () => loss.abort();
		canvas.addEventListener('webglcontextlost', onLost);
		cleanup(() => {
			canvas.removeEventListener('webglcontextlost', onLost);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		});
		const stage = initialize({ backend: 'webgl2', canvas, gl, cleanup });
		if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL2 initialization failed');
		return { ...stage, canvas, backend: 'webgl2' as const, lost: loss.signal, dispose };
	} catch (error) {
		dispose();
		throw error;
	}
}

export function createProgram(
	{ gl, cleanup }: Extract<NativeContext, { backend: 'webgl2' }>,
	fragment: string
): WebGLProgram {
	const program = gl.createProgram();
	if (!program) throw new Error('WebGL2 program unavailable');
	cleanup(() => gl.deleteProgram(program));
	for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
		const shader = gl.createShader(type);
		if (!shader) throw new Error('WebGL2 shader unavailable');
		cleanup(() => gl.deleteShader(shader));
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader compilation failed');
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Program link failed');
	return program;
}
