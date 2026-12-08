import { createNativeSurface, createProgram, type NativeContext } from './native-surface.js';
import glsl from './film.frag.glsl?raw';
import vertex from './fullscreen.wgsl?raw';
import wgsl from './film.wgsl?raw';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'TEXTURE_BINDING' | 'COPY_DST' | 'RENDER_ATTACHMENT', GPUTextureUsageFlags>;

type FilmSource = {
	video: HTMLVideoElement;
	seam: HTMLCanvasElement | undefined;
	params: Float32Array<ArrayBuffer>;
};

function gpuFilm(ctx: Extract<NativeContext, { backend: 'webgpu' }>, source: FilmSource) {
	const { device, context, format, cleanup } = ctx;
	const { video, params } = source;
	const module = device.createShaderModule({ code: vertex + '\n' + wgsl });
	const pipeline = device.createRenderPipeline({
		layout: 'auto',
		vertex: { module, entryPoint: 'vertex' },
		fragment: { module, entryPoint: 'fragment', targets: [{ format }] }
	});
	const buffer = device.createBuffer({ size: params.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
	cleanup(() => buffer.destroy());
	const texture = (width: number, height: number) => {
		const target = device.createTexture({
			size: [width, height], format: 'rgba8unorm',
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
		});
		cleanup(() => target.destroy());
		return target;
	};
	const film = texture(video.videoWidth, video.videoHeight);
	const seam = source.seam ? texture(params[0], params[1]) : film;
	const group = device.createBindGroup({
		layout: pipeline.getBindGroupLayout(0),
		entries: [
			{ binding: 0, resource: { buffer } },
			{ binding: 1, resource: film.createView() },
			{ binding: 2, resource: seam.createView() },
			{ binding: 3, resource: device.createSampler({ minFilter: 'linear', magFilter: 'linear' }) }
		]
	});
	const upload = (texture: GPUTexture, image: HTMLCanvasElement | HTMLVideoElement) =>
		device.queue.copyExternalImageToTexture({ source: image }, { texture }, [texture.width, texture.height]);
	return {
		hold: (image: HTMLCanvasElement) => upload(seam, image),
		draw(frame: boolean) {
			if (frame) upload(film, video);
			device.queue.writeBuffer(buffer, 0, params);
			const encoder = device.createCommandEncoder();
			const pass = encoder.beginRenderPass({
				colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }]
			});
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, group);
			pass.draw(3);
			pass.end();
			device.queue.submit([encoder.finish()]);
		}
	};
}

function glFilm(ctx: Extract<NativeContext, { backend: 'webgl2' }>, source: FilmSource) {
	const { gl, cleanup } = ctx;
	const { video, params } = source;
	const program = createProgram(ctx, glsl);
	gl.useProgram(program);
	const buffer = gl.createBuffer();
	if (!buffer) throw new Error('Film uniform buffer unavailable');
	cleanup(() => gl.deleteBuffer(buffer));
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
	gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
	gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, 'Params'), 0);
	const texture = (unit: number, width: number, height: number) => {
		const target = gl.createTexture();
		if (!target) throw new Error('Film texture unavailable');
		cleanup(() => gl.deleteTexture(target));
		gl.activeTexture(unit);
		gl.bindTexture(gl.TEXTURE_2D, target);
		gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};
	texture(gl.TEXTURE0, video.videoWidth, video.videoHeight);
	if (source.seam) texture(gl.TEXTURE1, params[0], params[1]);
	gl.uniform1i(gl.getUniformLocation(program, 'seam'), source.seam ? 1 : 0);
	gl.viewport(0, 0, params[0], params[1]);
	const upload = (unit: number, image: HTMLCanvasElement | HTMLVideoElement) => {
		gl.activeTexture(unit);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, image);
	};
	return {
		hold: (image: HTMLCanvasElement) => upload(gl.TEXTURE1, image),
		draw(frame: boolean) {
			if (frame) upload(gl.TEXTURE0, video);
			gl.bufferSubData(gl.UNIFORM_BUFFER, 0, params);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}
	};
}

export function createFilm(
	source: FilmSource, seamHeld: boolean, forceWebGL: boolean, signal: AbortSignal,
	createCanvas?: () => HTMLCanvasElement
) {
	return createNativeSurface({ powerPreference: 'low-power', alpha: false, forceWebGL, createCanvas }, (ctx) => {
		ctx.canvas.width = source.params[0];
		ctx.canvas.height = source.params[1];
		Object.assign(ctx.canvas.style, {
			position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated'
		});
		const stage = ctx.backend === 'webgpu' ? gpuFilm(ctx, source) : glFilm(ctx, source);
		if (seamHeld && source.seam) stage.hold(source.seam);
		stage.draw(true);
		return stage;
	}, signal);
}
