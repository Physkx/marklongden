import wgsl from './flow.wgsl?raw';
import type { FlowFrameInput, FlowTarget } from './flow-types.js';
import { createGpuSurface, type GpuContext } from './native-surface.js';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'RENDER_ATTACHMENT' | 'TEXTURE_BINDING', GPUTextureUsageFlags>;

const TIME_SCALE = 0.009;
const MIN_TRAIL_SIZE = 1024;

function createStage({ device, canvas, context, format, cleanup }: GpuContext) {
	const module = device.createShaderModule({ code: wgsl });
	const pipeline = (vertex: string, fragment: string, format: GPUTextureFormat) => device.createRenderPipeline({
		layout: 'auto',
		vertex: { module, entryPoint: vertex },
		fragment: { module, entryPoint: fragment, targets: [{ format }] }
	});
	const trailPass = pipeline('offscreen', 'trail', 'rgba16float');
	const gradientPass = pipeline('offscreen', 'gradient', 'rgba8unorm');
	const compositePass = pipeline('offscreen', 'composite', 'rgba8unorm');
	const distortPass = pipeline('screen', 'distort', format);

	const uniforms = new Float32Array(8);
	const buffer = device.createBuffer({
		size: uniforms.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	});
	cleanup(() => buffer.destroy());
	const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });

	const createTarget = (format: GPUTextureFormat) => {
		let texture: GPUTexture | undefined;
		cleanup(() => texture?.destroy());
		return (width: number, height: number) => {
			if (texture?.width === width && texture.height === height) return texture;
			texture?.destroy();
			texture = device.createTexture({
				size: [width, height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
			});
			return texture;
		};
	};
	const gradientTarget = createTarget('rgba8unorm');
	const compositeTarget = createTarget('rgba8unorm');
	const trailTargets = [createTarget('rgba16float'), createTarget('rgba16float')];

	const frameGroup = (pass: GPURenderPipeline, source: GPUTextureView) => device.createBindGroup({
		layout: pass.getBindGroupLayout(0),
		entries: [
			{ binding: 0, resource: { buffer } }, { binding: 1, resource: source }, { binding: 2, resource: sampler }
		]
	});

	function allocate() {
		const { width, height } = canvas;
		if (Math.max(width, height) > device.limits.maxTextureDimension2D) {
			throw new Error('Backdrop exceeds WebGPU texture dimensions');
		}
		const halfWidth = Math.max(1, Math.floor(width * 0.5));
		const halfHeight = Math.max(1, Math.floor(height * 0.5));
		const gradientTexture = gradientTarget(halfWidth, halfHeight);
		const gradient = gradientTexture.createView();
		const composite = compositeTarget(halfWidth, halfHeight).createView();
		return {
			gradientTexture,
			gradient,
			composite,
			distort: frameGroup(distortPass, composite),
			trail: trailTargets.map((target) => {
				const view = target(Math.max(MIN_TRAIL_SIZE, width), Math.max(MIN_TRAIL_SIZE, height)).createView();
				return {
					view,
					feedback: frameGroup(trailPass, view),
					composite: device.createBindGroup({
						layout: compositePass.getBindGroupLayout(0),
						entries: [
							{ binding: 1, resource: gradient }, { binding: 2, resource: sampler }, { binding: 3, resource: view }
						]
					})
				};
			})
		};
	}

	let targets = allocate();
	let paintedGradient: GPUTexture | undefined;
	let read = 0;

	function draw(encoder: GPUCommandEncoder, view: GPUTextureView, pipeline: GPURenderPipeline, group?: GPUBindGroup) {
		const pass = encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] });
		pass.setPipeline(pipeline);
		if (group) pass.setBindGroup(0, group);
		pass.draw(3);
		pass.end();
	}

	return {
		redraw(target?: FlowTarget) {
			if (target && target.device !== device) throw new Error('Flow belongs to a different device');
			const encoder = target?.encoder ?? device.createCommandEncoder();
			draw(encoder, target?.view ?? context.getCurrentTexture().createView(), distortPass, targets.distort);
			if (!target) device.queue.submit([encoder.finish()]);
		},
		resize(width: number, height: number) {
			if (canvas.width === width && canvas.height === height) return;
			canvas.width = width;
			canvas.height = height;
			targets = allocate();
		},
		render(frame: FlowFrameInput) {
			uniforms.set([
				frame.mouseX, frame.mouseY, frame.prevMouseX, frame.prevMouseY,
				canvas.width, canvas.height, frame.timeMs * TIME_SCALE
			]);
			device.queue.writeBuffer(buffer, 0, uniforms);
			const encoder = device.createCommandEncoder();
			draw(encoder, targets.trail[1 - read].view, trailPass, targets.trail[read].feedback);
			read = 1 - read;
			if (paintedGradient !== targets.gradientTexture) {
				draw(encoder, targets.gradient, gradientPass);
				paintedGradient = targets.gradientTexture;
			}
			draw(encoder, targets.composite, compositePass, targets.trail[read].composite);
			draw(encoder, context.getCurrentTexture().createView(), distortPass, targets.distort);
			device.queue.submit([encoder.finish()]);
		}
	};
}

export function createWebGpuFlowRenderer(createCanvas: () => HTMLCanvasElement, signal: AbortSignal) {
	return createGpuSurface({ powerPreference: 'high-performance', alpha: false, createCanvas }, createStage, signal);
}
