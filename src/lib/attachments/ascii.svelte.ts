import type { Attachment } from 'svelte/attachments';
import { createGrid, renderLayers, type Grid } from '#lib/ascii.js';
import { advanceSoup, createSoup, inkSoup, scatterSoup, type Soup } from '#lib/soup.js';
import { observeActive } from '#lib/viewport-gate.js';

const FPS = 24;

const MAX_CELLS = 50_000;
const MIN_COLS = 24;
const MIN_ROWS = 16;

const INTRO_TIME = 0.8;

const MAX_DELTA = 0.1;

export function asciiSingularity(): Attachment<HTMLElement> {
	return (container) => {
		const stack = container.querySelector<HTMLElement>('[data-ascii-stack]');
		const layers = Array.from(container.querySelectorAll<HTMLElement>('[data-ascii-layer]'));
		if (!stack || !layers.length) return;

		let grid: Grid | null = null;
		let soup: Soup | null = null;
		let cell = { width: 0, height: 0 };
		let pointer: { col: number; row: number } | null = null;
		let elapsed = 0;
		let sinceMount = 0;
		let lastFrame = 0;
		let sinceDraw = 0;
		let frame = 0;
		let disposed = false;

		const draw = () => {
			if (!grid || !soup) return;
			const next = renderLayers(
				grid,
				elapsed,
				inkSoup(soup),
				Math.min(1, sinceMount / INTRO_TIME)
			);
			for (let i = 0; i < layers.length; i++) layers[i].textContent = next[i] ?? '';
		};

		const measure = (): { width: number; height: number } => {
			const probe = document.createElement('div');

			probe.className = layers[0].className;
			probe.style.cssText = 'position:absolute;visibility:hidden;top:0;left:0;';
			probe.textContent = Array.from({ length: 10 }, () => 'M'.repeat(100)).join('\n');

			container.appendChild(probe);
			const rect = probe.getBoundingClientRect();
			probe.remove();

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
				const size = parseFloat(getComputedStyle(layers[0]).fontSize);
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

			grid = createGrid(cols, rows, aspect);
			soup = createSoup(cols, rows, grid.dead);
			sinceMount = 0;
			draw();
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
			if (!disposed) rebuild();
		});

		container.addEventListener('pointermove', onPointer, { passive: true });
		container.addEventListener('pointerdown', onPointer, { passive: true });
		container.addEventListener('pointerleave', onPointerClear, { passive: true });
		container.addEventListener('pointercancel', onPointerClear, { passive: true });

		return () => {
			disposed = true;
			stop();
			resizeObserver.disconnect();
			gate.dispose();
			container.removeEventListener('pointermove', onPointer);
			container.removeEventListener('pointerdown', onPointer);
			container.removeEventListener('pointerleave', onPointerClear);
			container.removeEventListener('pointercancel', onPointerClear);
		};
	};
}
