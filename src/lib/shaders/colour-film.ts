import { createGpuSurface } from './native-surface.js';
import vertex from './fullscreen.wgsl?raw';
import fragment from './colour-film.wgsl?raw';

export function createColourFilm(
	video: HTMLVideoElement, signal: AbortSignal, createCanvas: () => HTMLCanvasElement
) {
	return createGpuSurface({ powerPreference: 'low-power', alpha: false, createCanvas }, ({ canvas, context, device, format }) => {
		canvas.width = video.videoWidth;
		canvas.height = video.videoHeight;
		const module = device.createShaderModule({ code: vertex + '\n' + fragment });
		const pipeline = device.createRenderPipeline({
			layout: 'auto',
			vertex: { module, entryPoint: 'vertex' },
			fragment: { module, entryPoint: 'fragment', targets: [{ format }] }
		});
		const layout = pipeline.getBindGroupLayout(0);
		const filtering = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
		const draw = () => {
			const group = device.createBindGroup({
				layout,
				entries: [
					{ binding: 0, resource: device.importExternalTexture({ source: video }) },
					{ binding: 1, resource: filtering }
				]
			});
			const encoder = device.createCommandEncoder();
			const pass = encoder.beginRenderPass({
				colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }]
			});
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, group);
			pass.draw(3);
			pass.end();
			device.queue.submit([encoder.finish()]);
		};
		draw();
		return { draw };
	}, signal);
}
