import { createNativeSurface, type GpuContext } from './native-surface.js';
import vertex from './fullscreen.wgsl?raw';
import wgsl from './film.wgsl?raw';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'TEXTURE_BINDING' | 'COPY_DST' | 'RENDER_ATTACHMENT', GPUTextureUsageFlags>;

export type FilmSource = {
	video: HTMLVideoElement;
	seam: HTMLCanvasElement | undefined;
	params: Float32Array<ArrayBuffer>;
};

function gpuFilm(ctx: GpuContext, source: FilmSource) {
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

export function createFilm(
	source: FilmSource, seamHeld: boolean, forceWebGL: boolean, signal: AbortSignal,
	createCanvas?: () => HTMLCanvasElement
) {
	const options = { powerPreference: 'low-power', alpha: false, forceWebGL, createCanvas } as const;
	const size = (canvas: HTMLCanvasElement) => {
		canvas.width = source.params[0];
		canvas.height = source.params[1];
		Object.assign(canvas.style, {
			position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated'
		});
	};
	const prime = (stage: ReturnType<typeof gpuFilm>) => {
		if (seamHeld && source.seam) stage.hold(source.seam);
		stage.draw(true);
		return stage;
	};
	return createNativeSurface(options, ctx => {
		size(ctx.canvas);
		return prime(gpuFilm(ctx, source));
	}, async ctx => {
		const { glFilm } = await import('./film-webgl2.js');
		signal.throwIfAborted();
		size(ctx.canvas);
		return prime(glFilm(ctx, source));
	}, signal);
}
