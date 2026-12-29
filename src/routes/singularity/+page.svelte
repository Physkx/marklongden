<script lang="ts">
	import { GALAXY_FIT, GREETING, createGrid, renderLayers, type Grid } from '#lib/ascii.js';
	import { onMount } from 'svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { singularitySeo } from '#lib/seo.js';
	import type { AsciiCompute, AsciiRaster } from '#lib/shaders/ascii-compute.js';
	import { createCpuLayers } from '#lib/shaders/ascii-cpu.js';
	import { advanceSoup, createSoup, inkSoup, scatterSoup, type Soup } from '#lib/soup.js';
	import { observeActive } from '#lib/viewport-gate.js';

	const SSR_COLS = 160;
	const SSR_ROWS = 72;

	let layers = $state.raw(renderLayers(createGrid(SSR_COLS, SSR_ROWS), 0));

	const FPS = 24;

	const MAX_CELLS = 50_000;
	const MIN_COLS = 24;
	const MIN_ROWS = 16;

	const INTRO_TIME = 0.8;

	const MAX_DELTA = 0.1;

	let container: HTMLElement;
	let stack: HTMLElement;
	let probe: HTMLElement;
	onMount(() => {
		let grid: Grid | null = null;
		let soup: Soup | null = null;
		let compute: AsciiCompute | null = null;
		let raster: AsciiRaster | null = null;
		let shadeOnCpu = renderLayers;
		let drawn = { time: 0, overlayScale: 0 };
		let cell = { width: 0, height: 0 };
		let pointer: { col: number; row: number } | null = null;
		let elapsed = 0;
		let sinceMount = 0;
		let lastFrame = 0;
		let sinceDraw = 0;
		let frame = 0;
		const lifetime = new AbortController();
		const { signal } = lifetime;

		const present = (next: string[], backend: 'webgpu' | 'cpu') => {
			layers = next;
			stack.dataset.backend = backend;
		};

		const presentFromCpu = () => {
			if (!grid || !soup) return;
			present(shadeOnCpu(grid, drawn.time, soup.ink, drawn.overlayScale), 'cpu');
		};

		const loadCpuShader = () => {
			if (shadeOnCpu === renderLayers) shadeOnCpu = createCpuLayers(signal);
		};

		const detachRaster = () => {
			raster?.dispose();
			raster = null;
		};

		const useCpu = () => {
			detachRaster();
			compute?.dispose();
			compute = null;
			loadCpuShader();
			presentFromCpu();
		};

		const attachRaster = () => {
			detachRaster();
			if (!compute || !grid || !soup) return;
			try {
				raster = compute.createRaster(grid, (next) => present(next, 'webgpu'));
				raster.draw({ ...drawn, overlay: soup.ink });
			} catch (error) {
				if (import.meta.env.DEV) console.warn('Character grid unavailable', error);
				useCpu();
			}
		};

		const draw = () => {
			if (!soup) return;
			drawn = { time: elapsed, overlayScale: Math.min(1, sinceMount / INTRO_TIME) };
			const overlay = inkSoup(soup);
			if (raster) raster.draw({ ...drawn, overlay });
			else presentFromCpu();
		};

		const measure = (): { width: number; height: number } => {
			const rect = probe.getBoundingClientRect();
			return { width: rect.width / 100, height: rect.height / 10 };
		};

		const rebuild = () => {
			container.style.removeProperty('--field-font');
			cell = measure();
			if (!(cell.width > 0) || !(cell.height > 0)) return;

			let cols = Math.max(MIN_COLS, Math.floor(container.clientWidth / cell.width));
			let rows = Math.max(MIN_ROWS, Math.floor(container.clientHeight / cell.height));

			for (let pass = 0; pass < 3 && cols * rows > MAX_CELLS; pass++) {
				const factor = Math.sqrt((cols * rows) / MAX_CELLS);
				const size = parseFloat(getComputedStyle(probe).fontSize);
				container.style.setProperty('--field-font', `${(size * factor).toFixed(2)}px`);
				cell = measure();
				cols = Math.max(MIN_COLS, Math.floor(container.clientWidth / cell.width));
				rows = Math.max(MIN_ROWS, Math.floor(container.clientHeight / cell.height));
			}

			stack.style.width = `${cols * cell.width}px`;
			stack.style.height = `${rows * cell.height}px`;

			const aspect = cell.height / cell.width;
			if (
				grid &&
				grid.cols === cols &&
				grid.rows === rows &&
				Math.abs(grid.cellAspect - aspect) <= 0.001
			) {
				return;
			}

			detachRaster();
			grid = createGrid(cols, rows, aspect);
			soup = createSoup(cols, rows, grid.dead);
			sinceMount = 0;
			draw();
			attachRaster();
		};

		const tick = (now: number) => {
			frame = requestAnimationFrame(tick);
			if (!grid || !soup) return;

			const dt = Math.min((now - lastFrame) / 1000, MAX_DELTA);
			lastFrame = now;
			elapsed += dt;

			if (pointer) {
				scatterSoup(soup, pointer.col, pointer.row);
				pointer = null;
			}

			advanceSoup(soup, dt);
			sinceMount += dt;

			sinceDraw += dt;
			if (sinceDraw < 1 / FPS) return;
			sinceDraw = 0;
			draw();
		};

		const start = () => {
			if (frame) return;
			lastFrame = performance.now();
			frame = requestAnimationFrame(tick);
		};

		const stop = () => {
			if (!frame) return;
			cancelAnimationFrame(frame);
			frame = 0;
		};

		const onPointer = (event: PointerEvent) => {
			if (!cell.width || !cell.height || !grid) return;
			const rect = stack.getBoundingClientRect();
			const col = Math.floor((event.clientX - rect.left) / cell.width);
			const row = Math.floor((event.clientY - rect.top) / cell.height);
			if (col < 0 || col >= grid.cols || row < 0 || row >= grid.rows) return;
			pointer = { col, row };
		};

		const onPointerClear = () => {
			pointer = null;
		};

		const gate = observeActive(null, (active) => (active ? start() : stop()));

		const resizeObserver = new ResizeObserver(rebuild);
		resizeObserver.observe(container);

		rebuild();
		if (gate.isActive()) start();

		document.fonts.ready.then(() => {
			if (!signal.aborted) rebuild();
		});

		async function enableCompute() {
			const { createAsciiCompute } = await import('#lib/shaders/ascii-compute.js');
			if (signal.aborted) return;
			const built = await createAsciiCompute(signal);
			if (signal.aborted) return built?.dispose();
			if (!built || built.lost.aborted) {
				built?.dispose();
				return loadCpuShader();
			}
			compute = built;
			built.lost.addEventListener('abort', useCpu, { once: true, signal });
			attachRaster();
		}

		if (navigator.gpu && !new URLSearchParams(location.search).has('webgl')) {
			void enableCompute().catch((error) => {
				if (signal.aborted) return;
				if (import.meta.env.DEV) console.warn('Character compute unavailable', error);
				loadCpuShader();
			});
		} else {
			loadCpuShader();
		}

		container.addEventListener('pointermove', onPointer, { passive: true });
		container.addEventListener('pointerdown', onPointer, { passive: true });
		container.addEventListener('pointerleave', onPointerClear, { passive: true });
		container.addEventListener('pointercancel', onPointerClear, { passive: true });

		return () => {
			lifetime.abort();
			stop();
			resizeObserver.disconnect();
			gate.dispose();
			detachRaster();
			compute?.dispose();
			compute = null;
			container.removeEventListener('pointermove', onPointer);
			container.removeEventListener('pointerdown', onPointer);
			container.removeEventListener('pointerleave', onPointerClear);
			container.removeEventListener('pointercancel', onPointerClear);
		};
	});
</script>

<SeoHead seo={singularitySeo} />

<main>
	<h1 class="sr-only">Singularity</h1>
	<div
		class="field"
		data-force-dark
		style:--galaxy-fit={GALAXY_FIT}
		style:--field-font="calc(min(100vw, 100svh) / {SSR_ROWS})"
		bind:this={container}
	>
		<div class="layer probe" aria-hidden="true" translate="no" bind:this={probe}></div>
		<div class="stack" data-ascii-stack translate="no" style:width="{SSR_COLS}ch" bind:this={stack}>
			{#each layers as layer, i (i)}
				<div class="layer" style:color="var(--dither-{i + 1})" data-ascii-layer aria-hidden="true">{layer}</div>
			{/each}
		</div>
		<div class="greeting">{GREETING}</div>
	</div>
</main>

<style>
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}

	.field {
		position: relative;
		display: grid;
		grid-template-columns: 100%;
		place-items: center;
		width: 100%;
		height: 100svh;
		overflow: hidden;
		background: var(--bg);
		cursor: crosshair;
		touch-action: none;
	}

	.probe {
		position: absolute;
		visibility: hidden;
		width: 100ch;
		height: 10lh;
	}

	.stack {
		position: relative;
		display: grid;
	}

	.stack,
	.layer {
		font-family: var(--mono);
		font-size: var(--field-font, clamp(8px, 0.7vw, 12px));
	}

	.layer {
		grid-area: 1 / 1;
		justify-self: start;
		align-self: start;
		margin: 0;
		line-height: 1;
		white-space: pre;
		font-variant-ligatures: none;
		user-select: none;
		transform: translateZ(0);
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	.greeting {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		--dock-clearance: 6.75rem;
		top: min(
			calc(50% + var(--galaxy-fit) * min(50vw, 50svh) + 1.25rem),
			calc(100% - var(--dock-clearance))
		);
		font-family: var(--mono);
		font-size: clamp(11px, 1vw, 15px);
		line-height: 1;
		white-space: nowrap;
		color: var(--fg-strong);
		background: var(--bg);
		padding: 0.55rem 0.95rem 0.5rem;
		pointer-events: none;
	}
</style>
