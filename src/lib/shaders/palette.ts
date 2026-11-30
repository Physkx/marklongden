import type { Color, Node } from '#lib/three-gpu.js';
import { LEVELS } from '#lib/dither.js';

type ThreeGpu = typeof import('#lib/three-gpu.js');

export type PaletteOptions = {
	darkStop0?: string;

	onChange?: () => void;
};

export type RampRead = {
	stops: string[];
	bytes: [number, number, number][];
	inverted: boolean;
};

const HEX_LONG = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;
const HEX_SHORT = /^#([\da-f])([\da-f])([\da-f])$/i;
const RGB_FN = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i;

function parseStop(value: string): [number, number, number] {
	const long = HEX_LONG.exec(value);
	if (long) return [parseInt(long[1], 16), parseInt(long[2], 16), parseInt(long[3], 16)];

	const short = HEX_SHORT.exec(value);
	if (short) {
		return [
			parseInt(short[1] + short[1], 16),
			parseInt(short[2] + short[2], 16),
			parseInt(short[3] + short[3], 16)
		];
	}

	const fn = RGB_FN.exec(value);
	if (fn) return [Math.round(+fn[1]), Math.round(+fn[2]), Math.round(+fn[3])];

	return [0, 0, 0];
}

const luminanceOf = ([r, g, b]: [number, number, number]) => 0.299 * r + 0.587 * g + 0.114 * b;

export function readRamp(container: HTMLElement, options: PaletteOptions = {}): RampRead {
	const styles = getComputedStyle(container);
	const stops = Array.from({ length: LEVELS }, (_, i) =>
		styles.getPropertyValue(`--dither-${i}`).trim()
	);
	const bytes = stops.map(parseStop);
	const inverted = luminanceOf(bytes[0]) > luminanceOf(bytes[LEVELS - 1]);

	if (!inverted && options.darkStop0) {
		const value = styles.getPropertyValue(options.darkStop0).trim();
		if (value) {
			stops[0] = value;
			bytes[0] = parseStop(value);
		}
	}

	return { stops, bytes, inverted };
}

export type PaletteBinding = {
	paletteAt: (index: Node<'float'>) => Node<'color'>;
	paletteRamp: (t: Node<'float'>) => Node<'vec3'>;
	inverted: Node<'float'>;
	dispose: () => void;
};

export function createPaletteBinding(
	container: HTMLElement,
	GPU: ThreeGpu,
	options: PaletteOptions = {}
): PaletteBinding {
	const colours: Color[] = Array.from({ length: LEVELS }, () => new GPU.Color());
	const inverted = GPU.uniform(0);

	const readPalette = () => {
		const ramp = readRamp(container, options);
		colours.forEach((colour, i) => {
			if (ramp.stops[i]) colour.setStyle(ramp.stops[i], GPU.LinearSRGBColorSpace);
		});
		inverted.value = ramp.inverted ? 1 : 0;
	};
	readPalette();

	const observer = new MutationObserver(() => {
		readPalette();
		options.onChange?.();
	});
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-theme']
	});

	const stops = GPU.uniformArray<'color'>(colours, 'color');
	const paletteAt = (index: Node<'float'>) => stops.element(GPU.int(index));
	const top = LEVELS - 1;

	return {
		paletteAt,
		paletteRamp: (t) => {
			const scaled = t.mul(top);
			const whole = GPU.floor(scaled);
			return GPU.mix(paletteAt(whole), paletteAt(GPU.min(whole.add(1), top)), scaled.sub(whole));
		},
		inverted,
		dispose: () => observer.disconnect()
	};
}

export function bayer8(GPU: ThreeGpu, cell: Node<'vec2'>): Node<'float'> {
	const bayer2 = (a: Node<'vec2'>) => {
		const whole = GPU.floor(a);
		return GPU.fract(whole.x.mul(0.5).add(whole.y.mul(whole.y).mul(0.75)));
	};
	const bayer4 = (a: Node<'vec2'>) => bayer2(a.mul(0.5)).mul(0.25).add(bayer2(a));
	return bayer4(cell.mul(0.5)).mul(0.25).add(bayer2(cell));
}

export function ditherIndex(GPU: ThreeGpu, lum: Node<'float'>, cell: Node<'vec2'>): Node<'float'> {
	const steps = GPU.float(LEVELS).sub(1);
	return GPU.floor(
		GPU.clamp(lum.add(bayer8(GPU, cell).sub(0.5).div(steps)), 0, 1).mul(steps).add(0.5)
	);
}
