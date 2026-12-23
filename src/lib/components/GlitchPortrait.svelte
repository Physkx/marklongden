<script lang="ts">
	import { onMount, tick as settled } from 'svelte';
	import { observePixelSize } from '#lib/pixel-size.js';
	import { readRamp } from '#lib/shaders/palette.js';
	import { createSurface, releaseSurface, toneFilter, tonePhoto, type Surface, type ToneName } from '#lib/shaders/portrait-source.js';
	import { planFrame, type PortraitPalette } from '#lib/shaders/portrait-frame.js';
	import type { createPortrait } from '#lib/shaders/portrait.js';
	import { currentTheme, observeTheme } from '#lib/theme.js';
	import { observeActive } from '#lib/viewport-gate.js';

	const REST = 0.03;
	const MAX_SIDE = 1024;
	const BURST_WAIT_MIN = 3;
	const BURST_WAIT_SPAN = 5;
	const BURST_DECAY = 1;
	const POINTER_COOLDOWN_MS = 1500;
	const FLASH_CHANCE = 1 / 8;

	type Stage = Awaited<ReturnType<typeof createPortrait>>;

	function nextWait(): number {
		return BURST_WAIT_MIN + Math.random() * BURST_WAIT_SPAN;
	}

	function readPalette(el: HTMLElement, { ctx }: Surface): PortraitPalette {
		const styles = getComputedStyle(el);
		const ramp = readRamp(el);
		const accent = styles.getPropertyValue('--accent').trim() || '#c7a65c';
		const accentStrong = styles.getPropertyValue('--accent-strong').trim() || accent;
		const hex = (colour: string) => {
			ctx.fillStyle = colour;
			return String(ctx.fillStyle);
		};
		return {
			hairline: hex(accentStrong),
			blocks: [hex(ramp.stops[2] || accent), hex(ramp.stops[3] || accent), hex(accent)]
		};
	}

	async function whenDecoded(img: HTMLImageElement): Promise<boolean> {
		try {
			await img.decode();
			return img.naturalWidth > 0;
		} catch {
			return false;
		}
	}

	type Props = {
		src: string;
		width: number;
		height: number;
		class?: string;
	};

	let { src, width, height, class: className = '' }: Props = $props();

	let ready = $state(false);
	let attempt = $state(0);
	let root: HTMLElement;
	let photo: HTMLImageElement;
	let output: HTMLCanvasElement = $state()!;
	let burst = 0;
	let nextBurstIn = nextWait();

	export function glitchIn(): void {
		burst = 1;
		nextBurstIn = nextWait();
	}

	export function photoDecoded(): Promise<boolean> {
		return whenDecoded(photo);
	}

	async function freshCanvas(): Promise<HTMLCanvasElement> {
		attempt++;
		await settled();
		return output;
	}

	onMount(() => {
		const created = createSurface();
		if (!created) return;
		const source: Surface = created;
		const lifetime = new AbortController();
		const { signal } = lifetime;

		let stage: Stage | undefined;
		let building: AbortController | undefined;
		let force2d = new URLSearchParams(location.search).has('webgl');
		let decoded = false;
		let sourceLost = false;
		let toned = 0;
		let frame = 0;
		let lastNow = 0;
		let restSkip = 0;
		let W = 0;
		let H = 0;
		let theme: ToneName = currentTheme();
		let palette = readPalette(root, source);
		let flashLeft = 0;
		let pointerArmedAt = 0;

		function measure(): boolean {
			const dpr = Math.min(window.devicePixelRatio || 1, 3);
			const cssW = Math.max(1, root.clientWidth);
			const cssH = Math.max(1, root.clientHeight);
			let nextW = Math.round(cssW * dpr);
			let nextH = Math.round(cssH * dpr);
			const longer = Math.max(nextW, nextH);
			if (longer > MAX_SIDE) {
				const scale = MAX_SIDE / longer;
				nextW = Math.max(1, Math.round(nextW * scale));
				nextH = Math.max(1, Math.round(nextH * scale));
			}
			if (nextW === W && nextH === H) return false;
			W = nextW;
			H = nextH;
			return true;
		}

		function paintSource(): void {
			if (!decoded || sourceLost) return;
			tonePhoto(source, photo, theme, W, H);
			toned++;
			loadSource();
		}

		function loadSource(): void {
			if (!stage) return;
			try {
				stage.load(source.canvas);
			} catch (error) {
				recover(stage, error);
			}
		}

		function fireBurst(amount: number): void {
			burst = amount;
			nextBurstIn = nextWait();
			if (Math.random() < FLASH_CHANCE) {
				flashLeft = Math.random() < 0.5 ? 1 : 2;
			}
		}

		function tick(now: number): void {
			frame = requestAnimationFrame(tick);
			const dt = Math.min(0.1, (now - lastNow) / 1000);
			lastNow = now;

			nextBurstIn -= dt;
			if (nextBurstIn <= 0) fireBurst(0.55 + Math.random() * 0.45);
			burst = Math.max(0, burst - dt * BURST_DECAY);

			if (burst <= 0 && restSkip++ % 2 !== 0) return;

			if (!stage) return;
			const plan = planFrame({
				envelope: REST + burst * 0.5,
				bursting: burst > 0,
				flashing: flashLeft > 0,
				palette,
				width: W,
				height: H
			});
			try {
				stage.draw(plan);
			} catch (error) {
				return recover(stage, error);
			}
			flashLeft = Math.max(0, flashLeft - 1);
			ready = true;
		}

		function start(): void {
			if (frame || !stage || !gate.isActive()) return;
			lastNow = performance.now();
			restSkip = 0;
			frame = requestAnimationFrame(tick);
		}

		function stop(): void {
			if (!frame) return;
			cancelAnimationFrame(frame);
			frame = 0;
		}

		async function build(signal: AbortSignal): Promise<void> {
			const { createPortrait } = await import('#lib/shaders/portrait.js');
			signal.throwIfAborted();
			const version = toned;
			const built = await createPortrait({ source: source.canvas, force2d, createCanvas: freshCanvas, signal });
			if (signal.aborted) return built.dispose();
			stage = built;
			built.lost.addEventListener('abort', () => recover(built), { once: true, signal });
			if (built.lost.aborted) return recover(built);
			if (toned !== version) loadSource();
			start();
		}

		function mountStage(): void {
			if (!decoded || sourceLost) return;
			const attempt = new AbortController();
			building = attempt;
			build(attempt.signal).catch((error) => {
				if (import.meta.env.DEV && !attempt.signal.aborted) console.warn('Portrait renderer unavailable', error);
			});
		}

		function dropStage(): void {
			building?.abort();
			stop();
			stage?.dispose();
			stage = undefined;
		}

		function recover(lost: Stage, error?: unknown): void {
			if (stage !== lost) return;
			if (import.meta.env.DEV && error) console.warn('Portrait renderer stopped', error);
			dropStage();
			ready = false;
			if (lost.backend !== 'webgpu') return;
			force2d = true;
			mountStage();
		}

		function onSourceLost(): void {
			sourceLost = true;
			dropStage();
			ready = false;
		}

		function onSourceRestored(): void {
			sourceLost = false;
			paintSource();
			mountStage();
		}

		function onPointerEnter(): void {
			const now = performance.now();
			if (now < pointerArmedAt) return;
			pointerArmedAt = now + POINTER_COOLDOWN_MS;
			fireBurst(1);
		}

		function onTheme(): void {
			const next = currentTheme();
			if (next === theme) return;
			theme = next;
			palette = readPalette(root, source);
			paintSource();
			fireBurst(1);
		}

		const stopObservingSize = observePixelSize(root, () => {
			if (measure()) paintSource();
		});

		const gate = observeActive(root, (active) => (active ? start() : stop()), { threshold: 0 });
		const stopObservingTheme = observeTheme(onTheme);

		root.addEventListener('pointerenter', onPointerEnter, { passive: true });
		source.canvas.addEventListener('contextlost', onSourceLost, { signal });
		source.canvas.addEventListener('contextrestored', onSourceRestored, { signal });

		measure();

		void whenDecoded(photo).then((ok) => {
			if (signal.aborted || !ok) return;
			decoded = true;
			paintSource();
			mountStage();
		});

		return () => {
			lifetime.abort();
			dropStage();
			stopObservingSize();
			gate.dispose();
			stopObservingTheme();
			root.removeEventListener('pointerenter', onPointerEnter);
			releaseSurface(source);
		};
	});
</script>

<div
	class={['glitch-portrait', className]}
	bind:this={root}
	style:--tone-dark={toneFilter('dark')}
	style:--tone-light={toneFilter('light')}
>
	<img
		bind:this={photo}
		{src}
		{width}
		{height}
		alt=""
		fetchpriority="high"
	/>
	{#key attempt}
		<canvas class="canvas-host" class:ready bind:this={output} aria-hidden="true"></canvas>
	{/key}
</div>

<style>
	.glitch-portrait {
		position: relative;
		width: 100%;
		height: 100%;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 22%;
		filter: var(--tone-dark);
	}

	:global(:root[data-theme='light']) img {
		filter: var(--tone-light);
	}

	.canvas-host {
		width: 100%;
		height: 100%;
		display: block;
		position: absolute;
		inset: 0;
		overflow: hidden;
		opacity: 0;
		transition: opacity 600ms ease;
		pointer-events: none;
	}

	.canvas-host.ready {
		opacity: 1;
	}
</style>
