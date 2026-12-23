import { createNativeSurface, type GpuContext } from './native-surface.js';
import wgsl from './hero.wgsl?raw';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'RENDER_ATTACHMENT' | 'TEXTURE_BINDING' | 'COPY_DST', GPUTextureUsageFlags>;

export interface HeroStage {
	lost: AbortSignal;
	draw: (params: Float32Array<ArrayBuffer>) => void;
	dispose: () => void;
}

function gpuStage(
	{ device, canvas, context, format, cleanup }: GpuContext,
	image: HTMLImageElement,
	uniformBytes: number
): Pick<HeroStage, 'draw'> {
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
	cleanup(() => buffer.destroy());
	const sampleUsage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING;
	const galaxy = device.createTexture({
		size: [image.naturalWidth, image.naturalHeight], format: 'rgba8unorm',
		mipLevelCount: 1 + Math.floor(Math.log2(Math.max(image.naturalWidth, image.naturalHeight))),
		usage: sampleUsage | GPUTextureUsage.COPY_DST
	});
	cleanup(() => galaxy.destroy());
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
	cleanup(() => target?.destroy());
	return {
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

export async function createHero(
	image: HTMLImageElement, params: Float32Array<ArrayBuffer>, glOnly: boolean, signal: AbortSignal,
	nextCanvas: () => Promise<HTMLCanvasElement>
): Promise<HeroStage> {
	const options = { powerPreference: 'high-performance', alpha: false, createCanvas: nextCanvas, forceWebGL: glOnly } as const;
	return createNativeSurface(options, ctx => {
		const stage = gpuStage(ctx, image, params.byteLength);
		stage.draw(params);
		return stage;
	}, async ctx => {
		const { glHero } = await import('./hero-webgl2.js');
		signal.throwIfAborted();
		return glHero(ctx, image, params);
	}, signal);
}
