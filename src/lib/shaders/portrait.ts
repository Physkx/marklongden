import vertex from './fullscreen.wgsl?raw';
import { createGpuSurface, type GpuContext } from './native-surface.js';
import { GRAIN_ALPHA, type Area, type Copy, type Fill, type Offset, type PortraitRenderer } from './portrait-frame.js';
import wgsl from './portrait.wgsl?raw';

declare const GPUBufferUsage: Record<'VERTEX' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUShaderStage: Record<'VERTEX' | 'FRAGMENT', GPUShaderStageFlags>;
declare const GPUTextureUsage: Record<'TEXTURE_BINDING' | 'COPY_SRC' | 'COPY_DST' | 'RENDER_ATTACHMENT', GPUTextureUsageFlags>;

type Ink = readonly [number, number, number, number];
type Batch = { first: number; count: number };

const MAX_QUADS = 128;
const QUAD_FLOATS = 11;
const QUAD_BYTES = QUAD_FLOATS * Float32Array.BYTES_PER_ELEMENT;
const STILL: Offset = { x: 0, y: 0 };
const WHITE: Ink = [1, 1, 1, 1];

const blend = (srcFactor: GPUBlendFactor, dstFactor: GPUBlendFactor): GPUBlendState => ({
	color: { srcFactor, dstFactor }, alpha: { srcFactor: 'one', dstFactor }
});
const LIGHTER = blend('one', 'one');
const SOURCE_OVER = blend('one', 'one-minus-src-alpha');
const INVERT = blend('one-minus-dst', 'one-minus-src-alpha');

function premultiplied(hex: string, alpha: number): Ink {
	const channel = (at: number) => (parseInt(hex.slice(at, at + 2), 16) / 255) * alpha;
	return [channel(1), channel(3), channel(5), alpha];
}

function gpuPortrait({ device, context, canvas, format, cleanup }: GpuContext, initial: HTMLCanvasElement): PortraitRenderer {
	const module = device.createShaderModule({ code: vertex + '\n' + wgsl });
	const bindings = device.createBindGroupLayout({ entries: [
		{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, texture: {} },
		{ binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: {} }
	] });
	const layout = device.createPipelineLayout({ bindGroupLayouts: [bindings] });
	const quadPipeline = (entryPoint: string, blend?: GPUBlendState) => device.createRenderPipeline({
		layout,
		vertex: { module, entryPoint: 'quad', buffers: [{ arrayStride: QUAD_BYTES, stepMode: 'instance', attributes: [
			{ shaderLocation: 0, offset: 0, format: 'float32x4' },
			{ shaderLocation: 1, offset: 16, format: 'float32x2' },
			{ shaderLocation: 2, offset: 24, format: 'float32x4' },
			{ shaderLocation: 3, offset: 40, format: 'float32' }
		] }] },
		fragment: { module, entryPoint, targets: [{ format: 'rgba8unorm', blend }] },
		primitive: { topology: 'triangle-strip' }
	});
	const mirrorPipeline = (format: GPUTextureFormat, blend?: GPUBlendState) => device.createRenderPipeline({
		layout,
		vertex: { module, entryPoint: 'vertex' },
		fragment: { module, entryPoint: 'mirror', targets: [{ format, blend }] }
	});
	const lighter = quadPipeline('paint', LIGHTER);
	const over = quadPipeline('paint', SOURCE_OVER);
	const invert = quadPipeline('paint', INVERT);
	const replace = quadPipeline('grain');
	const keep = mirrorPipeline('rgba8unorm', SOURCE_OVER);
	const present = mirrorPipeline(format);

	const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
	const quads = new Float32Array(MAX_QUADS * QUAD_FLOATS);
	const buffer = device.createBuffer({ size: quads.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
	cleanup(() => buffer.destroy());

	const target = (width: number, height: number, format: GPUTextureFormat = 'rgba8unorm') => {
		const texture = device.createTexture({
			size: [width, height], format,
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
		});
		const view = texture.createView();
		const group = device.createBindGroup({ layout: bindings, entries: [
			{ binding: 0, resource: view }, { binding: 1, resource: sampler }
		] });
		return { texture, view, group };
	};
	const createTargets = (width: number, height: number) => ({
		width, height,
		source: target(width, height),
		output: target(width, height),
		previous: target(width, height),
		grain: target(width, height, 'r8unorm')
	});
	let targets = createTargets(initial.width, initial.height);
	const release = () => {
		for (const { texture } of [targets.source, targets.output, targets.previous, targets.grain]) texture.destroy();
	};
	cleanup(release);

	const mirror = (encoder: GPUCommandEncoder, view: GPUTextureView, pipeline: GPURenderPipeline, from: GPUBindGroup) => {
		const pass = encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: 'load', storeOp: 'store' }] });
		pass.setPipeline(pipeline);
		pass.setBindGroup(0, from);
		pass.draw(3);
		pass.end();
	};

	let used = 0;
	const quad = ({ x, y, w, h }: Area, shift: Offset, ink: Ink, textured: boolean) => {
		quads.set([x, y, x + w, y + h, shift.x, shift.y, ...ink, textured ? 1 : 0], used * QUAD_FLOATS);
		used++;
	};
	const piece = (item: Copy | Fill) => {
		if (item.kind === 'fill') {
			quad(item, STILL, premultiplied(item.colour, item.alpha), false);
			return;
		}
		const { x, y, w, to, alpha } = item;
		const h = Math.min(item.h, targets.height - y);
		quad({ ...to, w, h }, { x: x - to.x, y: y - to.y }, [alpha, alpha, alpha, alpha], true);
	};
	const batch = <T>(items: readonly T[], add: (item: T) => void): Batch => {
		const first = used;
		items.forEach(add);
		return { first, count: used - first };
	};

	const load = (image: HTMLCanvasElement) => {
		const { width, height } = image;
		if (width !== targets.width || height !== targets.height) {
			release();
			targets = createTargets(width, height);
		}
		const encoder = device.createCommandEncoder();
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
			encoder.beginRenderPass({
				colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }]
			}).end();
		}
		const { source, previous } = targets;
		device.queue.copyExternalImageToTexture(
			{ source: image }, { texture: source.texture, premultipliedAlpha: true }, [width, height]
		);
		mirror(encoder, previous.view, keep, source.group);
		device.queue.submit([encoder.finish()]);
	};
	load(initial);

	return {
		load,
		draw(frame) {
			const { width, height, source, output, previous, grain } = targets;
			const whole = { w: width, h: height };
			used = 0;
			const channels = batch<[Offset, Ink]>(
				[[frame.red, [1, 0, 0, 1]], [STILL, [0, 1, 0, 1]], [frame.blue, [0, 0, 1, 1]]],
				([at, ink]) => quad({ ...at, ...whole }, { x: -at.x, y: -at.y }, ink, true)
			);
			const smears = batch(frame.smears, piece);
			const glitches = batch(frame.glitches, piece);
			const bars = batch(frame.grain ? [frame.grain] : [], ({ y, rows, values }) => {
				device.queue.writeTexture({ texture: grain.texture, origin: [0, y] }, values, { bytesPerRow: width }, [width, rows]);
				const alpha = GRAIN_ALPHA / 255;
				quad({ x: 0, y, w: width, h: rows }, STILL, [alpha, alpha, alpha, alpha], false);
			});
			const inversions = batch(frame.inversions, (area) => quad(area, STILL, WHITE, false));
			device.queue.writeBuffer(buffer, 0, quads, 0, used * QUAD_FLOATS);

			const encoder = device.createCommandEncoder();
			const paint = (
				loadOp: GPULoadOp, steps: readonly (readonly [GPURenderPipeline, GPUBindGroup, Batch])[]
			) => {
				const pass = encoder.beginRenderPass({
					colorAttachments: [{ view: output.view, loadOp, storeOp: 'store', clearValue: [0, 0, 0, 1] }]
				});
				pass.setVertexBuffer(0, buffer);
				for (const [pipeline, group, { first, count }] of steps) {
					if (!count) continue;
					pass.setPipeline(pipeline);
					pass.setBindGroup(0, group);
					pass.draw(4, count, 0, first);
				}
				pass.end();
			};
			paint('clear', [[lighter, source.group, channels], [over, previous.group, smears]]);
			encoder.copyTextureToTexture({ texture: output.texture }, { texture: previous.texture }, [width, height]);
			paint('load', [[over, previous.group, glitches], [replace, grain.group, bars], [invert, previous.group, inversions]]);
			mirror(encoder, previous.view, keep, output.group);
			mirror(encoder, context.getCurrentTexture().createView(), present, output.group);
			device.queue.submit([encoder.finish()]);
		}
	};
}

type PortraitOptions = {
	source: HTMLCanvasElement;
	force2d: boolean;
	createCanvas: () => Promise<HTMLCanvasElement>;
	signal: AbortSignal;
};

export async function createPortrait({ source, force2d, createCanvas, signal }: PortraitOptions) {
	if (!force2d) {
		try {
			return await createGpuSurface(
				{ powerPreference: 'low-power', alpha: true, createCanvas }, (ctx) => gpuPortrait(ctx, source), signal
			);
		} catch (error) {
			if (import.meta.env.DEV && !signal.aborted) console.warn('WebGPU portrait unavailable', error);
		}
	}
	signal.throwIfAborted();
	const { createPortrait2d } = await import('./portrait-2d.js');
	signal.throwIfAborted();
	const canvas = await createCanvas();
	signal.throwIfAborted();
	const portrait = createPortrait2d(canvas);
	portrait.load(source);
	return portrait;
}
