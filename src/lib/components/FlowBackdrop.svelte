<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import RendererCanvas from './RendererCanvas.svelte';
	import type { FlowBacking, FlowRenderer } from '#lib/shaders/flow-types.js';
	import { currentTheme, observeTheme } from '#lib/theme.js';

	let { backdrop = $bindable(null) }: { backdrop?: FlowBacking | null } = $props();

	let theme = $state<'dark' | 'light'>('dark');
	let ready = $state(false);

	onMount(() => {
		const sync = () => {
			theme = currentTheme();
		};
		sync();
		return observeTheme(sync);
	});

	const excluded = $derived(
		page.url.pathname === '/observatory' ||
		page.url.pathname === '/aeon' ||
		page.url.pathname === '/contraction' ||
		page.url.pathname === '/oldest-machine' ||
		page.url.pathname.startsWith('/singularity') ||
		page.url.pathname.startsWith('/game-of-life')
	);

	const isHome = $derived(page.url.pathname === '/');

	const active = $derived(!excluded && (theme === 'dark' || isHome));

	type FlowStage = FlowRenderer & FlowBacking &
		({ backend: 'webgpu'; lost: AbortSignal } | { backend: 'webgl2' });

	let surface: RendererCanvas | undefined = $state();

	function mountFlow(container: HTMLElement) {
		const lifetime = new AbortController();
		const { signal } = lifetime;
		const forceWebGL = new URLSearchParams(window.location.search).has('webgl');
		let raf = 0;
		let stage: FlowStage | null = null;
		let width = 1;
		let height = 1;
		let lastStepTime = 0;
		let accumulatedTimeMs = 0;

		let mouseX = 0.5;
		let mouseY = 0.5;
		let prevMouseX = 0.5;
		let prevMouseY = 0.5;
		let pendingX = 0.5;
		let pendingY = 0.5;
		let hasPointer = false;

		const onPointerMove = (event: PointerEvent) => {
			const rect = container.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;
			pendingX = (event.clientX - rect.left) / rect.width;
			pendingY = 1 - (event.clientY - rect.top) / rect.height;
			if (!hasPointer) {
				mouseX = pendingX;
				mouseY = pendingY;
				prevMouseX = pendingX;
				prevMouseY = pendingY;
				hasPointer = true;
			}
		};

		window.addEventListener('pointermove', onPointerMove, { passive: true, signal });

		const fit = (box: { width: number; height: number }) => {
			const nextWidth = Math.max(1, Math.floor(box.width));
			const nextHeight = Math.max(1, Math.floor(box.height));
			if (nextWidth === width && nextHeight === height) return;
			width = nextWidth;
			height = nextHeight;
			if (!stage) return;
			try {
				stage.resize(width, height);
			} catch (error) {
				fail(stage.backend === 'webgpu', error);
			}
		};

		const resizeObserver = new ResizeObserver(([entry]) => {
			if (entry) fit(entry.contentRect);
		});
		resizeObserver.observe(container);

		const createCanvas = () => {
			if (!surface) throw new Error('Flow canvas host unavailable');
			const canvas = surface.create();
			fit(container.getBoundingClientRect());
			canvas.width = width;
			canvas.height = height;
			return canvas;
		};

		const buildWebGpu = async (): Promise<FlowStage> => {
			const { createWebGpuFlowRenderer } = await import('#lib/shaders/flow-webgpu.js');
			return createWebGpuFlowRenderer(createCanvas, signal);
		};

		const buildWebGl2 = async (restored?: HTMLCanvasElement): Promise<FlowStage | null> => {
			const { createWebGl2FlowRenderer } = await import('#lib/shaders/flow-webgl2.js');
			signal.throwIfAborted();
			const canvas = restored ?? createCanvas();
			if (!restored) {
				canvas.addEventListener('webglcontextlost', (event) => {
					if (!canvas.isConnected) return;
					event.preventDefault();
					stop(true);
				}, { signal });
				canvas.addEventListener('webglcontextrestored', () => {
					if (canvas.isConnected) void start(false, canvas);
				}, { signal });
			}
			const renderer = createWebGl2FlowRenderer(canvas);
			if (!renderer) return null;
			canvas.dataset.backend = 'webgl2';
			return { ...renderer, canvas, backend: 'webgl2' };
		};

		const loop = (now: number) => {
			if (!stage) return;

			if (now - lastStepTime >= 16) {
				const dtMs = Math.min(100, Math.max(0, now - lastStepTime));
				lastStepTime = now;
				accumulatedTimeMs += dtMs;

				if (hasPointer) {
					prevMouseX = mouseX;
					prevMouseY = mouseY;
					mouseX = pendingX;
					mouseY = pendingY;
				}

				try {
					stage.render({
						width,
						height,
						timeMs: accumulatedTimeMs,
						dtMs,
						mouseX,
						mouseY,
						prevMouseX,
						prevMouseY
					});
				} catch (error) {
					fail(stage.backend === 'webgpu', error);
					return;
				}
			}

			raf = requestAnimationFrame(loop);
		};

		const stop = (restoring = false) => {
			cancelAnimationFrame(raf);
			ready = false;
			backdrop = null;
			if (!restoring) surface?.clear();
			stage?.dispose();
			stage = null;
		};

		function fail(webGpu: boolean, error: unknown) {
			if (signal.aborted) return;
			if (import.meta.env.DEV) console.warn(`Flow ${webGpu ? 'WebGPU' : 'WebGL2'} unavailable`, error);
			stop();
			if (webGpu) void start(false);
		}

		async function start(webGpu: boolean, restored?: HTMLCanvasElement) {
			try {
				const built = await (webGpu ? buildWebGpu() : buildWebGl2(restored));
				if (!built) return;
				if (signal.aborted) {
					built.dispose();
					return;
				}
				stage = built;
				if (built.backend === 'webgpu') {
					built.lost.throwIfAborted();
					built.lost.addEventListener('abort', () => {
						if (stage === built) fail(true, built.lost.reason);
					}, { once: true, signal });
				}
				built.resize(width, height);
				backdrop = { canvas: built.canvas, redraw: built.redraw };
				ready = true;
				lastStepTime = performance.now() - 16;
				raf = requestAnimationFrame(loop);
			} catch (error) {
				fail(webGpu, error);
			}
		}

		void start(!forceWebGL && Boolean(navigator.gpu));

		return () => {
			lifetime.abort();
			resizeObserver.disconnect();
			stop();
		};
	}
</script>

{#if active}
	<div class={['flow-backdrop', { home: isHome }]} aria-hidden="true" {@attach mountFlow}>
		<div class={['flow-canvas', { ready }]}>
			<RendererCanvas bind:this={surface} />
		</div>
	</div>
{/if}

<style>
	.flow-backdrop {
		position: fixed;
		inset: 0;
		width: 100vw;
		z-index: 0;
		pointer-events: none;
		overflow: hidden;
		background: #000000;
	}

	:global(:root[data-theme='light']) .flow-backdrop:not(.home) {
		display: none;
	}

	:global(:root:not([data-theme='light']):has(dialog.gallery.is-open)) .flow-backdrop {
		z-index: 100;
	}

	.flow-canvas {
		position: absolute;
		inset: 0;
		opacity: 0;
		transform: translateZ(0);
	}

	.flow-canvas.ready {
		opacity: 1;
		transition: opacity 600ms ease;
	}

	.flow-canvas :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}

	@media print {
		.flow-backdrop {
			display: none;
		}
	}
</style>
