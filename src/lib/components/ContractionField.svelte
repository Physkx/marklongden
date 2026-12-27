<script module lang="ts">
	import type { ContractionModeId } from '#lib/contraction/wasm.js';

	export type ContractionStats = {
		particles: number;
		grains: number;
		running: boolean;
		backend: 'webgpu' | 'webgl2' | null;
		mode: ContractionModeId;
		error: string | null;
	};

	export type ContractionController = {
		toggle(): void;
		reset(): void;
		setMode(mode: ContractionModeId): void;
		setCohesion(value: number): void;
		collapse(): void;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { createContractionStage } from '#lib/contraction/stage.js';
	import {
		PULSE_SLOTS,
		type ContractionPalette,
		type ContractionPulse,
		type ContractionViewport
	} from '#lib/contraction/types.js';
	import {
		CONTRACTION_MODES,
		DEFAULT_COHESION,
		MAX_PARTICLES,
		MIN_PARTICLES,
		PLATE_HEIGHT,
		PLATE_WIDTH,
		createContractionSim,
		loadContractionWasm,
		type ContractionHand,
		type ContractionSim
	} from '#lib/contraction/wasm.js';
	import { readRamp } from '#lib/shaders/palette.js';
	import { observeTheme } from '#lib/theme.js';
	import { observeActive } from '#lib/viewport-gate.js';
	import RendererCanvas from './RendererCanvas.svelte';

	const HOLD_MS = 160;
	const RETIRE_FADE = 32;
	const PULSE_DURATION = 2.4;
	const COLLAPSE_DURATION = 0.36;

	type Props = {
		mode?: ContractionModeId;
		cohesion?: number;
		onStats: (stats: ContractionStats) => void;
		onController: (controller: ContractionController | null) => void;
		onInteract?: () => void;
	};

	let {
		mode = 'contraction',
		cohesion = DEFAULT_COHESION,
		onStats,
		onController,
		onInteract
	}: Props = $props();

	let container: HTMLElement;
	let surface: RendererCanvas;
	let ready = $state(false);

	function modeCodeOf(id: ContractionModeId): number {
		return CONTRACTION_MODES.find((entry) => entry.id === id)?.code ?? 0;
	}

	function parseColor(value: string): [number, number, number] {
		const trimmed = value.trim();
		const hex6 = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(trimmed);
		if (hex6) return [parseInt(hex6[1], 16), parseInt(hex6[2], 16), parseInt(hex6[3], 16)];
		const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(trimmed);
		if (rgb) return [Math.round(+rgb[1]), Math.round(+rgb[2]), Math.round(+rgb[3])];
		return [246, 240, 228];
	}

	onMount(() => {
		const lifetime = new AbortController();
		const { signal } = lifetime;
		const forceWebGL = new URLSearchParams(window.location.search).has('webgl');

		let activeMode: ContractionModeId = mode;
		let activeCohesion = cohesion;
		let running = true;
		let sim: ContractionSim | null = null;
		let stage: Awaited<ReturnType<typeof createContractionStage>> | null = null;
		let viewport: ContractionViewport = { originX: 0, originY: 0, scale: 1 };
		let dpr = Math.min(2, window.devicePixelRatio || 1);

		const narrow = container.clientWidth < 640;
		const grainsPerDrop = narrow ? 2 : 5;
		const capacity = narrow ? 1024 : MAX_PARTICLES;
		let count = capacity;
		let target = capacity;
		let edge = capacity;

		let raf = 0;
		let lastNow = 0;
		let simTime = 0;
		let samples = 0;
		let missed = 0;
		let collapseRemaining = 0;
		let collapseBurst = false;
		let collapseX = PLATE_WIDTH * 0.5;
		let collapseY = PLATE_HEIGHT * 0.5;

		let pointerX = PLATE_WIDTH * 0.5;
		let pointerY = PLATE_HEIGHT * 0.5;
		let dx = 0;
		let dy = 0;
		let held = false;
		let pressedAt = 0;
		let pullSmooth = 0;
		let activePointerId: number | null = null;

		const pulses: ContractionPulse[] = Array.from({ length: PULSE_SLOTS }, () => ({
			x: 0,
			y: 0,
			age: -1,
			strength: 0
		}));
		let pulseCursor = 0;

		let palette: ContractionPalette = {
			stops: [
				[0, 0, 0],
				[80, 63, 36],
				[150, 118, 63],
				[201, 168, 106],
				[240, 220, 171]
			],
			highlight: [246, 240, 228],
			inverted: false
		};

		const syncPalette = () => {
			const ramp = readRamp(container);
			const fgStrong = getComputedStyle(container).getPropertyValue('--fg-strong');
			palette = {
				stops: ramp.bytes,
				highlight: parseColor(fgStrong),
				inverted: ramp.inverted
			};
			if (!running) drawFrame(0);
		};

		const emitStats = (error: string | null = null) => {
			onStats({
				particles: count,
				grains: count * grainsPerDrop,
				running,
				backend: stage?.backend ?? null,
				mode: activeMode,
				error
			});
		};

		const addPulse = (x: number, y: number, strength: number) => {
			pulses[pulseCursor] = { x, y, age: 0, strength };
			pulseCursor = (pulseCursor + 1) % PULSE_SLOTS;
		};

		const toPlate = (clientX: number, clientY: number): [number, number] => {
			const rect = container.getBoundingClientRect();
			const canvasX = (clientX - rect.left) * dpr;
			const canvasY = (clientY - rect.top) * dpr;
			return [
				(canvasX - viewport.originX) / Math.max(viewport.scale, 1e-4),
				(canvasY - viewport.originY) / Math.max(viewport.scale, 1e-4)
			];
		};

		const triggerSplash = (x: number, y: number, force = 20) => {
			if (!sim) return;
			sim.splash(count, x, y, force);
			addPulse(x, y, 1.0);
			onInteract?.();
		};

		const triggerCollapse = (x = PLATE_WIDTH * 0.5, y = PLATE_HEIGHT * 0.5) => {
			if (!sim) return;
			collapseX = Math.min(PLATE_WIDTH - 80, Math.max(80, x));
			collapseY = Math.min(PLATE_HEIGHT - 80, Math.max(80, y));
			collapseRemaining = COLLAPSE_DURATION;
			collapseBurst = true;
			addPulse(collapseX, collapseY, 1.25);
			onInteract?.();
		};

		const resizeStage = () => {
			if (!stage) return;
			dpr = Math.min(2, window.devicePixelRatio || 1);
			const width = Math.max(1, container.clientWidth);
			const height = Math.max(1, container.clientHeight);
			viewport = stage.resize(width, height, dpr, 'plate');
			if (!running) drawFrame(0);
		};

		const drawFrame = (dt: number) => {
			if (!sim || !stage) return;
			const start = performance.now();
			const pullGoal = held && performance.now() - pressedAt > HOLD_MS ? 1 : 0;
			const dtSeconds = dt / 60;
			pullSmooth += (pullGoal - pullSmooth) * (1 - Math.exp(-Math.max(dtSeconds, 0.016) * 14));

			for (let i = 0; i < PULSE_SLOTS; i++) {
				const pulse = pulses[i];
				if (pulse.age >= 0) {
					pulse.age += dtSeconds;
					if (pulse.age >= PULSE_DURATION) pulse.age = -1;
				}
			}

			if (dt > 0) {
				const modeCode = modeCodeOf(activeMode);
				if (collapseRemaining > 0) {
					collapseRemaining = Math.max(0, collapseRemaining - dtSeconds);
					sim.collapse(count, collapseX, collapseY, 5.5);
					if (collapseRemaining === 0 && collapseBurst) {
						collapseBurst = false;
						sim.splash(count, collapseX, collapseY, 26);
						addPulse(collapseX, collapseY, 1.35);
					}
				}
				const hand: ContractionHand = { x: pointerX, y: pointerY, dx, dy, pull: pullSmooth };
				sim.step(count, hand, simTime, dt, modeCode, activeCohesion);
				sim.stepGrains(count, dt);
				simTime += dtSeconds;
			}

			sim.rebuildSurface(count);
			stage.draw({
				surface: sim.surfaceView(),
				grains: sim.grainsView(count),
				grainCount: count * grainsPerDrop,
				retireStart: target * grainsPerDrop,
				retireEnd: edge * grainsPerDrop,
				retireFade: RETIRE_FADE * grainsPerDrop,
				time: simTime,
				mode: modeCodeOf(activeMode),
				cohesion: activeCohesion,
				pullStrength: pullSmooth,
				pointerPlateX: pointerX,
				pointerPlateY: pointerY,
				pulses,
				palette
			});
			dx = 0;
			dy = 0;
			return performance.now() - start;
		};

		const loop = (now: number) => {
			raf = 0;
			if (!running || !stage || !sim || !gate.isActive()) {
				lastNow = 0;
				return;
			}
			const elapsed = lastNow ? Math.max(0, now - lastNow) : 1000 / 60;
			lastNow = Math.max(lastNow, now);
			const dt = Math.min(0.7, elapsed * 0.033);
			edge = Math.max(target, edge - 4);
			count = Math.min(count, edge);
			try {
				const cost = drawFrame(dt) ?? 0;
				if (elapsed > 24 || cost > 12) missed++;
				samples++;
				if (samples === 30) {
					if (missed > 8 && count === target && target > MIN_PARTICLES) {
						target = Math.max(MIN_PARTICLES, Math.floor(count * 0.75));
						edge = count + RETIRE_FADE;
						emitStats();
					}
					samples = 0;
					missed = 0;
				}
			} catch (error) {
				handleStageLoss(error);
				return;
			}
			raf = requestAnimationFrame(loop);
		};

		const startLoop = () => {
			if (!running || raf || !stage || !sim || !gate.isActive()) return;
			lastNow = 0;
			raf = requestAnimationFrame(loop);
		};

		const stopLoop = () => {
			cancelAnimationFrame(raf);
			raf = 0;
			lastNow = 0;
		};

		const releasePointer = () => {
			held = false;
			activePointerId = null;
			dx = 0;
			dy = 0;
		};

		const onPointerMove = (event: PointerEvent) => {
			if (!event.isPrimary) return;
			const [u, v] = toPlate(event.clientX, event.clientY);
			dx = Math.max(-42, Math.min(42, dx + u - pointerX));
			dy = Math.max(-42, Math.min(42, dy + v - pointerY));
			pointerX = u;
			pointerY = v;
		};

		const onPointerDown = (event: PointerEvent) => {
			if (!event.isPrimary || event.button !== 0) return;
			const [u, v] = toPlate(event.clientX, event.clientY);
			pointerX = u;
			pointerY = v;
			held = true;
			pressedAt = performance.now();
			activePointerId = event.pointerId;
			try {
				container.setPointerCapture(event.pointerId);
			} catch {
				activePointerId = null;
			}
			if (event.pointerType !== 'touch') triggerSplash(u, v, 20);
		};

		const onPointerUp = (event: PointerEvent) => {
			if (activePointerId !== null && event.pointerId !== activePointerId) return;
			if (event.pointerType === 'touch' && held && performance.now() - pressedAt < HOLD_MS) {
				triggerSplash(pointerX, pointerY, 20);
			}
			releasePointer();
		};

		const onDoubleClick = (event: MouseEvent) => {
			const [u, v] = toPlate(event.clientX, event.clientY);
			triggerCollapse(u, v);
		};

		const onKeydown = (event: KeyboardEvent) => {
			const targetEl = event.target;
			if (
				targetEl instanceof HTMLElement &&
				(targetEl.tagName === 'INPUT' || targetEl.tagName === 'TEXTAREA' || targetEl.isContentEditable)
			) {
				return;
			}
			if (event.ctrlKey || event.metaKey || event.altKey) return;
			if (event.key.startsWith('Arrow')) {
				dx = event.key === 'ArrowLeft' ? -36 : event.key === 'ArrowRight' ? 36 : 0;
				dy = event.key === 'ArrowUp' ? -36 : event.key === 'ArrowDown' ? 36 : 0;
				pointerX = Math.max(40, Math.min(PLATE_WIDTH - 40, pointerX + dx));
				pointerY = Math.max(40, Math.min(PLATE_HEIGHT - 40, pointerY + dy));
				event.preventDefault();
				onInteract?.();
			}
		};

		let recovered = false;

		function handleStageLoss(error: unknown) {
			if (signal.aborted) return;
			if (import.meta.env.DEV) console.warn('Contraction stage lost', error);
			stopLoop();
			stage?.dispose();
			stage = null;
			surface?.clear();
			ready = false;
			if (!recovered) {
				recovered = true;
				void mountStage(true);
			} else {
				emitStats('WebGPU and WebGL2 are unavailable in this browser.');
			}
		}

		async function mountStage(webglOnly: boolean) {
			if (!sim || signal.aborted) return;
			try {
				const built = await createContractionStage(
					webglOnly,
					sim.gridWidth,
					sim.gridHeight,
					sim.capacity * sim.grainsPerDrop,
					sim.grainStride,
					signal,
					() => surface.create()
				);
				if (signal.aborted) {
					built.dispose();
					return;
				}
				stage = built;
				built.lost.addEventListener('abort', () => handleStageLoss(built.lost.reason), { once: true, signal });
				resizeStage();
				syncPalette();
				drawFrame(0);
				ready = true;
				emitStats();
				startLoop();
			} catch (error) {
				if (!webglOnly && !signal.aborted) {
					recovered = true;
					void mountStage(true);
				} else if (!signal.aborted) {
					if (import.meta.env.DEV) console.warn('Contraction renderer failed', error);
					emitStats('WebGPU and WebGL2 are unavailable in this browser.');
				}
			}
		}

		const controller: ContractionController = {
			toggle() {
				running = !running;
				emitStats();
				if (running) startLoop();
				else stopLoop();
			},
			reset() {
				if (!sim) return;
				count = capacity;
				target = capacity;
				edge = capacity;
				collapseRemaining = 0;
				collapseBurst = false;
				sim.pour(count, modeCodeOf(activeMode));
				sim.seed(count);
				addPulse(PLATE_WIDTH * 0.5, PLATE_HEIGHT * 0.5, 0.95);
				emitStats();
				if (!running) drawFrame(0);
			},
			setMode(next: ContractionModeId) {
				if (activeMode === next) return;
				activeMode = next;
				if (sim) {
					sim.splash(count, PLATE_WIDTH * 0.5, PLATE_HEIGHT * 0.5, next === 'contraction' ? 20 : 12);
					addPulse(PLATE_WIDTH * 0.5, PLATE_HEIGHT * 0.5, 0.9);
				}
				emitStats();
				if (!running) drawFrame(0);
			},
			setCohesion(value: number) {
				activeCohesion = value;
			},
			collapse() {
				triggerCollapse(PLATE_WIDTH * 0.5, PLATE_HEIGHT * 0.5);
			}
		};

		onController(controller);

		const gate = observeActive(container, (active) => {
			if (active) startLoop();
			else {
				releasePointer();
				stopLoop();
			}
		});

		const resizeObserver = new ResizeObserver(resizeStage);
		resizeObserver.observe(container);
		const stopTheme = observeTheme(syncPalette);

		container.addEventListener('pointermove', onPointerMove, { passive: true, signal });
		container.addEventListener('pointerdown', onPointerDown, { signal });
		container.addEventListener('pointerup', onPointerUp, { signal });
		container.addEventListener('pointercancel', releasePointer, { signal });
		container.addEventListener('lostpointercapture', releasePointer, { signal });
		container.addEventListener('dblclick', onDoubleClick, { signal });
		window.addEventListener('blur', releasePointer, { signal });
		window.addEventListener('keydown', onKeydown, { signal });

		void loadContractionWasm()
			.then((module) => {
				if (signal.aborted) return;
				sim = createContractionSim(module, capacity, grainsPerDrop);
				sim.pour(count, modeCodeOf(activeMode));
				sim.seed(count);
				return mountStage(forceWebGL);
			})
			.catch((error) => {
				if (signal.aborted) return;
				if (import.meta.env.DEV) console.error('Contraction WASM load failed', error);
				emitStats('This simulation needs WebAssembly with SIMD128 support.');
			});

		return () => {
			lifetime.abort();
			onController(null);
			stopLoop();
			gate.dispose();
			resizeObserver.disconnect();
			stopTheme();
			stage?.dispose();
			stage = null;
			surface?.clear();
			sim?.dispose();
			sim = null;
			ready = false;
		};
	});
</script>

<div class={['contraction-field', { ready }]} bind:this={container} role="application" aria-label="Interactive fluid simulation written in Blood">
	<RendererCanvas bind:this={surface} />
</div>

<style>
	.contraction-field {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--bg);
		cursor: crosshair;
		touch-action: none;
		user-select: none;
	}

	.contraction-field :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 420ms var(--ease-out);
	}

	.contraction-field.ready :global(canvas) {
		opacity: 1;
	}
</style>
