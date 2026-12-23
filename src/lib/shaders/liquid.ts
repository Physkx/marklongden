import vertex from './fullscreen.wgsl?raw';
import wgsl from './liquid.wgsl?raw';
import { NOISE_SIZE, tileableNoise, type LiquidDrive } from './liquid-solver.js';
import { createNativeSurface, type GpuContext } from './native-surface.js';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'RENDER_ATTACHMENT' | 'TEXTURE_BINDING' | 'COPY_DST', GPUTextureUsageFlags>;

export type LiquidLook = { themeMix: number; intensity: number; clock: number };

function gpuPasses(
	{ device, format, context, cleanup }: GpuContext,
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

export function createLiquidStage(
	forceWebGL: boolean, view: { width: number; height: number }, signal: AbortSignal,
	createCanvas?: () => HTMLCanvasElement
) {
	const options = { powerPreference: 'high-performance', alpha: true, forceWebGL, createCanvas } as const;
	const params = new Float32Array(20);
	function stageFor(canvas: HTMLCanvasElement, passes: ReturnType<typeof gpuPasses>) {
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
	}
	return createNativeSurface(options, ctx => stageFor(ctx.canvas, gpuPasses(ctx, params)), async ctx => {
		const { glPasses } = await import('./liquid-webgl2.js');
		signal.throwIfAborted();
		return stageFor(ctx.canvas, glPasses(ctx, params));
	}, signal);
}
