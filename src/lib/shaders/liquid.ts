import vertex from './fullscreen.wgsl?raw';
import fragment from './liquid.frag.glsl?raw';
import wgsl from './liquid.wgsl?raw';
import { NOISE_SIZE, tileableNoise, type LiquidDrive } from './liquid-solver.js';
import { createNativeSurface, createProgram, type NativeContext } from './native-surface.js';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'RENDER_ATTACHMENT' | 'TEXTURE_BINDING' | 'COPY_DST', GPUTextureUsageFlags>;

export type LiquidLook = { themeMix: number; intensity: number; clock: number };

function gpuPasses(
	{ device, format, context, cleanup }: Extract<NativeContext, { backend: 'webgpu' }>,
	params: Float32Array<ArrayBuffer>
) {
	const module = device.createShaderModule({ code: vertex + '\n' + wgsl });
	const pipeline = (entryPoint: string, format: GPUTextureFormat) => device.createRenderPipeline({
		layout: 'auto',
		vertex: { module, entryPoint: 'vertex' },
		fragment: { module, entryPoint, targets: [{ format }] }
	});
	const simulate = pipeline('stepField', 'r16float');
	const display = pipeline('display', format);
	const buffer = device.createBuffer({ size: params.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
	cleanup(() => buffer.destroy());
	const linear = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
	const repeating = device.createSampler({
		minFilter: 'linear', magFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat'
	});
	const noise = device.createTexture({
		size: [NOISE_SIZE, NOISE_SIZE], format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
	});
	cleanup(() => noise.destroy());
	device.queue.writeTexture({ texture: noise }, tileableNoise(), { bytesPerRow: NOISE_SIZE * 4 }, [NOISE_SIZE, NOISE_SIZE]);
	const noiseView = noise.createView();
	const target = (columns: number, rows: number) => {
		const texture = device.createTexture({
			size: [columns, rows], format: 'r16float', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
		});
		const view = texture.createView();
		const shared = [
			{ binding: 0, resource: { buffer } }, { binding: 1, resource: view }, { binding: 2, resource: linear }
		];
		return {
			texture, view,
			simulate: device.createBindGroup({ layout: simulate.getBindGroupLayout(0), entries: [
				...shared, { binding: 3, resource: noiseView }, { binding: 4, resource: repeating }
			] }),
			display: device.createBindGroup({ layout: display.getBindGroupLayout(0), entries: shared })
		};
	};
	let targets: ReturnType<typeof target>[] = [];
	let read = 0;
	cleanup(() => targets.forEach(({ texture }) => texture.destroy()));
	const render = (view: GPUTextureView, pipeline?: GPURenderPipeline, group?: GPUBindGroup) => {
		const encoder = device.createCommandEncoder();
		const pass = encoder.beginRenderPass({ colorAttachments: [
			{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }
		] });
		if (pipeline && group) {
			device.queue.writeBuffer(buffer, 0, params);
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, group);
			pass.draw(3);
		}
		pass.end();
		device.queue.submit([encoder.finish()]);
	};
	return {
		limit: device.limits.maxTextureDimension2D,
		resize(columns: number, rows: number) {
			targets.forEach(({ texture }) => texture.destroy());
			targets = [target(columns, rows), target(columns, rows)];
		},
		step() {
			render(targets[1 - read].view, simulate, targets[read].simulate);
			read = 1 - read;
		},
		draw: () => render(context.getCurrentTexture().createView(), display, targets[read].display),
		clear: () => render(context.getCurrentTexture().createView())
	};
}

function glPasses(ctx: Extract<NativeContext, { backend: 'webgl2' }>, params: Float32Array<ArrayBuffer>) {
	const { gl, cleanup } = ctx;
	const simulate = createProgram(ctx, fragment.replace('#version 300 es', '#version 300 es\n#define SIMULATE'));
	const display = createProgram(ctx, fragment);
	const buffer = gl.createBuffer();
	if (!buffer) throw new Error('Liquid uniform buffer unavailable');
	cleanup(() => gl.deleteBuffer(buffer));
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
	gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
	for (const program of [simulate, display]) {
		gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, 'Params'), 0);
		gl.useProgram(program);
		gl.uniform1i(gl.getUniformLocation(program, 'field'), 0);
	}
	gl.useProgram(simulate);
	gl.uniform1i(gl.getUniformLocation(simulate, 'noiseMap'), 1);
	const texture = (wrap: number) => {
		const tex = gl.createTexture();
		if (!tex) throw new Error('Liquid texture unavailable');
		cleanup(() => gl.deleteTexture(tex));
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		return tex;
	};
	gl.activeTexture(gl.TEXTURE1);
	texture(gl.REPEAT);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, tileableNoise());
	gl.activeTexture(gl.TEXTURE0);
	const targets = Array.from({ length: 2 }, () => {
		const framebuffer = gl.createFramebuffer();
		if (!framebuffer) throw new Error('Liquid framebuffer unavailable');
		cleanup(() => gl.deleteFramebuffer(framebuffer));
		return { framebuffer, texture: texture(gl.CLAMP_TO_EDGE) };
	});
	const scalarFloat = gl.getExtension('EXT_color_buffer_float');
	const halfFloat = scalarFloat || gl.getExtension('EXT_color_buffer_half_float');
	const internalFormat = scalarFloat ? gl.R16F : halfFloat ? gl.RGBA16F : gl.R8;
	const channels = internalFormat === gl.RGBA16F ? gl.RGBA : gl.RED;
	let read = 0;
	let columns = 1;
	let rows = 1;
	const render = (program: WebGLProgram) => {
		gl.bindTexture(gl.TEXTURE_2D, targets[read].texture);
		gl.useProgram(program);
		gl.bufferSubData(gl.UNIFORM_BUFFER, 0, params);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};
	gl.disable(gl.DITHER);
	return {
		limit: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
		resize(width: number, height: number) {
			columns = width;
			rows = height;
			for (const target of targets) {
				gl.bindTexture(gl.TEXTURE_2D, target.texture);
				gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0,
					channels, halfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
				gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
				if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
					throw new Error('Liquid height target unavailable');
				}
			}
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		},
		step() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1 - read].framebuffer);
			gl.viewport(0, 0, columns, rows);
			render(simulate);
			read = 1 - read;
		},
		draw() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
			render(display);
		},
		clear() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.clear(gl.COLOR_BUFFER_BIT);
		}
	};
}

export function createLiquidStage(
	forceWebGL: boolean, view: { width: number; height: number }, signal: AbortSignal,
	createCanvas?: () => HTMLCanvasElement
) {
	return createNativeSurface({ powerPreference: 'high-performance', alpha: true, forceWebGL, createCanvas }, ctx => {
		const { canvas } = ctx;
		const params = new Float32Array(20);
		const passes = ctx.backend === 'webgpu' ? gpuPasses(ctx, params) : glPasses(ctx, params);
		Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
		let columns = 0;
		let rows = 0;
		const stage = {
			resize(width: number, height: number) {
				const ratio = Math.min(window.devicePixelRatio || 1, 2, passes.limit / Math.max(width, height));
				const fit = Math.min(ratio, Math.sqrt(3_200_000 / (width * height)));
				const nextColumns = Math.max(1, Math.round(width * fit));
				const nextRows = Math.max(1, Math.round(height * fit));
				const pixelsX = Math.max(1, Math.floor(width * ratio));
				const pixelsY = Math.max(1, Math.floor(height * ratio));
				if (canvas.width !== pixelsX) canvas.width = pixelsX;
				if (canvas.height !== pixelsY) canvas.height = pixelsY;
				params.set([width, height, 1 / nextColumns, 1 / nextRows]);
				params.set([pixelsX, pixelsY], 16);
				if (nextColumns !== columns || nextRows !== rows) {
					passes.resize(nextColumns, nextRows);
					columns = nextColumns;
					rows = nextRows;
				}
			},
			step(drive: LiquidDrive) {
				params.set([drive.fromX, drive.fromY, drive.toX, drive.toY, drive.time, drive.brush, drive.shiftY, drive.scroll], 4);
				passes.step();
			},
			draw(look: LiquidLook) {
				params.set([look.themeMix, look.intensity, look.clock], 12);
				passes.draw();
			},
			clear: passes.clear
		};
		stage.resize(view.width, view.height);
		return stage;
	}, signal);
}
