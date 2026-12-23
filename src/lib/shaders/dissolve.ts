import type { FlowBacking } from './flow-types.js';
import vertex from './fullscreen.wgsl?raw';
import wgsl from './dissolve.wgsl?raw';
import { createGpuSurface, type GpuContext } from './native-surface.js';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'RENDER_ATTACHMENT' | 'TEXTURE_BINDING' | 'COPY_DST', GPUTextureUsageFlags>;

const RANKS = 64;

function initialize({ canvas, device, context, format, cleanup }: GpuContext) {
	const module = device.createShaderModule({ code: vertex + '\n' + wgsl });
	const pipeline = (entryPoint: string) => device.createRenderPipeline({
		layout: 'auto',
		vertex: { module, entryPoint: 'vertex' },
		fragment: { module, entryPoint, targets: [{ format }] }
	});
	const flat = pipeline('paper');
	const dark = pipeline('flow');
	const weave = new Float32Array(8);
	const buffer = device.createBuffer({ size: weave.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
	cleanup(() => buffer.destroy());
	const uniform = { binding: 0, resource: { buffer } };
	const paper = device.createBindGroup({ layout: flat.getBindGroupLayout(0), entries: [uniform] });
	const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
	const layer = (width: number, height: number) => {
		const texture = device.createTexture({
			size: [width, height], format,
			usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
		});
		const view = texture.createView();
		const group = device.createBindGroup({
			layout: dark.getBindGroupLayout(0),
			entries: [uniform, { binding: 1, resource: view }, { binding: 2, resource: sampler }]
		});
		return { texture, view, group };
	};
	let source: ReturnType<typeof layer> | undefined;
	cleanup(() => source?.texture.destroy());

	function refresh(encoder: GPUCommandEncoder, { canvas, redraw }: FlowBacking) {
		const { width, height } = canvas;
		if (source?.texture.width !== width || source.texture.height !== height) {
			source?.texture.destroy();
			source = layer(width, height);
		}
		if (redraw) redraw({ device, encoder, view: source.view });
		else device.queue.copyExternalImageToTexture({ source: canvas }, { texture: source.texture }, [width, height]);
		return source.group;
	}

	return {
		paint([r, g, b]: number[], coverage: number, backing: FlowBacking | null) {
			weave.set([r / 255, g / 255, b / 255, Math.ceil(coverage * RANKS), canvas.width, canvas.height]);
			device.queue.writeBuffer(buffer, 0, weave);
			const encoder = device.createCommandEncoder();
			const group = backing ? refresh(encoder, backing) : paper;
			const pass = encoder.beginRenderPass({
				colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }]
			});
			pass.setPipeline(backing ? dark : flat);
			pass.setBindGroup(0, group);
			pass.draw(3);
			pass.end();
			device.queue.submit([encoder.finish()]);
		}
	};
}

export function createDissolveSurface(signal: AbortSignal) {
	return createGpuSurface({ powerPreference: 'high-performance', alpha: true }, initialize, signal);
}
