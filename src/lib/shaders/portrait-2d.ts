import { GRAIN_ALPHA, type Copy, type Fill, type PortraitFrame, type PortraitRenderer } from './portrait-frame.js';
import { createSurface, releaseSurface, reset2d, setSize, type Surface } from './portrait-source.js';

const CHANNELS = ['#ff0000', '#00ff00', '#0000ff'] as const;

function requireSurface(canvas?: HTMLCanvasElement): Surface {
	const created = createSurface(canvas);
	if (!created) throw new Error('Canvas 2D unavailable');
	return created;
}

export function createPortrait2d(canvas: HTMLCanvasElement) {
	const output = requireSurface(canvas);
	const channels = CHANNELS.map((colour) => ({ ...requireSurface(), colour }));
	const [red, green, blue] = channels;
	const previous = requireSurface();
	const surfaces = [output, ...channels, previous];
	const { ctx } = output;

	const keep = (image: HTMLCanvasElement) => {
		reset2d(previous.ctx);
		previous.ctx.drawImage(image, 0, 0);
	};
	const paint = (item: Copy | Fill) => {
		ctx.globalAlpha = item.alpha;
		if (item.kind === 'copy') {
			ctx.drawImage(previous.canvas, item.x, item.y, item.w, item.h, item.to.x, item.to.y, item.w, item.h);
		} else {
			ctx.fillStyle = item.colour;
			ctx.fillRect(item.x, item.y, item.w, item.h);
		}
		ctx.globalAlpha = 1;
	};

	const renderer: PortraitRenderer = {
		load(source) {
			const { width, height } = source;
			for (const { canvas } of surfaces) setSize(canvas, width, height);
			for (const { ctx, colour } of channels) {
				reset2d(ctx);
				ctx.clearRect(0, 0, width, height);
				ctx.drawImage(source, 0, 0);
				ctx.globalCompositeOperation = 'multiply';
				ctx.fillStyle = colour;
				ctx.fillRect(0, 0, width, height);
				ctx.globalCompositeOperation = 'source-over';
			}
			keep(source);
		},
		draw(frame: PortraitFrame) {
			const { width, height } = canvas;
			reset2d(ctx);
			ctx.fillStyle = '#000';
			ctx.fillRect(0, 0, width, height);

			ctx.globalCompositeOperation = 'lighter';
			ctx.drawImage(red.canvas, frame.red.x, frame.red.y);
			ctx.drawImage(green.canvas, 0, 0);
			ctx.drawImage(blue.canvas, frame.blue.x, frame.blue.y);
			ctx.globalCompositeOperation = 'source-over';

			frame.smears.forEach(paint);
			keep(canvas);
			frame.glitches.forEach(paint);

			if (frame.grain) {
				const { y, rows, values } = frame.grain;
				const image = ctx.createImageData(width, rows);
				for (let i = 0; i < values.length; i++) {
					image.data.fill(values[i], i * 4, i * 4 + 3);
					image.data[i * 4 + 3] = GRAIN_ALPHA;
				}
				ctx.putImageData(image, 0, y);
			}

			ctx.globalCompositeOperation = 'difference';
			ctx.fillStyle = '#fff';
			for (const { x, y, w, h } of frame.inversions) ctx.fillRect(x, y, w, h);
			ctx.globalCompositeOperation = 'source-over';
			keep(canvas);
		}
	};

	canvas.dataset.backend = '2d';
	return {
		...renderer,
		canvas,
		backend: '2d' as const,
		lost: new AbortController().signal,
		dispose: () => surfaces.forEach(releaseSurface)
	};
}
