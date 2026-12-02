import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';

import { STEP_SECONDS, type LiquidDrive } from '#lib/shaders/liquid-solver.js';
import type { createLiquidStage, LiquidLook } from '#lib/shaders/liquid.js';
import { currentTheme, observeTheme } from '#lib/theme.js';
import { observeActive } from '#lib/viewport-gate.js';

export type GoldLiquidOptions = {
	intensity: number;
	trail: number;
};

const STILL_SELECTOR = '[data-liquid-still]';

const MAX_DELTA = 0.1;
const MAX_STEPS = 4;
const IDLE_MS = 2400;

const MOVING_MS = 50;
const STROKE_GAP_MS = 120;

const SCROLL_FULL = 28;
const SCROLL_TAU = 0.14;

const THEME_TAU = 0.18;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const approach = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);

const reportFailure = (error: unknown) => {
	if (import.meta.env.DEV) console.error('gold-liquid', error);
};

export function goldLiquid(
	getOptions: () => GoldLiquidOptions,
	onReady?: () => void
): Attachment<HTMLElement> {
	return (container) => {
		const initial = untrack(getOptions);
		let disposed = false;
		let teardown: (() => void) | undefined;

		import('#lib/shaders/liquid.js')
			.then(({ createLiquidStage }) => {
				if (disposed) return;
				teardown = mount(createLiquidStage, container, initial, getOptions, onReady);
			})
			.catch(reportFailure);

		return () => {
			disposed = true;
			teardown?.();
		};
	};
}

function mount(
	createStage: typeof createLiquidStage,
	container: HTMLElement,
	initial: GoldLiquidOptions,
	getOptions: () => GoldLiquidOptions,
	onReady?: () => void
): () => void {
	const forceWebGL = new URLSearchParams(window.location.search).has('webgl');

	type Stage = Awaited<ReturnType<typeof createLiquidStage>>;
	let destroyed = false;
	let stage: Stage | undefined;
	let building = false;
	let rebuildArmed = false;
	let announced = false;
	let running = false;
	let frame = 0;
	const lifetime = new AbortController();

	const view = { width: 1, height: 1, left: 0, top: 0 };

	const resize = () => {
		const rect = container.getBoundingClientRect();
		view.width = Math.max(1, rect.width);
		view.height = Math.max(1, rect.height);
		view.left = rect.left;
		view.top = rect.top;
		if (stage) {
			try {
				stage.resize(view.width, view.height);
			} catch (error) {
				loseStage(stage);
				reportFailure(error);
			}
		}
	};

	let live = initial;
	let lastInput = 0;

	const pointer = { x: 0, y: 0, drawnX: 0, drawnY: 0, movedAt: -Infinity, still: true };

	const onPointerMove = (event: PointerEvent) => {
		const now = event.timeStamp;
		const x = event.clientX - view.left;
		const y = event.clientY - view.top;
		pointer.still =
			event.pointerType === 'touch' ||
			(event.target instanceof Element && event.target.closest(STILL_SELECTOR) !== null);
		if (now - pointer.movedAt > STROKE_GAP_MS) {
			pointer.drawnX = x;
			pointer.drawnY = y;
		}
		pointer.x = x;
		pointer.y = y;
		pointer.movedAt = now;
		if (!pointer.still && live.trail > 0) wake(now);
	};

	window.addEventListener('pointermove', onPointerMove, { passive: true });

	const themeTarget = () => (currentTheme() === 'light' ? 1 : 0);
	let themeGoal = themeTarget();
	const stopTheme = observeTheme(() => {
		themeGoal = themeTarget();
	});

	const look: LiquidLook = {
		intensity: initial.intensity,
		themeMix: themeGoal,
		clock: 0
	};

	const drive: LiquidDrive = {
		time: 0,
		fromX: 0,
		fromY: 0,
		toX: 0,
		toY: 0,
		brush: 0,
		shiftY: 0,
		scroll: 0
	};

	let elapsed = 0;
	let lastFrame = 0;
	let owed = 0;
	let lastScrollY = window.scrollY;
	let pendingShift = 0;
	let scrollEnergy = 0;

	const tick = (now: number) => {
		const current = stage;
		if (!current) return;

		const dt = clamp((now - lastFrame) / 1000, 0, MAX_DELTA);
		lastFrame = now;
		elapsed += dt;
		live = getOptions();

		const scrolled = window.scrollY - lastScrollY;
		lastScrollY += scrolled;
		pendingShift += scrolled;
		const pace = dt > 0 ? Math.min(1, Math.abs(scrolled) / (SCROLL_FULL * dt * 60)) : 0;
		scrollEnergy += (pace - scrollEnergy) * approach(dt, SCROLL_TAU);

		const moving = now - pointer.movedAt < MOVING_MS;

		if (now - lastInput > IDLE_MS) {
			current.clear();
			stop();
			return;
		}

		owed = Math.min(owed + dt, STEP_SECONDS * MAX_STEPS);
		const steps = Math.floor(owed / STEP_SECONDS);
		owed -= steps * STEP_SECONDS;

		drive.brush = moving && !pointer.still ? live.trail : 0;
		drive.scroll = scrollEnergy;

		const startX = pointer.drawnX;
		const startY = pointer.drawnY - pendingShift;
		for (let index = 0; index < steps; index++) {
			const from = index / steps;
			const to = (index + 1) / steps;
			drive.time = elapsed - (steps - 1 - index) * STEP_SECONDS;
			drive.fromX = startX + (pointer.x - startX) * from;
			drive.fromY = startY + (pointer.y - startY) * from;
			drive.toX = startX + (pointer.x - startX) * to;
			drive.toY = startY + (pointer.y - startY) * to;
			drive.shiftY = index === 0 ? pendingShift : 0;
			current.step(drive);
		}
		if (steps > 0) {
			pointer.drawnX = pointer.x;
			pointer.drawnY = pointer.y;
			pendingShift = 0;
		}

		look.themeMix += (themeGoal - look.themeMix) * approach(dt, THEME_TAU);
		look.intensity = live.intensity;
		look.clock = elapsed;
		current.draw(look);
		frame = requestAnimationFrame(tick);
	};

	function start() {
		if (destroyed || running) return;
		if (!stage) return;
		lastFrame = performance.now();
		lastScrollY = window.scrollY;
		pendingShift = 0;
		owed = 0;
		running = true;
		frame = requestAnimationFrame(tick);
	}

	function stop() {
		if (!running) return;
		running = false;
		cancelAnimationFrame(frame);
	}

	function wake(now: number) {
		lastInput = now;
		if (running) return;
		if (rebuildArmed && gate.isActive()) build();
		else if (stage && gate.isActive()) start();
	}

	function loseStage(lost: Stage) {
		if (stage !== lost) return;
		stop();
		stage = undefined;
		lost.canvas.remove();
		lost.dispose();
		delete container.dataset.ready;
		rebuildArmed = true;
	}

	function build() {
		if (destroyed || stage || building) return;
		building = true;
		rebuildArmed = false;
		createStage(forceWebGL, view, lifetime.signal)
			.then((built) => {
				building = false;
				if (destroyed) {
					built.dispose();
					return;
				}
				if (built.lost.aborted) {
					built.dispose();
					rebuildArmed = true;
					return;
				}
				built.lost.addEventListener('abort', () => loseStage(built), { once: true, signal: lifetime.signal });
				stage = built;
				built.resize(view.width, view.height);
				container.appendChild(built.canvas);
				container.dataset.backend = built.backend;
				container.dataset.ready = 'true';
				if (!announced) {
					announced = true;
					onReady?.();
				}
				lastInput = performance.now();
				if (gate.isActive()) start();
			})
			.catch((error) => {
				building = false;
				if (stage) loseStage(stage);
				if (!destroyed) reportFailure(error);
			});
	}

	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(container);
	resize();

	const gate = observeActive(null, (active) => {
		if (!active) stop();
		else if (performance.now() - lastInput <= IDLE_MS) start();
	});
	build();

	return () => {
		destroyed = true;
		lifetime.abort();
		stop();
		gate.dispose();
		stopTheme();
		resizeObserver.disconnect();
		window.removeEventListener('pointermove', onPointerMove);

		stage?.canvas.remove();
		stage?.dispose();
		stage = undefined;
		delete container.dataset.ready;
		delete container.dataset.backend;
	};
}
