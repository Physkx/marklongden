<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { CELL, LEVELS } from '#lib/dither.js';
	import type { HeroStage } from '#lib/shaders/hero.js';
	import { readRamp } from '#lib/shaders/palette.js';
	import { observeActive } from '#lib/viewport-gate.js';

	const GALAXY_SRC = '/galaxy-ngc1300.webp';

	const REVEAL_PEAK = 0.8;

	const TIDE_SLOW = 22;
	const TIDE_FAST = 13.7;
	const TIDE_MIX = 0.25;
	const TIDE_RISE = 0.4;
	const TIDE_FLOOR = 0.03;

	const CUT_CLOSED = 0.95;
	const CUT_OPEN = 0.18;

	function skewedCycle(phase: number, rise: number): number {
		const p = phase - Math.floor(phase);
		const shaped = p < rise ? (p / rise) * 0.5 : 0.5 + ((p - rise) / (1 - rise)) * 0.5;
		return (1 - Math.cos(shaped * Math.PI * 2)) / 2;
	}

	function revealTide(time: number): number {
		const wave =
			skewedCycle(time / TIDE_SLOW, TIDE_RISE) * (1 - TIDE_MIX) +
			skewedCycle(time / TIDE_FAST, TIDE_RISE) * TIDE_MIX;
		return TIDE_FLOOR + (1 - TIDE_FLOOR) * wave;
	}

	const POINTER_TAU = 0.08;
	const POINTER_ENTER = 0.38;
	const POINTER_EXIT = 0.26;
	const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
	const easeInExpo = (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * (t - 1)));

	const TOUCH_HOLD = 0.9;

	const TEAR_GAIN = 0.2;
	const TEAR_MAX = 0.35;

	type Props = {
		scrollProgress?: number;
		class?: string;
	};

	let { scrollProgress = 0, class: className = '' }: Props = $props();

	let ready = $state(false);
	let photo = $state(false);
	let container: HTMLElement;
	let canvas: HTMLCanvasElement = $state()!;
	let canvasKey = $state.raw<object | null>(null);

	onMount(() => {
		const lifetime = new AbortController();
		const forceWebGL = new URLSearchParams(window.location.search).has('webgl');
		const params = new Float32Array(16 + LEVELS * 4);
		params[10] = 1;
		params[12] = CELL;
		const readTheme = () => {
			const { bytes, inverted } = readRamp(container);
			params[13] = Number(inverted);
			bytes.forEach(([r, g, b], i) => params.set([r / 255, g / 255, b / 255], 16 + i * 4));
		};
		readTheme();
		const theme = new MutationObserver(readTheme);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

		let stage: HeroStage | undefined;
		let building = false;
		let failed = false;
		let recovered = false;
		let raf = 0;
		let lastFrame: number | undefined;
		let elapsed = 0;
		const pointerFollow = { x: 0, y: 0 };
		const pointerTarget = { x: 0, y: 0 };
		let engaged = 0;
		let amount = 0;
		let rampFrom = 0;
		let rampPhase = 1;
		let rampSeconds = 0;
		let placed = false;
		let touchId: number | null = null;
		let holdLeft = 0;

		const retarget = (next: number) => {
			if (next === engaged) return;
			engaged = next;
			rampFrom = amount;
			rampPhase = 0;
			rampSeconds = (next === 1 ? POINTER_ENTER : POINTER_EXIT) * Math.abs(next - rampFrom);
			if (rampSeconds <= 0) {
				amount = next;
				rampPhase = 1;
			}
		};

		const pointerSurface = container.parentElement ?? container;

		const aim = (event: PointerEvent) => {
			const rect = container.getBoundingClientRect();
			pointerTarget.x = event.clientX - rect.left;
			pointerTarget.y = event.clientY - rect.top;
		};

		const onPointerDown = (event: PointerEvent) => {
			if (event.pointerType !== 'touch') return;
			touchId = event.pointerId;
			holdLeft = 0;
			aim(event);
			Object.assign(pointerFollow, pointerTarget);
			placed = true;
			retarget(1);
		};

		const onPointerMove = (event: PointerEvent) => {
			if (event.pointerType === 'touch') {
				if (event.pointerId === touchId) aim(event);
				return;
			}

			aim(event);
			if (!placed) {
				Object.assign(pointerFollow, pointerTarget);
				placed = true;
			}
			retarget(1);
		};

		const onPointerRelease = (event: PointerEvent) => {
			if (event.pointerId !== touchId) return;
			touchId = null;
			holdLeft = TOUCH_HOLD;
		};

		const onPointerLeave = (event: PointerEvent) => {
			if (event.pointerType === 'touch') return;
			retarget(0);
			placed = false;
		};

		pointerSurface.addEventListener('pointerdown', onPointerDown, { passive: true });
		pointerSurface.addEventListener('pointermove', onPointerMove, { passive: true });
		pointerSurface.addEventListener('pointerleave', onPointerLeave, { passive: true });
		window.addEventListener('pointerup', onPointerRelease, { passive: true });
		window.addEventListener('pointercancel', onPointerRelease, { passive: true });

		const measure = () => {
			params[0] = Math.max(1, container.clientWidth);
			params[1] = Math.max(1, container.clientHeight);
		};
		const update = (dt: number) => {
			elapsed += dt;
			if (holdLeft > 0) {
				holdLeft = Math.max(0, holdLeft - dt);
				if (holdLeft === 0) {
					retarget(0);
					placed = false;
				}
			}

			const previousX = pointerFollow.x;
			const previousY = pointerFollow.y;
			const follow = 1 - Math.exp(-dt / POINTER_TAU);
			pointerFollow.x += (pointerTarget.x - pointerFollow.x) * follow;
			pointerFollow.y += (pointerTarget.y - pointerFollow.y) * follow;

			if (rampPhase < 1) {
				rampPhase = Math.min(1, rampPhase + dt / rampSeconds);
				const eased = engaged === 1 ? easeOutExpo(rampPhase) : easeInExpo(rampPhase);
				amount = rampFrom + (engaged - rampFrom) * eased;
			}

			const height = params[1];
			const speedX = (pointerFollow.x - previousX) / height / Math.max(dt, 1e-4);
			const speedY = -(pointerFollow.y - previousY) / height / Math.max(dt, 1e-4);
			const speed = Math.hypot(speedX, speedY);

			if (speed > 1e-3) {
				params[8] = speedX / speed;
				params[9] = speedY / speed;
				params[10] = 1 + Math.min(speed * TEAR_GAIN, TEAR_MAX);
			} else {
				params[8] = params[9] = 0;
				params[10] = 1;
			}

			params[2] = elapsed;
			params[4] = pointerFollow.x;
			params[5] = pointerFollow.y;
			params[6] = amount;
			params[7] = scrollProgress;
			params[11] = CUT_CLOSED + (CUT_OPEN - CUT_CLOSED) * revealTide(elapsed) * REVEAL_PEAK * (1 - scrollProgress * 0.75);
		};

		const stop = () => {
			cancelAnimationFrame(raf);
			raf = 0;
			lastFrame = undefined;
		};
		const discard = () => {
			stop();
			if (stage) {
				stage.lost.removeEventListener('abort', loseStage);
				stage.dispose();
				stage = undefined;
			}
			ready = false;
			canvasKey = null;
		};
		function loseStage() {
			discard();
			if (recovered) failed = photo = true;
			recovered = true;
			start();
		}
		const draw = () => {
			if (!stage) return;
			try {
				stage.draw(params);
				ready = true;
				photo = false;
			} catch (error) {
				if (import.meta.env.DEV) console.warn('Hero draw failed', error);
				loseStage();
			}
		};
		const frame = (timestamp: number) => {
			raf = 0;
			if (!stage || !visibility.isActive()) return;
			update(Math.min((timestamp - (lastFrame ?? timestamp)) / 1000, 0.1));
			lastFrame = timestamp;
			draw();
			if (stage) raf = requestAnimationFrame(frame);
		};

		async function nextCanvas() {
			lifetime.signal.throwIfAborted();
			canvasKey = {};
			await tick();
			lifetime.signal.throwIfAborted();
			canvas.width = params[0];
			canvas.height = params[1];
			return canvas;
		}

		const image = new Image();
		async function build() {
			building = true;
			try {
				image.src ||= GALAXY_SRC;
				const [{ createHero }] = await Promise.all([import('#lib/shaders/hero.js'), image.decode()]);
				if (lifetime.signal.aborted) return;
				measure();
				update(0);
				params[3] = image.naturalWidth / image.naturalHeight;
				const built = await createHero(image, params, forceWebGL || recovered, lifetime.signal, nextCanvas);
				if (lifetime.signal.aborted) {
					built.dispose();
					return;
				}
				stage = built;
				if (built.lost.aborted) {
					loseStage();
				} else {
					built.lost.addEventListener('abort', loseStage);
				}
			} catch (error) {
				failed = photo = true;
				canvasKey = null;
				if (import.meta.env.DEV && !lifetime.signal.aborted) console.warn('Hero initialization failed', error);
			} finally {
				building = false;
				start();
			}
		}
		function start() {
			if (!visibility.isActive() || lifetime.signal.aborted || building || failed || raf) return;
			if (stage) raf = requestAnimationFrame(frame);
			else void build();
		}
		const resizeObserver = new ResizeObserver(() => {
			measure();
			if (stage && visibility.isActive()) draw();
		});
		resizeObserver.observe(container);
		const visibility = observeActive(container, (active) => {
			if (active) {
				failed = false;
				recovered = false;
				start();
			} else stop();
		});
		return () => {
			lifetime.abort();
			discard();
			theme.disconnect();
			visibility.dispose();
			resizeObserver.disconnect();
			pointerSurface.removeEventListener('pointerdown', onPointerDown);
			pointerSurface.removeEventListener('pointermove', onPointerMove);
			pointerSurface.removeEventListener('pointerleave', onPointerLeave);
			window.removeEventListener('pointerup', onPointerRelease);
			window.removeEventListener('pointercancel', onPointerRelease);
		};
	});
</script>

<div
	class={['dither', className, { ready, photo }]}
	style:background-image={photo ? `url(${GALAXY_SRC})` : undefined}
	aria-hidden="true"
	bind:this={container}
>
	{#if canvasKey}
		{#key canvasKey}
			<canvas bind:this={canvas}></canvas>
		{/key}
	{/if}
</div>

<style>
	.dither {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background-color: var(--bg);
		background-size: cover;
		background-position: center;
	}

	.photo {
		opacity: 0.45;
	}

	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		opacity: 0;
		transition: opacity 600ms ease;
	}

	.ready canvas {
		opacity: 1;
	}
</style>
