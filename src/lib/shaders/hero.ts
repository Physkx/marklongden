import { acquireDevice } from '#lib/gpu-device.js';
import fragment from './hero.frag.glsl?raw';
import vertex from './hero.vert.glsl?raw';
import wgsl from './hero.wgsl?raw';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'RENDER_ATTACHMENT' | 'TEXTURE_BINDING' | 'COPY_DST', GPUTextureUsageFlags>;

export interface HeroStage {
	canvas: HTMLCanvasElement;
	lost: AbortSignal;
	draw: (params: Float32Array<ArrayBuffer>) => void;
	dispose: () => void;
}

function fullScreenCanvas(params: Float32Array) {
	const canvas = document.createElement('canvas');
	canvas.width = params[0];
	canvas.height = params[1];
	Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
	return canvas;
}

function deviceLoss(device: GPUDevice) {
	const loss = new AbortController();
	void device.lost.then(() => loss.abort());
	return loss.signal;
}

function gpuStage(
	device: GPUDevice,
	canvas: HTMLCanvasElement,
	image: HTMLImageElement,
	uniformBytes: number,
	onDispose: Array<() => void>
): HeroStage {
	const context = canvas.getContext('webgpu');
	if (!(context instanceof GPUCanvasContext)) throw new Error('WebGPU canvas unavailable');
	const format = navigator.gpu.getPreferredCanvasFormat();
	onDispose.push(() => context.unconfigure());
	context.configure({ device, format, alphaMode: 'opaque' });

	const module = device.createShaderModule({ code: wgsl });
	const pipeline = (entryPoint: string, format: GPUTextureFormat) => device.createRenderPipeline({
		layout: 'auto',
		vertex: { module, entryPoint: 'vertex' },
		fragment: { module, entryPoint, targets: [{ format }] }
	});
	const field = pipeline('field', 'rgba8unorm');
	const dither = pipeline('dither', format);
	const mip = pipeline('mip', 'rgba8unorm');
	const bind = (pipe: GPURenderPipeline, entries: GPUBindGroupEntry[]) =>
		device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
	const pass = (
		encoder: GPUCommandEncoder, view: GPUTextureView,
		pipe: GPURenderPipeline, group: GPUBindGroup
	) => {
		const render = encoder.beginRenderPass({
			colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }]
		});
		render.setPipeline(pipe);
		render.setBindGroup(0, group);
		render.draw(3);
		render.end();
	};

	const buffer = device.createBuffer({
		size: uniformBytes, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	});
	onDispose.push(() => buffer.destroy());
	const sampleUsage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING;
	const galaxy = device.createTexture({
		size: [image.naturalWidth, image.naturalHeight], format: 'rgba8unorm',
		mipLevelCount: 1 + Math.floor(Math.log2(Math.max(image.naturalWidth, image.naturalHeight))),
		usage: sampleUsage | GPUTextureUsage.COPY_DST
	});
	onDispose.push(() => galaxy.destroy());
	device.queue.copyExternalImageToTexture({ source: image, flipY: true }, { texture: galaxy }, [galaxy.width, galaxy.height]);
	const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: 16 });
	const mipSampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
	const encoder = device.createCommandEncoder();
	let previous = galaxy.createView({ baseMipLevel: 0, mipLevelCount: 1 });
	for (let level = 1; level < galaxy.mipLevelCount; level++) {
		const next = galaxy.createView({ baseMipLevel: level, mipLevelCount: 1 });
		pass(encoder, next, mip, bind(mip, [{ binding: 1, resource: previous }, { binding: 2, resource: mipSampler }]));
		previous = next;
	}
	device.queue.submit([encoder.finish()]);

	const uniforms = { binding: 0, resource: { buffer } };
	const fieldGroup = bind(field, [uniforms, { binding: 1, resource: galaxy.createView() }, { binding: 2, resource: sampler }]);
	let target: GPUTexture | undefined;
	let view: GPUTextureView;
	let ditherGroup: GPUBindGroup;
	onDispose.push(() => target?.destroy());
	return {
		canvas, lost: deviceLoss(device),
		dispose: () => onDispose.splice(0).reverse().forEach(dispose => dispose()),
		draw(params) {
			if (!target || target.width !== params[0] || target.height !== params[1]) {
				if (Math.max(params[0], params[1]) > device.limits.maxTextureDimension2D) {
					throw new Error('Hero exceeds WebGPU texture dimensions');
				}
				canvas.width = params[0];
				canvas.height = params[1];
				target?.destroy();
				target = device.createTexture({ size: [canvas.width, canvas.height], format: 'rgba8unorm', usage: sampleUsage });
				view = target.createView();
				ditherGroup = bind(dither, [uniforms, { binding: 1, resource: view }]);
			}
			device.queue.writeBuffer(buffer, 0, params);
			const encoder = device.createCommandEncoder();
			pass(encoder, view, field, fieldGroup);
			pass(encoder, context.getCurrentTexture().createView(), dither, ditherGroup);
			device.queue.submit([encoder.finish()]);
		}
	};
}

function glStage(canvas: HTMLCanvasElement, image: HTMLImageElement, params: Float32Array<ArrayBuffer>): HeroStage {
	const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
	if (!gl) throw new Error('WebGL2 canvas unavailable');
	const lost = new AbortController();
	const onLost = () => lost.abort();
	canvas.addEventListener('webglcontextlost', onLost);
	const resources: Array<() => void> = [];
	const dispose = () => {
		canvas.removeEventListener('webglcontextlost', onLost);
		resources.splice(0).reverse().forEach(free => free());
		gl.getExtension('WEBGL_lose_context')?.loseContext();
	};
	const compile = (type: number, source: string) => {
		const shader = gl.createShader(type);
		if (!shader) throw new Error('WebGL shader unavailable');
		resources.push(() => gl.deleteShader(shader));
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		return shader;
	};
	try {
		const vert = compile(gl.VERTEX_SHADER, vertex);
		const program = (source: string) => {
			const frag = compile(gl.FRAGMENT_SHADER, source);
			const prog = gl.createProgram();
			if (!prog) throw new Error('WebGL program unavailable');
			resources.push(() => gl.deleteProgram(prog));
			gl.attachShader(prog, vert);
			gl.attachShader(prog, frag);
			gl.linkProgram(prog);
			if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
				throw new Error([gl.getProgramInfoLog(prog), gl.getShaderInfoLog(vert), gl.getShaderInfoLog(frag)].join(' '));
			}
			gl.uniformBlockBinding(prog, gl.getUniformBlockIndex(prog, 'Params'), 0);
			return prog;
		};
		const field = program(fragment.replace('#version 300 es', '#version 300 es\n#define FIELD'));
		const dither = program(fragment);
		const buffer = gl.createBuffer();
		const framebuffer = gl.createFramebuffer();
		resources.push(() => gl.deleteBuffer(buffer), () => gl.deleteFramebuffer(framebuffer));
		if (!buffer || !framebuffer) throw new Error('WebGL buffers unavailable');
		gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
		gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
		const texture = (min: number, mag: number) => {
			const tex = gl.createTexture();
			if (!tex) throw new Error('WebGL texture unavailable');
			resources.push(() => gl.deleteTexture(tex));
			gl.bindTexture(gl.TEXTURE_2D, tex);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			return tex;
		};
		const galaxy = texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
		const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
		if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
		gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
		gl.generateMipmap(gl.TEXTURE_2D);
		const target = texture(gl.NEAREST, gl.NEAREST);
		let width = 0;
		let height = 0;
		const draw = (values: Float32Array<ArrayBuffer>) => {
			gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
			if (width !== values[0] || height !== values[1]) {
				width = canvas.width = values[0];
				height = canvas.height = values[1];
				gl.viewport(0, 0, width, height);
				gl.bindTexture(gl.TEXTURE_2D, target);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
				if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('WebGL field target incomplete');
			}
			gl.bufferSubData(gl.UNIFORM_BUFFER, 0, values);
			gl.useProgram(field);
			gl.bindTexture(gl.TEXTURE_2D, galaxy);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.useProgram(dither);
			gl.bindTexture(gl.TEXTURE_2D, target);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};
		draw(params);
		if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL first draw failed');
		return { canvas, lost: lost.signal, draw, dispose };
	} catch (error) {
		dispose();
		throw error;
	}
}

export async function createHero(
	image: HTMLImageElement, params: Float32Array<ArrayBuffer>, glOnly: boolean, signal: AbortSignal
): Promise<HeroStage> {
	if (!glOnly) {
		const lease = await acquireDevice('high-performance');
		const device = lease.device;
		const cleanup = [lease.release];
		try {
			signal.throwIfAborted();
			if (device) {
				device.pushErrorScope('validation');
				let validation: GPUError | null;
				let stage: HeroStage;
				try {
					stage = gpuStage(device, fullScreenCanvas(params), image, params.byteLength, cleanup);
					stage.draw(params);
				} finally {
					validation = await device.popErrorScope();
				}
				if (validation) throw new Error(validation.message);
				await device.queue.onSubmittedWorkDone();
				signal.throwIfAborted();
				stage.lost.throwIfAborted();
				return stage;
			}
		} catch (error) {
			if (import.meta.env.DEV && !signal.aborted) console.warn('Hero WebGPU initialization failed', error);
		}
		cleanup.splice(0).reverse().forEach(dispose => dispose());
	}
	signal.throwIfAborted();
	return glStage(fullScreenCanvas(params), image, params);
}
