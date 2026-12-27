<script lang="ts">
	import { onMount } from 'svelte';
	import { CELL } from '#lib/dither.js';
	import { TICK, createStage, idleHand, loadMachine, type Machine } from '#lib/oldest-machine.js';
	import { observePixelSize } from '#lib/pixel-size.js';
	import { readRamp } from '#lib/shaders/palette.js';
	import { observeTheme } from '#lib/theme.js';
	import { observeActive } from '#lib/viewport-gate.js';

	const DROPS = 3200;
	const SMALL_DROPS = 2000;
	const FEWEST_DROPS = 800;
	const SMALL_AREA = 500_000;

	const OPENING = 0.8;
	const MOST_STEPS = 3;
	const FRAME_MS = 10.5;
	const HEAVY_MS = 11;

	const HOLD_MS = 200;
	const GRIP_MS = 350;
	const SPLASH = 0.6;

	let container: HTMLElement;
	let canvas: HTMLCanvasElement;

	function run(machine: Machine, signal: AbortSignal) {
		const stage = createStage(machine, canvas);
		const hand = idleHand();
		let near = false;
		let pressedAt: number | null = null;
		let raf = 0;
		let shown = 0;
		let owed = 0;
		let strain = 0;

		const advance = (now: number) => {
			hand.pull = pressedAt === null ? 0 : Math.min(Math.max((now - pressedAt - HOLD_MS) / GRIP_MS, 0), 1);
			machine.step(hand);
			hand.dx = 0;
			hand.dy = 0;
		};

		const lighten = (spent: number) => {
			strain += (spent - strain) * 0.04;
			if (strain < HEAVY_MS || machine.drops < 2 * FEWEST_DROPS) return;
			machine.halve();
			strain = 0;
		};

		const frame = (now: number) => {
			raf = requestAnimationFrame(frame);
			if (now - shown < FRAME_MS) return;
			owed = Math.min(owed + Math.max(now - shown, 0) / 1000, MOST_STEPS * TICK);
			shown = now;
			const began = performance.now();
			for (; owed >= TICK; owed -= TICK) advance(now);
			stage.paint(1 - owed / TICK);
			lighten(performance.now() - began);
		};

		const stop = () => {
			cancelAnimationFrame(raf);
			raf = 0;
		};

		const start = () => {
			stop();
			shown = performance.now();
			raf = requestAnimationFrame(frame);
		};

		const dye = () => {
			const { bytes, inverted } = readRamp(container);
			machine.dye(bytes, inverted);
		};

		const measure = () => stage.fit(container.clientWidth, container.clientHeight, CELL);

		const point = (event: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			const x = (event.clientX - rect.left) / CELL;
			const y = (event.clientY - rect.top) / CELL;
			if (near) {
				hand.dx += x - hand.x;
				hand.dy += y - hand.y;
			}
			near = true;
			hand.x = x;
			hand.y = y;
		};

		const lift = () => {
			pressedAt = null;
			near = false;
			Object.assign(hand, idleHand());
		};

		const on = (type: 'pointermove' | 'pointerdown' | 'pointerup' | 'pointercancel' | 'pointerleave', act: (event: PointerEvent) => void) =>
			container.addEventListener(type, (event) => event.isPrimary && act(event), { signal });

		on('pointermove', point);
		on('pointerdown', (event) => {
			if (event.button !== 0) return;
			lift();
			point(event);
			pressedAt = performance.now();
			container.setPointerCapture(event.pointerId);
			if (event.pointerType !== 'touch') machine.splash(hand.x, hand.y, SPLASH);
		});
		on('pointerup', (event) => {
			const tapped = pressedAt !== null && performance.now() - pressedAt < HOLD_MS;
			pressedAt = null;
			if (event.pointerType !== 'touch') return;
			if (tapped) machine.splash(hand.x, hand.y, SPLASH);
			lift();
		});
		on('pointercancel', lift);
		on('pointerleave', lift);

		dye();
		measure();
		const stopObservingSize = observePixelSize(container, measure);
		const stopObservingTheme = observeTheme(dye);
		const activity = observeActive(container, (active) => (active ? start() : stop()));
		if (activity.isActive()) start();

		signal.addEventListener('abort', () => {
			stop();
			activity.dispose();
			stopObservingTheme();
			stopObservingSize();
		});
	}

	onMount(() => {
		const lifetime = new AbortController();
		const { signal } = lifetime;
		const small = container.clientWidth * container.clientHeight < SMALL_AREA;
		loadMachine(small ? SMALL_DROPS : DROPS, OPENING)
			.then((machine) => {
				if (!signal.aborted) run(machine, signal);
			})
			.catch((error) => {
				if (import.meta.env.DEV && !signal.aborted) console.warn('The oldest machine could not start', error);
			});
		return () => lifetime.abort();
	});
</script>

<div class="field" aria-hidden="true" bind:this={container}>
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.field {
		position: absolute;
		inset: 0;
		overflow: hidden;
		cursor: crosshair;
		touch-action: none;
		-webkit-touch-callout: none;
		-webkit-user-select: none;
		user-select: none;
	}

	canvas {
		display: block;
		image-rendering: pixelated;
	}
</style>
