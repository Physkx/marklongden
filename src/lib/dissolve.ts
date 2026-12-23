import { BAYER8, CELL } from '#lib/dither.js';
import { observeTheme } from '#lib/theme.js';
import type { FlowBacking } from '#lib/shaders/flow-types.js';
import type { createDissolveSurface } from '#lib/shaders/dissolve.js';

export type DissolveOptions = {
	out?: boolean;
	duration?: number;
	from?: number;
	forceCanvas2d?: boolean;
	backing?: () => FlowBacking | null;
};

export type Dissolve = {
	readonly finished: Promise<void>;
	readonly coverage: number;
	cancel(): void;
};

type Surface = Awaited<ReturnType<typeof createDissolveSurface>>;
type Painter = (progress: number, backing: FlowBacking | null) => void;

let native: Surface | undefined;
let warming: Promise<Surface | undefined> | undefined;
let lifetime: AbortController | undefined;
let expiry: number | undefined;
let active = 0;

export function releaseDissolve() {
	clearTimeout(expiry);
	lifetime?.abort();
	native?.dispose();
	native = warming = lifetime = undefined;
}

function retireWhenIdle() {
	clearTimeout(expiry);
	if (!active && lifetime) expiry = window.setTimeout(releaseDissolve, 8000);
}

export function retainDissolve() {
	active++;
	clearTimeout(expiry);
	return () => {
		active--;
		retireWhenIdle();
	};
}

async function openNative(signal: AbortSignal) {
	try {
		const { createDissolveSurface } = await import('#lib/shaders/dissolve.js');
		const surface = await createDissolveSurface(signal);
		if (signal.aborted || surface.lost.aborted) {
			surface.dispose();
			return;
		}
		surface.lost.addEventListener('abort', releaseDissolve, { once: true, signal });
		native = surface;
		return surface;
	} catch (error) {
		if (import.meta.env.DEV && !signal.aborted) console.warn('Gallery dissolve fell back to Canvas 2D', error);
	}
}

export function warmDissolve() {
	if (!navigator.gpu) return Promise.resolve(undefined);
	if (!warming) {
		lifetime = new AbortController();
		warming = openNative(lifetime.signal);
	}
	retireWhenIdle();
	return warming;
}

function flatPainter(canvas: HTMLCanvasElement, [r, g, b]: number[]): Painter | undefined {
	const context = canvas.getContext('2d');
	if (!context) return;
	const { width, height } = canvas;
	context.globalCompositeOperation = 'source-atop';
	const frame = context.createImageData(width, height);
	const { data } = frame;
	for (let i = 0; i < data.length; i += 4) {
		data[i] = r;
		data[i + 1] = g;
		data[i + 2] = b;
	}

	return (progress, backing) => {
		for (let y = 0; y < height; y++) {
			const row = BAYER8[y % 8];
			for (let x = 0; x < width; x++) {
				data[(y * width + x) * 4 + 3] = row[x % 8] < progress ? 255 : 0;
			}
		}
		context.putImageData(frame, 0, 0);
		if (!backing) return;
		try {
			backing.redraw?.();
			context.drawImage(backing.canvas, 0, 0, width, height);
		} catch (error) {
			if (import.meta.env.DEV) console.warn('Gallery backdrop unavailable', error);
		}
	};
}

function mount(host: HTMLElement, surface: Surface | undefined): Painter | undefined {
	const canvas = surface?.canvas ?? document.createElement('canvas');
	canvas.className = 'field';
	host.replaceChildren(canvas);
	canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / CELL));
	canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / CELL));
	const ink = (getComputedStyle(canvas).color.match(/\d+/g) ?? ['0', '0', '0']).map(Number);
	if (surface) return (progress, backing) => surface.paint(ink, progress, backing);
	canvas.dataset.backend = '2d';
	return flatPainter(canvas, ink);
}

export function dissolve(host: HTMLElement, options: DissolveOptions = {}): Dissolve {
	const { out = false, duration = 460, from = out ? 1 : 0, forceCanvas2d = false, backing } = options;

	const run = new AbortController();
	const { signal } = run;
	let coverage = from;
	let frameId = 0;
	let paint: Painter | undefined;
	let settle = () => {};
	const finished = new Promise<void>((resolve) => {
		settle = resolve;
	});

	const end = () => {
		if (signal.aborted) return;
		cancelAnimationFrame(frameId);
		run.abort();
		settle();
	};

	const fallBack = () => present();

	const present = (surface?: Surface) => {
		const painter = mount(host, surface);
		if (surface && painter) {
			surface.lost.addEventListener('abort', fallBack, { signal });
			paint = (next, layer) => {
				try {
					painter(next, layer);
				} catch (error) {
					if (import.meta.env.DEV) console.warn('Gallery draw failed', error);
					releaseDissolve();
					present();
				}
			};
		} else paint = painter;
		paint?.(coverage, backing?.() ?? null);
	};

	const handle: Dissolve = {
		finished,
		get coverage() {
			return coverage;
		},
		cancel: end
	};

	const refresh = () => present(forceCanvas2d ? undefined : native);
	signal.addEventListener('abort', observeTheme(refresh), { once: true });
	refresh();
	if (!paint) {
		end();
		return handle;
	}

	const started = performance.now();

	const step = (now: number) => {
		const elapsed = Math.min(1, (now - started) / duration);
		coverage = out ? from * (1 - elapsed) : from + (1 - from) * (1 - (1 - elapsed) ** 3);

		paint?.(coverage, backing?.() ?? null);

		if (elapsed < 1) frameId = requestAnimationFrame(step);
		else end();
	};

	frameId = requestAnimationFrame(step);

	if (!forceCanvas2d && !native) {
		void warmDissolve().then((surface) => {
			if (surface && surface === native && !signal.aborted) present(surface);
		});
	}

	return handle;
}
