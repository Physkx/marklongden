import { LEVELS } from '#lib/dither.js';

export type PaletteOptions = {
	darkStop0?: string;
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
