<script module lang="ts">
	import type { PacketName } from '#lib/life.js';

	export type GardenStats = {
		generation: number;
		population: number;
		running: boolean;
		zoom?: number;
	};
	export type GardenController = {
		toggle(): void;
		reset(): void;
		sow(packet: PacketName): void;
		setTempo(gps: number): void;
		zoomBy(factor: number): void;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { createLifeBoard } from '#lib/life-browser.js';
	import { readRamp } from '#lib/shaders/palette.js';
	import { CELL, LEVELS } from '#lib/dither.js';
	import { observePixelSize } from '#lib/pixel-size.js';
	import { observeTheme } from '#lib/theme.js';
	import { observeActive } from '#lib/viewport-gate.js';
	import {
		DISSOLVE_TIME,
		WORLD_COLS,
		WORLD_ROWS,
		anchorCamera,
		bloomKernel,
		clampCamera,
		createBoard,
		easeBoard,
		fitScale,
		plant,
		quantise,
		renderBloomField,
		renderDensityField,
		resizeBoard,
		scatter,
		seedFrom,
		snapEnteredTone,
		sow,
		stepBoard,
		toggle,
		zoomAbout,
		type Board,
		type CellWindow,
		type DensityBins,
		type GardenSeed,
		type Kernel,
		type Surface
	} from '#lib/life.js';
	import { attachCameraInput, type LifeCell } from '#lib/attachments/life-camera-input.js';
	import type { Flow as GlFlow } from '#lib/shaders/life-flow-webgl2.js';
	import type { Flow as GpuFlow } from '#lib/shaders/life-flow-webgpu.js';
	import RendererCanvas from './RendererCanvas.svelte';

	type Flow = GpuFlow | GlFlow;

	const DRAW_FPS = 30;
	const DRAW_INTERVAL = 1 / DRAW_FPS;
	const ZOOM_ANIM_TAU = 0.12;
	const KERNEL_EPS = 1e-4;
	const GPU_WAIT_MS = 5000;

	function spanFor(width: number): number {
		if (width >= 1200) return 6;
		if (width >= 600) return 4;
		return 3;
	}
	let { seed, onStats, onController, onInteract }: {
		seed: GardenSeed;
		onStats: (stats: GardenStats) => void;
		onController: (controller: GardenController | null) => void;
		onInteract: () => void;
	} = $props();
	let container: HTMLElement;
	let canvas: HTMLCanvasElement;
	let overlay: RendererCanvas;
	let flowing = $state(false);
	let dithered = $state(false);

	onMount(() => {
		const coarse = matchMedia('(pointer: coarse) and (hover: none)').matches;
		const cameraEnabled = !coarse;
		const initialSeed = seed;
		let activePacket: PacketName = initialSeed === 'soup' ? 'acorn' : initialSeed.packet;
		let gps = 8;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const lifetime = new AbortController();
		const { signal } = lifetime;
		const forceWebGL = new URLSearchParams(location.search).has('webgl');

		let board: Board | null = null;
		let flow: Flow | null = null;
		let recovered = false;
		let stale = true;
		let gridW = 0;
		let gridH = 0;
		let kernel: Kernel = bloomKernel(1);
		let kernelAt = 1;
		let surface: Surface = { field: new Float32Array(0), gridW: 0, gridH: 0 };
		let bins: DensityBins = { inkSum: new Float32Array(0), count: new Uint32Array(0) };
		let image: ImageData | null = null;
		const stops = new Uint8Array(LEVELS * 3);

		let running = true;
		let acc = 0;
		let last = 0;
		let frame = 0;
		let dissolveElapsed = 0;
		let lastDraw = 0;
		let lastEase = 0;
		let easeAcc = 0;

		let scale = 6;
		let targetScale = 6;
		let viewLeft = 0;
		let viewTop = 0;
		let defaultScale = 0;
		let prevWindow: CellWindow = { col0: 0, row0: 0, col1: 0, row1: 0 };
		let windowSeeded = false;

		let pointerCol = -1;
		let pointerRow = -1;
		let pointerFresh = false;
		let planting = false;
		let lastPlanted = -1;
		let lastScatter = 0;

		const report = () => {
			if (!board) return;
			onStats({
				generation: board.generations,
				population: board.population,
				running,
				...(cameraEnabled && defaultScale > 0
					? { zoom: Math.min(1, scale / defaultScale) }
					: {})
			});
		};

		const readStops = () => {
			const ramp = readRamp(container);
			for (let i = 0; i < LEVELS; i++) {
				const [r, g, b] = ramp.bytes[i];
				stops[i * 3] = r;
				stops[i * 3 + 1] = g;
				stops[i * 3 + 2] = b;
			}
			flow?.setInk(ramp);
			stale = true;
		};
		readStops();
		const stopTheme = observeTheme(readStops);

		const centreAt = (nextScale: number) =>
			clampCamera(
				WORLD_COLS / 2 - gridW / (2 * nextScale),
				WORLD_ROWS / 2 - gridH / (2 * nextScale),
				nextScale,
				gridW,
				gridH,
				defaultScale
			);

		const capScale = () => Math.max(defaultScale, fitScale(gridW, gridH));

		const windowFor = (nextScale: number): CellWindow => {
			const radius = nextScale >= 1 ? kernel.radius : 0;
			const margin = Math.ceil(radius / nextScale) + 1;
			return {
				col0: Math.max(0, Math.floor(viewLeft) - margin),
				row0: Math.max(0, Math.floor(viewTop) - margin),
				col1: Math.min(WORLD_COLS, Math.ceil(viewLeft + gridW / nextScale) + margin),
				row1: Math.min(WORLD_ROWS, Math.ceil(viewTop + gridH / nextScale) + margin)
			};
		};

		const applyCamera = (
			nextScale: number,
			nextLeft: number,
			nextTop: number,
			immediate: boolean
		) => {
			if (
				nextScale !== scale ||
				nextLeft !== viewLeft ||
				nextTop !== viewTop ||
				(immediate && nextScale !== targetScale)
			) {
				stale = true;
			}
			scale = nextScale;
			viewLeft = nextLeft;
			viewTop = nextTop;
			if (immediate) targetScale = nextScale;
		};

		const recentre = () => {
			const cam = centreAt(defaultScale);
			applyCamera(cam.scale, cam.viewLeft, cam.viewTop, true);
			kernel = bloomKernel(Math.max(1, scale));
			kernelAt = scale;
			prevWindow = windowFor(scale);
			windowSeeded = true;
		};

		const allocateSurface = (nextW: number, nextH: number) => {
			gridW = nextW;
			gridH = nextH;
			const n = gridW * gridH;
			surface = { field: new Float32Array(n), gridW, gridH };
			if (cameraEnabled) bins = { inkSum: new Float32Array(n), count: new Uint32Array(n) };
			image = ctx.createImageData(gridW, gridH);
			for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255;
			canvas.width = gridW;
			canvas.height = gridH;
			canvas.style.width = `${gridW * CELL}px`;
			canvas.style.height = `${gridH * CELL}px`;
			stale = true;
		};

		const measureClassic = (W: number, H: number) => {
			const span = spanFor(W);
			const cols = Math.ceil(Math.ceil(W / CELL) / span);
			const rows = Math.ceil(Math.ceil(H / CELL) / span);

			if (!board) {
				board = createBoard(cols, rows, { seed: initialSeed === 'soup' });
				if (initialSeed !== 'soup') seedFrom(board, initialSeed);
				report();
			} else if (board.cols !== cols || board.rows !== rows) {
				resizeBoard(board, cols, rows);
				report();
			}

			if (span !== scale || cols * span !== gridW || rows * span !== gridH) {
				scale = span;
				targetScale = span;
				allocateSurface(cols * span, rows * span);
			}
		};

		const measureCamera = (W: number, H: number) => {
			if (!board) {
				board = createLifeBoard(WORLD_COLS, WORLD_ROWS, { seed: false });
				seedFrom(board, initialSeed);
				report();
			}

			const nextW = Math.ceil(W / CELL);
			const nextH = Math.ceil(H / CELL);
			if (nextW !== gridW || nextH !== gridH) allocateSurface(nextW, nextH);

			const nextDefault = spanFor(W);
			let nextScale = scale;
			let nextTarget = targetScale;
			if (windowSeeded && defaultScale > 0 && nextDefault !== defaultScale) {
				nextScale = (scale / defaultScale) * nextDefault;
				nextTarget = (targetScale / defaultScale) * nextDefault;
			}
			defaultScale = nextDefault;
			const fit = fitScale(gridW, gridH);
			const maxS = capScale();

			if (!windowSeeded) {
				recentre();
			} else {
				nextScale = Math.min(maxS, Math.max(fit, nextScale));
				targetScale = Math.min(maxS, Math.max(fit, nextTarget));
				const cam = clampCamera(viewLeft, viewTop, nextScale, gridW, gridH, defaultScale);
				applyCamera(cam.scale, cam.viewLeft, cam.viewTop, false);
			}

			stale = true;
			report();
		};

		const measure = () => {
			const W = container.clientWidth;
			const H = container.clientHeight;
			if (W <= 0 || H <= 0) return;
			if (flow) {
				try {
					flow.resize(W, H, devicePixelRatio);
				} catch (error) {
					loseFlow(flow, error);
				}
			}
			if (cameraEnabled) measureCamera(W, H);
			else measureClassic(W, H);
		};

		const paintPixels = () => {
			if (!image) return;
			const { field } = surface;
			const px = image.data;
			let o = 0;
			for (let gy = 0; gy < gridH; gy++) {
				const row = gy * gridW;
				for (let gx = 0; gx < gridW; gx++) {
					const ink = Math.min(1, field[row + gx]);
					const index = quantise(ink, gx, gy);
					const s = index * 3;
					px[o] = stops[s];
					px[o + 1] = stops[s + 1];
					px[o + 2] = stops[s + 2];
					o += 4;
				}
			}
			ctx.putImageData(image, 0, 0);
		};

		const draw = () => {
			if (!board || !image) return;
			const camera = { scale, viewLeft, viewTop };
			if (scale < 1) {
				renderDensityField(surface, bins, board, windowFor(scale), camera);
			} else {
				if (Math.abs(scale - kernelAt) > KERNEL_EPS) {
					kernel = bloomKernel(scale);
					kernelAt = scale;
				}
				const win = cameraEnabled
					? windowFor(scale)
					: { col0: 0, row0: 0, col1: board.cols, row1: board.rows };
				renderBloomField(surface, board, win, camera, kernel, !cameraEnabled);
			}
			paintPixels();
		};

		const cellAt = (event: PointerEvent): LifeCell | null => {
			const rect = canvas.getBoundingClientRect();
			if (!rect.width || !rect.height || !board) return null;
			const col = Math.floor(viewLeft + (event.clientX - rect.left) / CELL / scale);
			const row = Math.floor(viewTop + (event.clientY - rect.top) / CELL / scale);
			if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) return null;
			return { col, row };
		};

		const plantCell = (cell: LifeCell) => {
			if (!board) return;
			plant(board, cell.col, cell.row);
			flow?.plant(cell.col, cell.row);
			lastPlanted = cell.row * board.cols + cell.col;
			report();
		};

		const toggleCell = (cell: LifeCell) => {
			if (!board) return;
			toggle(board, cell.col, cell.row);
			flow?.plant(cell.col, cell.row);
			report();
		};

		const startStroke = (cell: LifeCell | null) => {
			planting = true;
			if (!cell || !board) return;
			toggleCell(cell);
			lastPlanted = cell.row * board.cols + cell.col;
		};

		const endStroke = () => {
			planting = false;
			lastPlanted = -1;
		};

		const hover = (event: PointerEvent) => {
			flow?.point(event.offsetX, event.offsetY, event.timeStamp);
			const cell = cellAt(event);
			if (!cell || !board) return;
			const index = cell.row * board.cols + cell.col;
			if (index !== pointerRow * board.cols + pointerCol) {
				pointerCol = cell.col;
				pointerRow = cell.row;
				pointerFresh = true;
			}
			if (planting && index !== lastPlanted) plantCell(cell);
		};

		const zoomAround = (
			worldX: number,
			worldY: number,
			ditherX: number,
			ditherY: number,
			nextScale: number
		) => {
			if (!board) return;
			const cam = anchorCamera(worldX, worldY, ditherX, ditherY, nextScale, gridW, gridH, defaultScale);
			const held = cam.scale === scale;
			applyCamera(cam.scale, held ? viewLeft : cam.viewLeft, held ? viewTop : cam.viewTop, true);
			report();
		};

		canvas.addEventListener(
			'pointerleave',
			() => {
				flow?.lift();
				pointerFresh = false;
				pointerCol = -1;
				pointerRow = -1;
			},
			{ signal }
		);

		const cameraInput = cameraEnabled
			? attachCameraInput(
					{
						canvas,
						cellAt,
						hover,
						startStroke,
						endStroke,
						plant: plantCell,
						toggle: toggleCell,
						planted: () => lastPlanted >= 0,
						view: () => ({ scale, viewLeft, viewTop }),
						zoomAround
					},
					signal
				)
			: null;

		if (!cameraEnabled) {
			canvas.addEventListener('pointermove', hover, { signal });
			canvas.addEventListener(
				'pointerdown',
				(event) => {
					if (!board) return;
					canvas.setPointerCapture(event.pointerId);
					startStroke(cellAt(event));
				},
				{ signal }
			);
			for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
				canvas.addEventListener(type, endStroke, { signal });
			}
		}

		const tick = (now: number) => {
			frame = requestAnimationFrame(tick);
			if (!board) return;
			const elapsed = (now - last) / 1000;
			const dt = Math.min(elapsed, 1 / gps);
			last = now;

			if (cameraEnabled && scale !== targetScale) {
				const k = 1 - Math.exp(-dt / ZOOM_ANIM_TAU);
				let next = scale + (targetScale - scale) * k;
				if (Math.abs(next - targetScale) < 1e-4) next = targetScale;
				const cam = zoomAbout(
					viewLeft,
					viewTop,
					scale,
					next,
					gridW / 2,
					gridH / 2,
					gridW,
					gridH,
					defaultScale
				);
				applyCamera(cam.scale, cam.viewLeft, cam.viewTop, false);
				report();
			}

			if (
				pointerFresh &&
				!planting &&
				!cameraInput?.busy() &&
				pointerCol >= 0 &&
				now - lastScatter >= 1000 / gps
			) {
				scatter(board, pointerCol, pointerRow);
				flow?.plant(pointerCol, pointerRow);
				pointerFresh = false;
				lastScatter = now;
				report();
			}

			if (board.dissolving) {
				dissolveElapsed += dt;
				if (dissolveElapsed >= DISSOLVE_TIME) {
					seedFrom(board, initialSeed);
					dissolveElapsed = 0;
					report();
				}
			} else if (running) {
				acc += dt;
				while (acc >= 1 / gps) {
					acc -= 1 / gps;
					const over = stepBoard(board);
					report();
					if (over) {
						board.dissolving = true;
						dissolveElapsed = 0;
						break;
					}
				}
			}

			if (flow) {
				const current = flow;
				try {
					if (board.dirty) current.upload(board);
					board.dirty = false;
					const keepingUp = current.render(elapsed, { left: viewLeft, top: viewTop, cellPx: scale * CELL });
					if (!keepingUp && !forceWebGL) {
						recovered = true;
						loseFlow(current);
					}
				} catch (error) {
					loseFlow(current, error);
				}
				return;
			}
			if (!dithered) return;

			if (cameraEnabled) {
				easeAcc += dt;
				if (now - lastEase >= DRAW_INTERVAL * 1000) {
					const win = windowFor(scale);
					if (windowSeeded) snapEnteredTone(board, prevWindow, win);
					easeBoard(board, easeAcc, win);
					prevWindow = win;
					windowSeeded = true;
					easeAcc = 0;
					lastEase = now;
				}
			} else {
				easeBoard(board, dt);
			}

			if ((board.dirty || stale) && now - lastDraw >= DRAW_INTERVAL * 1000) {
				draw();
				board.dirty = false;
				stale = false;
				lastDraw = now;
			}
		};

		const start = () => {
			if (frame) return;
			last = performance.now();
			frame = requestAnimationFrame(tick);
		};

		const stop = () => {
			cancelAnimationFrame(frame);
			frame = 0;
		};

		const loseFlow = (lost: Flow, error?: unknown) => {
			if (flow !== lost) return;
			if (import.meta.env.DEV && error) console.warn('Life renderer stopped', error);
			flow = null;
			flowing = false;
			delete container.dataset.backend;
			overlay.clear();
			lost.dispose();
			prevWindow = { col0: 0, row0: 0, col1: 0, row1: 0 };
			stale = true;
			if (recovered) dithered = true;
			else void buildFlow(true);
			recovered = true;
		};

		const createCanvas = () => overlay.create();

		const openGpuFlow = async (): Promise<Flow | null> => {
			if (!navigator.gpu) return null;
			try {
				const { createFlow } = await import('#lib/shaders/life-flow-webgpu.js');
				return await createFlow({ signal, createCanvas });
			} catch (error) {
				signal.throwIfAborted();
				if (import.meta.env.DEV) console.warn('Life WebGPU unavailable', error);
				return null;
			}
		};

		const openGlFlow = async (): Promise<Flow> => {
			const { createFlow } = await import('#lib/shaders/life-flow-webgl2.js');
			signal.throwIfAborted();
			return createFlow({ allowSoftware: forceWebGL, signal, createCanvas });
		};

		async function buildFlow(webgl: boolean) {
			const overdue = setTimeout(() => (dithered = true), GPU_WAIT_MS);
			try {
				const built = (webgl ? null : await openGpuFlow()) ?? (await openGlFlow());
				if (signal.aborted) return built.dispose();
				flow = built;
				built.lost.addEventListener('abort', () => loseFlow(built), { once: true, signal });
				if (built.lost.aborted) return loseFlow(built);
				built.setInk(readRamp(container));
				measure();
				if (flow !== built) return;
				if (board) board.dirty = true;
				container.dataset.backend = built.backend;
				flowing = true;
			} catch (error) {
				if (signal.aborted) return;
				if (flow) return loseFlow(flow, error);
				overlay.clear();
				dithered = true;
				if (import.meta.env.DEV) console.warn('Life flow unavailable', error);
			} finally {
				clearTimeout(overdue);
			}
		}

		const controller: GardenController = {
			toggle() {
				running = !running;
				report();
			},
			reset() {
				if (!board) return;
				seedFrom(board, { packet: activePacket });
				dissolveElapsed = 0;
				running = true;
				report();
			},
			sow(packet) {
				if (!board) return;
				activePacket = packet;
				sow(board, packet);
				dissolveElapsed = 0;
				running = true;
				report();
			},
			setTempo(next) {
				gps = Math.min(20, Math.max(2, next));
				acc = 0;
			},
			zoomBy(factor) {
				if (!cameraEnabled || !board || defaultScale === 0) return;
				const cam = zoomAbout(
					viewLeft,
					viewTop,
					scale,
					targetScale * factor,
					gridW / 2,
					gridH / 2,
					gridW,
					gridH,
					defaultScale
				);
				targetScale = cam.scale;
				stale = true;
				report();
			}
		};

		onController(controller);

		const stopObservingSize = observePixelSize(container, measure);
		measure();

		const activity = observeActive(container, (active) => {
			if (active) start();
			else stop();
		});
		if (activity.isActive()) start();
		void buildFlow(forceWebGL);

		return () => {
			stop();
			activity.dispose();
			stopObservingSize();
			stopTheme();
			lifetime.abort();
			flow?.dispose();
			onController(null);
		};
	});
</script>

<div class="bed" aria-hidden="true" bind:this={container} onpointerdown={onInteract} onwheel={onInteract}>
	<canvas class:dithered bind:this={canvas}></canvas>
	<div class={['flow', flowing && 'flowing']}>
		<RendererCanvas bind:this={overlay} />
	</div>
</div>

<style>
	.bed {
		position: absolute;
		inset: 0;
		overflow: hidden;
		cursor: crosshair;
		touch-action: none;
	}

	canvas {
		display: block;
		image-rendering: pixelated;
		opacity: 0;
	}

	.dithered {
		opacity: 1;
	}

	.flow {
		position: absolute;
		inset: 0;
		opacity: 0;
		pointer-events: none;
	}

	.flowing {
		opacity: 1;
		transition: opacity 500ms var(--ease-out);
	}

	.flow :global(canvas) {
		width: 100%;
		height: 100%;
	}
</style>
