import { PLATE_HEIGHT, PLATE_WIDTH } from './wasm.js';

export const PULSE_SLOTS = 4;
export const UNIFORM_FLOATS = 60;
export const UNIFORM_BYTES = UNIFORM_FLOATS * 4;

export type ContractionPulse = {
	x: number;
	y: number;
	age: number;
	strength: number;
};

export type ContractionPalette = {
	stops: readonly [number, number, number][];
	highlight: readonly [number, number, number];
	inverted: boolean;
};

export type ContractionDrawParams = {
	surface: Uint8Array<ArrayBuffer>;
	grains: Float32Array<ArrayBuffer>;
	grainCount: number;
	retireStart: number;
	retireEnd: number;
	retireFade: number;
	time: number;
	mode: number;
	cohesion: number;
	pullStrength: number;
	pointerPlateX: number;
	pointerPlateY: number;
	pulses: readonly ContractionPulse[];
	palette: ContractionPalette;
};

export type ContractionViewport = {
	originX: number;
	originY: number;
	scale: number;
};

export type ContractionFraming = 'plate' | 'lens';

export type ContractionRenderer = {
	resize(cssWidth: number, cssHeight: number, dpr: number, framing?: ContractionFraming): ContractionViewport;
	draw(params: ContractionDrawParams): void;
	dispose(): void;
};

export function fitContractionViewport(
	canvasWidth: number,
	canvasHeight: number,
	framing: ContractionFraming = 'plate'
): ContractionViewport {
	if (framing === 'lens') {
		const span = 560;
		const scale = Math.min(canvasWidth, canvasHeight) / span;
		return {
			originX: canvasWidth * 0.5 - PLATE_WIDTH * 0.5 * scale,
			originY: canvasHeight * 0.5 - PLATE_HEIGHT * 0.5 * scale,
			scale
		};
	}
	const margin = canvasWidth < canvasHeight ? 0.96 : 0.94;
	const scale = Math.min((canvasWidth * margin) / PLATE_WIDTH, (canvasHeight * margin) / PLATE_HEIGHT);
	return {
		originX: (canvasWidth - PLATE_WIDTH * scale) * 0.5,
		originY: (canvasHeight - PLATE_HEIGHT * scale) * 0.5,
		scale
	};
}

export function writeContractionUniforms(
	out: Float32Array,
	width: number,
	height: number,
	dpr: number,
	viewport: ContractionViewport,
	params: ContractionDrawParams
): void {
	out[0] = width;
	out[1] = height;
	out[2] = dpr;
	out[3] = params.time;

	out[4] = viewport.originX;
	out[5] = viewport.originY;
	out[6] = viewport.scale;
	out[7] = 1 / Math.max(viewport.scale, 1e-4);

	out[8] = params.retireStart;
	out[9] = params.retireEnd;
	out[10] = params.retireFade;
	out[11] = params.grainCount;

	out[12] = params.mode;
	out[13] = params.cohesion;
	out[14] = params.palette.inverted ? 1 : 0;
	out[15] = params.pullStrength;

	out[16] = params.pointerPlateX;
	out[17] = params.pointerPlateY;
	out[18] = Math.max(1, Math.round(dpr * 2));
	out[19] = 0;

	for (let i = 0; i < PULSE_SLOTS; i++) {
		const pulse = params.pulses[i];
		const base = 20 + i * 4;
		if (pulse && pulse.age >= 0) {
			out[base] = pulse.x;
			out[base + 1] = pulse.y;
			out[base + 2] = pulse.age;
			out[base + 3] = pulse.strength;
		} else {
			out[base] = 0;
			out[base + 1] = 0;
			out[base + 2] = -1;
			out[base + 3] = 0;
		}
	}

	for (let i = 0; i < 5; i++) {
		const stop = params.palette.stops[i] ?? [0, 0, 0];
		const base = 36 + i * 4;
		out[base] = stop[0] / 255;
		out[base + 1] = stop[1] / 255;
		out[base + 2] = stop[2] / 255;
		out[base + 3] = 1;
	}

	out[56] = params.palette.highlight[0] / 255;
	out[57] = params.palette.highlight[1] / 255;
	out[58] = params.palette.highlight[2] / 255;
	out[59] = 1;
}
