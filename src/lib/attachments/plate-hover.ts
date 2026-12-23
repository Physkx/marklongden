import type { Attachment } from 'svelte/attachments';
import { page } from '$app/state';
import { transparentDarkPlates } from '#lib/content/transparent-plates.js';
import type { createPlateSurface, PlateEffect } from '#lib/shaders/plate-hover.js';
import { readRamp } from '#lib/shaders/palette.js';
import { currentTheme, observeTheme } from '#lib/theme.js';

type Surface = Awaited<ReturnType<typeof createPlateSurface>>;

let idle: Surface | undefined;
let mounted = 0;

function release(surface: Surface, reusable = true) {
	surface.canvas.remove();
	if (reusable && mounted && !surface.lost.aborted && !idle) idle = surface;
	else surface.dispose();
}

async function acquire(effect: PlateEffect, image: HTMLImageElement, forceWebGL: boolean, signal: AbortSignal) {
	const [{ createPlateSurface, loadPlate }] = await Promise.all([
		import('#lib/shaders/plate-hover.js'),
		image.decode()
	]);
	signal.throwIfAborted();
	const spare = idle;
	idle = undefined;
	if (spare && forceWebGL && spare.backend !== 'webgl2') spare.dispose();
	else if (spare) {
		try {
			return await loadPlate(spare, effect, image);
		} catch (error) {
			if (import.meta.env.DEV) console.warn('Plate surface reuse failed', error);
		}
	}
	return createPlateSurface(effect, image, forceWebGL, signal);
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function easeOut(t: number) {
	if (t === 0 || t === 1) return t;
	let lo = 0;
	let hi = 1;
	for (let i = 0; i < 11; i++) {
		const p = (lo + hi) / 2;
		if (p * (0.69 + p * (-0.42 + 0.73 * p)) < t) lo = p;
		else hi = p;
	}
	return 1 - (1 - (lo + hi) / 2) ** 3;
}

export function plateHover(name: string, hoverEffect?: PlateEffect): Attachment {
	return (element) => {
		if (!(element instanceof HTMLElement)) return;
		const node = element;
		const card = node.closest('a') ?? node;
		const actionable = card instanceof HTMLAnchorElement || card instanceof HTMLButtonElement;
		if (!actionable && !hoverEffect) return;
		const effect = hoverEffect ?? 'drapery';
		mounted++;
		const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
		const listeners = new AbortController();
		const { signal } = listeners;
		let session: AbortController | undefined;
		let failed = false;
		let on = false;
		let hover = 0;
		let from = 0;
		let changed = 0;
		let tx = 0;
		let ty = 0;

		function stop() {
			session?.abort();
			session = undefined;
			on = false;
			hover = 0;
		}

		function target(entered: boolean) {
			if (on === entered) return;
			on = entered;
			from = hover;
			changed = performance.now();
		}

		async function start(signal: AbortSignal, forceWebGL: boolean) {
			const ramp = readRamp(node, { darkStop0: name.startsWith('fig-') ? '--fig-page' : undefined });
			const image = new Image();
			image.src = `/plates/${name}-${ramp.inverted ? 'light' : 'dark'}.png`;
			const unwatch = observeTheme(() => {
				const restart = on;
				stop();
				if (restart) enter();
			});
			signal.addEventListener('abort', unwatch);
			window.addEventListener('blur', stop, { signal });
			window.addEventListener('beforeprint', stop, { signal });
			document.addEventListener('visibilitychange', stop, { signal });
			enabled.addEventListener('change', () => { if (!enabled.matches) stop(); }, { signal });

			const surface = await acquire(effect, image, forceWebGL, signal);
			if (signal.aborted) return release(surface);
			signal.addEventListener('abort', () => release(surface, !failed));
			function recover() {
				const retry = on && surface.backend === 'webgpu';
				failed = true;
				stop();
				if (retry) {
					failed = false;
					enter(true);
				}
			}
			if (surface.lost.aborted) return recover();
			surface.lost.addEventListener('abort', recover, { signal });
			const transparent = transparentDarkPlates.has(name) && !ramp.inverted;
			const { resize, draw } = surface.bind(node, effect, image, transparent ? null : ramp.bytes[0]);
			const observer = new ResizeObserver(resize);
			observer.observe(node);
			window.addEventListener('resize', resize, { signal });
			resize();

			let x = tx;
			let y = ty;
			let vx = 0;
			let vy = 0;
			const begin = performance.now();
			changed = begin;
			let last = begin;
			let frame = requestAnimationFrame(update);
			signal.addEventListener('abort', () => {
				cancelAnimationFrame(frame);
				observer.disconnect();
				node.style.removeProperty('background-image');
			});

			function update(now: number) {
				const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
				last = now;
				const f = easeOut(clamp((now - changed) / (on ? 280 : 220)));
				hover = from + ((on ? 1 : 0) - from) * f;
				if (!on && !hover) return stop();

				const damping = 1 - Math.exp(-dt / 0.068);
				const dx = (tx - x) * damping;
				const dy = (ty - y) * damping;
				x += dx;
				y += dy;
				vx += (dx / dt - vx) * damping;
				vy += (dy / dt - vy) * damping;
				try {
					draw((now - begin) / 1000, hover, x, y, vx, vy);
				} catch (error) {
					if (import.meta.env.DEV) console.warn('Plate draw failed', error);
					return recover();
				}
				if (!surface.canvas.parentNode) {
					node.prepend(surface.canvas);
					node.style.backgroundImage = 'none';
				}
				frame = requestAnimationFrame(update);
			}
		}

		function enter(forceWebGL = false) {
			if (!hoverEffect && currentTheme() === 'light') return;
			target(true);
			if (session) return;
			session = new AbortController();
			const { signal } = session;
			void start(signal, forceWebGL || page.url.searchParams.has('webgl')).catch((error) => {
				if (signal.aborted) return;
				failed = true;
				stop();
				if (import.meta.env.DEV) console.warn('Plate hover unavailable', error);
			});
		}

		function move(event: PointerEvent) {
			if (failed || event.pointerType === 'touch' || !enabled.matches || document.hidden) return;
			if (event.target === node) {
				tx = clamp(event.offsetX / node.clientWidth);
				ty = clamp(event.offsetY / node.clientHeight);
			} else {
				const bounds = node.getBoundingClientRect();
				tx = clamp((event.clientX - bounds.left) / bounds.width);
				ty = clamp((event.clientY - bounds.top) / bounds.height);
			}
			enter();
		}

		card.addEventListener('pointerenter', move, { signal });
		card.addEventListener('pointermove', move, { signal });
		card.addEventListener('pointerleave', () => {
			failed = false;
			if (hover) target(false);
			else stop();
		}, { signal });
		card.addEventListener('pointercancel', stop, { signal });
		if (actionable) card.addEventListener('click', stop, { signal });
		return () => {
			mounted--;
			listeners.abort();
			stop();
			if (!mounted) {
				idle?.dispose();
				idle = undefined;
			}
		};
	};
}
