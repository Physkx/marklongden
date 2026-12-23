import { BRUSH_RADIUS, mulberry32, type Board } from '../life.ts';
import type { RampRead } from '#lib/shaders/palette.js';

const DEAD = 0;
export const DIED = 1;
export const BORN = 2;
export const NOISE_SIZE = 256;
export const NOISE_LATTICE = 32;
export const RELAX_PASSES = 8;
const BLOOM_LEVELS = 5;
const bell = Array.from({ length: 17 }, (_, i) => Math.exp(-((i - 8) ** 2) / (2 * 3.6 ** 2)));
const bellArea = bell.reduce((sum, weight) => sum + weight, 0);
export const KERNEL = bell.map((weight) => weight / bellArea);

export const LOOK = {
	RISE: 0.05,
	FALL: 0.16,
	HEAT: 0.42,
	ELDER: 45,
	DRAG: 0.7,
	CONFINE: 2.4,
	PUSH: 1500,
	SWELL: 5,
	CURL: 130,
	BRUSH: 46,
	SMOKE_LIFE: 4,
	DIFFUSE: 3,
	PLANT_IN: 1.1,
	BRUSH_IN: 11,
	REACH: 1.3,
	SURFACE: 0.65,
	WARP: 1,
	THICK: 1.5,
	GLOW: 3.4,
	EMBER: 0.35,
	RIM: 0.6,
	REFLECT: 1.6,
	FIRE: 0.1,
	FLASH: 1,
	SPARK: 5,
	BLOOM: 0.12,
	BLOOM_FLOOR: 0.8,
	EXPOSURE: 1.25,
	GRAIN: 1.2
};

const SIM_TEXELS = 58_000;
const DYE_TEXELS = 620_000;
const LIGHT_TEXELS = 15_000;
const SCENE_PIXELS = 3_700_000;
const SHARPNESS = [1, 0.7, 0.5];
const MAX_DENSITY = 2;
const MAX_STEP = 0.05;
const WARMUP = 1;
const PACE_WINDOW = 1.5;
const SLOW_FRAME = 0.024;
const HOPELESS_FRAME = 0.07;
const STALL = 0.25;
const WORTHWHILE = 0.85;
const STROKE_GAP_MS = 120;
const MAX_STROKE_SPEED = 1400;
const THEME_TAU = 0.18;
const LAMP_TAU = 0.25;

export const SLOT = { view: 0, was: 1, span: 2, time: 3, lod: 4, stroke: 5, push: 6, lamp: 7, plant: 8, ramp: 9 };
export const FRAME_SLOTS = 14;

export type Size = [number, number];
type FlowView = { left: number; top: number; cellPx: number };
export type FlowLayout = {
	width: number;
	height: number;
	density: number;
	scene: Size;
	sim: Size;
	dye: Size;
	light: Size;
	bloom: Size[];
};
export type FlowStage = {
	setLayout(layout: FlowLayout): void;
	setCells(codes: Uint8Array<ArrayBuffer>, cols: number, rows: number): void;
	draw(frame: Float32Array): void;
};

export function noiseBytes() {
	const random = mulberry32(7);
	const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
	const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
	for (let channel = 0; channel < 4; channel++) {
		const angles = Float32Array.from({ length: NOISE_LATTICE ** 2 }, () => random() * Math.PI * 2);
		const corner = (ix: number, iy: number, dx: number, dy: number) => {
			const angle = angles[(iy % NOISE_LATTICE) * NOISE_LATTICE + (ix % NOISE_LATTICE)];
			return Math.cos(angle) * dx + Math.sin(angle) * dy;
		};
		for (let y = 0; y < NOISE_SIZE; y++) {
			for (let x = 0; x < NOISE_SIZE; x++) {
				const px = (x / NOISE_SIZE) * NOISE_LATTICE;
				const py = (y / NOISE_SIZE) * NOISE_LATTICE;
				const ix = Math.floor(px);
				const iy = Math.floor(py);
				const fx = px - ix;
				const fy = py - iy;
				const u = fade(fx);
				const v = fade(fy);
				const top = corner(ix, iy, fx, fy) * (1 - u) + corner(ix + 1, iy, fx - 1, fy) * u;
				const low = corner(ix, iy + 1, fx, fy - 1) * (1 - u) + corner(ix + 1, iy + 1, fx - 1, fy - 1) * u;
				const value = (top * (1 - v) + low * v) * Math.SQRT2;
				data[(y * NOISE_SIZE + x) * 4 + channel] = Math.round((value * 0.5 + 0.5) * 255);
			}
		}
	}
	return data;
}

function gridFor(width: number, height: number, texels: number, least: number): Size {
	const px = Math.max(least, Math.sqrt((width * height) / texels));
	return [Math.max(8, Math.round(width / px)), Math.max(8, Math.round(height / px))];
}

function layoutFor(width: number, height: number, ratio: number, sharpness = 1): FlowLayout {
	const density = sharpness * Math.min(ratio, MAX_DENSITY, Math.sqrt(SCENE_PIXELS / (width * height)));
	const scene: Size = [Math.max(1, Math.round(width * density)), Math.max(1, Math.round(height * density))];
	return {
		width,
		height,
		density,
		scene,
		sim: gridFor(width, height, SIM_TEXELS, 3),
		dye: gridFor(width, height, DYE_TEXELS, 1),
		light: gridFor(width, height, LIGHT_TEXELS, 6),
		bloom: Array.from({ length: BLOOM_LEVELS }, (_, i): Size => [
			Math.max(2, scene[0] >> (i + 1)),
			Math.max(2, scene[1] >> (i + 1))
		])
	};
}

const linear = (byte: number) => {
	const c = byte / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function createFlowDriver(stage: FlowStage) {
	const frame = new Float32Array(FRAME_SLOTS * 4);
	const goal = new Float32Array(FRAME_SLOTS * 4);
	const size = { width: 0, height: 0, ratio: 1 };
	const lamp = { x: 0, y: 0, on: 0, goal: 0 };
	let layout: FlowLayout | null = null;
	let tier = 0;
	let pace = { span: WARMUP, seconds: 0, frames: 0 };
	let tried: { tier: number; mean: number } | null = null;
	let cols = 0;
	let rows = 0;
	let codes = new Uint8Array(0);
	let fresh = 0;
	let clock = 0;
	let started = false;
	let inked = false;
	let stroke: { x0: number; y0: number; x1: number; y1: number; vx: number; vy: number } | null = null;
	let pointer: { x: number; y: number; at: number } | null = null;
	let planted: { col: number; row: number } | null = null;

	const put = (slot: number, ...values: number[]) => frame.set(values, slot * 4);
	const arrange = () => {
		layout = layoutFor(size.width, size.height, size.ratio, SHARPNESS[tier]);
		stage.setLayout(layout);
	};
	const sharpen = (next: number) => {
		tier = next;
		arrange();
	};
	const keepPace = (seconds: number) => {
		pace.seconds += Math.min(seconds, STALL);
		pace.frames++;
		if (pace.seconds < pace.span) return true;
		const mean = pace.seconds / pace.frames;
		const warmingUp = pace.span === WARMUP;
		pace = { span: PACE_WINDOW, seconds: 0, frames: 0 };
		if (warmingUp) return true;
		if (tried && mean > tried.mean * WORTHWHILE) {
			sharpen(tried.tier);
			pace.span = Infinity;
			return tried.mean <= HOPELESS_FRAME;
		}
		const softest = SHARPNESS.length - 1;
		if (mean <= SLOW_FRAME || tier === softest) {
			tried = null;
			return mean <= HOPELESS_FRAME;
		}
		tried = { tier, mean };
		sharpen(mean > HOPELESS_FRAME ? softest : tier + 1);
		return true;
	};

	return {
		resize(width: number, height: number, ratio: number) {
			if (width <= 0 || height <= 0) return;
			Object.assign(size, { width, height, ratio });
			arrange();
		},
		setInk({ bytes, inverted }: RampRead) {
			bytes.forEach((stop, i) => goal.set([...stop.map(linear), i === 0 && inverted ? 1 : 0], (SLOT.ramp + i) * 4));
			if (!inked) frame.set(goal.subarray(SLOT.ramp * 4), SLOT.ramp * 4);
			inked = true;
		},
		upload(board: Pick<Board, 'cells' | 'age' | 'cols' | 'rows' | 'dissolving'>) {
			if (board.cols !== cols || board.rows !== rows) {
				cols = board.cols;
				rows = board.rows;
				codes = new Uint8Array(cols * rows);
			}
			const { cells, age, dissolving } = board;
			for (let i = 0; i < codes.length; i++) {
				const was = codes[i] >= BORN;
				if (cells[i] && !dissolving) codes[i] = was ? Math.min(255, BORN + Math.max(1, age[i])) : BORN;
				else codes[i] = was ? DIED : DEAD;
			}
			stage.setCells(codes, cols, rows);
			fresh = 1;
		},
		point(x: number, y: number, at: number) {
			if (pointer && at > pointer.at && at - pointer.at < STROKE_GAP_MS) {
				const vx = ((x - pointer.x) / (at - pointer.at)) * 1000;
				const vy = ((y - pointer.y) / (at - pointer.at)) * 1000;
				const limit = MAX_STROKE_SPEED / Math.max(MAX_STROKE_SPEED, Math.hypot(vx, vy));
				stroke = { x0: stroke?.x0 ?? pointer.x, y0: stroke?.y0 ?? pointer.y, x1: x, y1: y, vx: vx * limit, vy: vy * limit };
			}
			pointer = { x, y, at };
			Object.assign(lamp, { x, y, goal: 1 });
		},
		plant(col: number, row: number) {
			planted = { col, row };
		},
		lift() {
			pointer = null;
			lamp.goal = 0;
		},
		render(seconds: number, view: FlowView) {
			if (!layout || !cols) return true;
			const keepingUp = keepPace(seconds);
			const elapsed = Math.max(seconds, 0);
			const dt = Math.min(elapsed, MAX_STEP);
			clock += dt;
			const simPx = layout.width / layout.sim[0];
			const lod = (texelPx: number) => Math.max(0, Math.log2(texelPx / view.cellPx));
			if (started) frame.copyWithin(SLOT.was * 4, SLOT.view * 4, SLOT.view * 4 + 3);
			else put(SLOT.was, view.left, view.top, view.cellPx);
			started = true;
			frame[SLOT.was * 4 + 3] = fresh;
			const ease = 1 - Math.exp(-dt / THEME_TAU);
			for (let i = SLOT.ramp * 4; i < frame.length; i++) frame[i] += (goal[i] - frame[i]) * ease;
			lamp.on += (lamp.goal - lamp.on) * (1 - Math.exp(-dt / LAMP_TAU));
			put(SLOT.view, view.left, view.top, view.cellPx, frame[SLOT.ramp * 4 + 3]);
			put(SLOT.span, layout.width, layout.height, cols, rows);
			put(SLOT.time, dt, clock, Math.min(4, Math.max(1, simPx / view.cellPx)), stroke ? 1 : 0);
			put(
				SLOT.lod,
				lod(simPx),
				lod(layout.width / layout.dye[0]),
				lod(layout.width / layout.light[0]),
				simPx
			);
			if (stroke) {
				put(SLOT.stroke, stroke.x0, stroke.y0, stroke.x1, stroke.y1);
				put(SLOT.push, stroke.vx, stroke.vy, layout.density, elapsed);
			} else put(SLOT.push, 0, 0, layout.density, elapsed);
			put(SLOT.lamp, lamp.x, lamp.y, lamp.on, 0);
			if (planted) put(SLOT.plant, planted.col + 0.5, planted.row + 0.5, BRUSH_RADIUS + 0.5, 0);
			else put(SLOT.plant, 0, 0, 0, 0);
			stage.draw(frame);
			fresh = 0;
			stroke = null;
			planted = null;
			return keepingUp;
		}
	};
}
