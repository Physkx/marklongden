import { validateGpu } from '#lib/gpu-device.js';
import common from './plate-hover.wgsl?raw';
import drapery from './drapery.wgsl?raw';
import maelstrom from './maelstrom.wgsl?raw';
import vertex from './fullscreen.wgsl?raw';
import type { GpuContext } from './native-surface.js';
import type { PlateEffect, PlateRenderer } from './plate-hover.js';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'TEXTURE_BINDING' | 'COPY_DST' | 'RENDER_ATTACHMENT', GPUTextureUsageFlags>;

const effects: Record<PlateEffect, string> = { drapery, maelstrom };

export function gpuPlates(ctx: GpuContext, params: Float32Array<ArrayBuffer>): PlateRenderer {
	const { device, context, format, cleanup } = ctx;
	const pipelines = new Map<PlateEffect, Promise<GPURenderPipeline>>();
	const buffer = device.createBuffer({ size: params.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
	cleanup(() => buffer.destroy());
	const nearest = device.createSampler();
	let texture: GPUTexture | undefined;
	let pipeline: GPURenderPipeline;
	let group: GPUBindGroup;
	cleanup(() => texture?.destroy());

	function compile(effect: PlateEffect) {
		const existing = pipelines.get(effect);
		if (existing) return existing;
		const module = device.createShaderModule({ code: [vertex, common, effects[effect]].join('\n') });
		const compiled = device.createRenderPipelineAsync({
			layout: 'auto',
			vertex: { module, entryPoint: 'vertex' },
			fragment: { module, entryPoint: 'fragment', targets: [{ format }] }
		});
		pipelines.set(effect, compiled);
		return compiled;
	}

	function upload(image: HTMLImageElement) {
		texture?.destroy();
		texture = device.createTexture({
			size: [image.naturalWidth, image.naturalHeight], format: 'rgba8unorm',
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
		});
		device.queue.copyExternalImageToTexture(
			{ source: image }, { texture, premultipliedAlpha: true }, [texture.width, texture.height]
		);
		return texture.createView();
	}

	return {
		async load(effect, image) {
			const [view, compiled] = await validateGpu(device, () => Promise.all([upload(image), compile(effect)]));
			pipeline = compiled;
			group = device.createBindGroup({
				layout: pipeline.getBindGroupLayout(0),
				entries: [
					{ binding: 0, resource: { buffer } },
					{ binding: 1, resource: view },
					{ binding: 2, resource: nearest }
				]
			});
		},
		draw() {
			device.queue.writeBuffer(buffer, 0, params);
			const encoder = device.createCommandEncoder();
			const pass = encoder.beginRenderPass({
				colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }]
			});
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, group);
			pass.draw(3);
			pass.end();
			device.queue.submit([encoder.finish()]);
		}
	};
}
