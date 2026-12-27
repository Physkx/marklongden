import type { GpuContext } from '#lib/shaders/native-surface.js';
import shaderSource from './contraction.wgsl?raw';
import {
	UNIFORM_BYTES,
	UNIFORM_FLOATS,
	fitContractionViewport,
	writeContractionUniforms,
	type ContractionDrawParams,
	type ContractionFraming,
	type ContractionRenderer,
	type ContractionViewport
} from './types.js';

export function createWebGpuContractionRenderer(
	ctx: GpuContext,
	gridWidth: number,
	gridHeight: number,
	maxGrains: number,
	grainStride: number
): ContractionRenderer {
	const { device, context, canvas, format, cleanup } = ctx;
	const module = device.createShaderModule({ code: shaderSource });

	const bindGroupLayout = device.createBindGroupLayout({
		entries: [
			{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
			{ binding: 1, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
			{ binding: 2, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }
		]
	});

	const pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [bindGroupLayout] });

	const filmPipeline = device.createRenderPipeline({
		layout: pipelineLayout,
		vertex: { module, entryPoint: 'vsFilm' },
		fragment: { module, entryPoint: 'fsFilm', targets: [{ format }] },
		primitive: { topology: 'triangle-list' }
	});

	const grainPipeline = device.createRenderPipeline({
		layout: pipelineLayout,
		vertex: {
			module,
			entryPoint: 'vsGrain',
			buffers: [
				{
					arrayStride: grainStride,
					stepMode: 'instance',
					attributes: [
						{ shaderLocation: 0, offset: 0, format: 'float32x3' },
						{ shaderLocation: 1, offset: 12, format: 'float32x2' }
					]
				}
			]
		},
		fragment: {
			module,
			entryPoint: 'fsGrain',
			targets: [
				{
					format,
					blend: {
						color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
						alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
					}
				}
			]
		},
		primitive: { topology: 'triangle-strip' }
	});

	const uniformBuffer = device.createBuffer({
		size: UNIFORM_BYTES,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	});
	cleanup(() => uniformBuffer.destroy());

	const surfaceTexture = device.createTexture({
		size: [gridWidth, gridHeight],
		format: 'rgba8unorm',
		usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
	});
	cleanup(() => surfaceTexture.destroy());

	const sampler = device.createSampler({
		magFilter: 'linear',
		minFilter: 'linear',
		addressModeU: 'clamp-to-edge',
		addressModeV: 'clamp-to-edge'
	});

	const grainBuffer = device.createBuffer({
		size: Math.max(grainStride, maxGrains * grainStride),
		usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
	});
	cleanup(() => grainBuffer.destroy());

	const bindGroup = device.createBindGroup({
		layout: bindGroupLayout,
		entries: [
			{ binding: 0, resource: { buffer: uniformBuffer } },
			{ binding: 1, resource: surfaceTexture.createView() },
			{ binding: 2, resource: sampler }
		]
	});

	const uniforms = new Float32Array(UNIFORM_FLOATS);
	let width = 1;
	let height = 1;
	let dpr = 1;
	let viewport: ContractionViewport = { originX: 0, originY: 0, scale: 1 };

	return {
		resize(cssWidth: number, cssHeight: number, nextDpr: number, framing: ContractionFraming = 'plate') {
			dpr = Math.min(2, Math.max(1, nextDpr));
			width = Math.max(1, Math.round(cssWidth * dpr));
			height = Math.max(1, Math.round(cssHeight * dpr));
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
			}
			viewport = fitContractionViewport(width, height, framing);
			return viewport;
		},
		draw(params: ContractionDrawParams) {
			writeContractionUniforms(uniforms, width, height, dpr, viewport, params);
			device.queue.writeBuffer(uniformBuffer, 0, uniforms);
			device.queue.writeTexture(
				{ texture: surfaceTexture },
				params.surface,
				{ bytesPerRow: gridWidth * 4, rowsPerImage: gridHeight },
				[gridWidth, gridHeight]
			);
			const grainBytes = Math.min(params.grainCount * grainStride, params.grains.byteLength);
			if (grainBytes > 0) {
				device.queue.writeBuffer(grainBuffer, 0, params.grains.buffer, params.grains.byteOffset, grainBytes);
			}

			const encoder = device.createCommandEncoder();
			const pass = encoder.beginRenderPass({
				colorAttachments: [
					{
						view: context.getCurrentTexture().createView(),
						loadOp: 'clear',
						storeOp: 'store',
						clearValue: { r: 0, g: 0, b: 0, a: 1 }
					}
				]
			});
			pass.setBindGroup(0, bindGroup);
			pass.setPipeline(filmPipeline);
			pass.draw(3);
			if (params.grainCount > 0) {
				pass.setPipeline(grainPipeline);
				pass.setVertexBuffer(0, grainBuffer);
				pass.draw(4, params.grainCount);
			}
			pass.end();
			device.queue.submit([encoder.finish()]);
		},
		dispose() {}
	};
}
