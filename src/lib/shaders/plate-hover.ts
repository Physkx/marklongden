import { createGlSurface, createGpuSurface, type NativeContext } from './native-surface.js';
import { gpuPlates } from './plate-webgpu.js';

export type PlateEffect = 'maelstrom' | 'drapery';

export interface PlateRenderer {
	load(effect: PlateEffect, image: HTMLImageElement): Promise<void>;
	draw(): void;
}

function stage<C extends NativeContext>(
	ctx: C,
	createRenderer: (ctx: C, params: Float32Array<ArrayBuffer>) => PlateRenderer
) {
	const { canvas } = ctx;
	const params = new Float32Array(16);
	const renderer = createRenderer(ctx, params);
	canvas.setAttribute('aria-hidden', 'true');

	function bind(node: HTMLElement, effect: PlateEffect, image: HTMLImageElement, paper: number[] | null) {
		params.set(paper ? [...paper.map(value => value / 255), 1] : [0, 0, 0, 0], 12);

		function resize() {
			const { width, height } = node.getBoundingClientRect();
			if (!width || !height) return;
			const density = Math.min(2, devicePixelRatio, 4096 / Math.max(width, height));
			const w = Math.max(1, Math.round(width * density));
			const h = Math.max(1, Math.round(height * density));
			if (canvas.width !== w) canvas.width = w;
			if (canvas.height !== h) canvas.height = h;

			const style = getComputedStyle(node);
			const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
			const [size] = style.backgroundSize.split(' ');
			const scale = size.endsWith('%')
				? parseFloat(size) * width / (100 * image.naturalWidth)
				: cover;
			const sx = image.naturalWidth * scale / width;
			const sy = image.naturalHeight * scale / height;
			const shift = Number(style.backgroundPositionX.match(/ - ([\d.]+)px/)?.[1] ?? 0);
			params.set([w, h, sx, sy, (1 - sx) / 2 - shift / width, (1 - sy) / 2]);
		}

		function draw(time: number, hover: number, x: number, y: number, vx: number, vy: number) {
			const follow = effect === 'drapery' ? 1 + 0.16 * hover : 1;
			const limit = Math.max(1, Math.hypot(vx, vy) / 2);
			params.set([(x - 0.5) * follow + 0.5, (y - 0.5) * follow + 0.5, vx / limit, vy / limit, hover, time], 6);
			renderer.draw();
		}

		return { resize, draw };
	}

	return {
		load: (effect: PlateEffect, image: HTMLImageElement) => renderer.load(effect, image),
		bind
	};
}

type Loadable = Pick<ReturnType<typeof stage>, 'load'> & { lost: AbortSignal; dispose: () => void };

export async function loadPlate<S extends Loadable>(surface: S, effect: PlateEffect, image: HTMLImageElement) {
	try {
		surface.lost.throwIfAborted();
		await surface.load(effect, image);
		surface.lost.throwIfAborted();
		return surface;
	} catch (error) {
		surface.dispose();
		throw error;
	}
}

export async function createPlateSurface(
	effect: PlateEffect, image: HTMLImageElement, forceWebGL: boolean, signal: AbortSignal
) {
	signal.throwIfAborted();
	if (!forceWebGL && navigator.gpu) {
		try {
			const options = { powerPreference: 'high-performance', alpha: true } as const;
			return await createGpuSurface(options, async (ctx) => {
				const gpu = stage(ctx, gpuPlates);
				await gpu.load(effect, image);
				return gpu;
			}, signal);
		} catch (error) {
			signal.throwIfAborted();
			if (import.meta.env.DEV) console.warn('Plate hover fell back to WebGL2', error);
		}
	}
	const { glPlates } = await import('./plate-webgl2.js');
	const options = { powerPreference: 'low-power', alpha: true } as const;
	const gl = await createGlSurface(options, (ctx) => stage(ctx, glPlates), signal);
	return loadPlate(gl, effect, image);
}
