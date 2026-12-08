import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { plateNumeral, plateTotal, plates } from '../src/lib/content/plates.ts';
import { LEVELS } from '../src/lib/dither.ts';
import { readAppPalette } from '../scripts/app-css-palette.mjs';

const appCss = fileURLToPath(new URL('../src/app.css', import.meta.url));

test('plateNumeral renders one-based Roman numerals', () => {
	const expected = {
		0: 'I',
		3: 'IV',
		8: 'IX',
		13: 'XIV',
		18: 'XIX',
		27: 'XXVIII',
		39: 'XL',
		48: 'XLIX',
		49: 'L'
	};
	for (const [index, numeral] of Object.entries(expected)) {
		assert.equal(plateNumeral(Number(index)), numeral, `plateNumeral(${index})`);
	}
});

test('plateTotal is the numeral of the last plate', () => {
	assert.equal(plateTotal, plateNumeral(plates.length - 1));
});

test('app.css declares one --dither-N stop per LEVELS in both themes', () => {
	const palette = readAppPalette(readFileSync(appCss, 'utf8'));
	const expected = Array.from({ length: LEVELS }, (_, i) => `--dither-${i}`);
	for (const theme of ['dark', 'light']) {
		assert.deepEqual(palette[theme].ditherTokens, expected, `${theme} dither stops`);
		assert.equal(palette[theme].ramp.length, LEVELS, `${theme} ramp`);
	}
});

test('readAppPalette matches theme rules by selector, not order', () => {
	const stops = (hex) =>
		Array.from({ length: LEVELS }, (_, i) => `--dither-${i}: #${hex}${hex}${i}${i}${i}${i};`).join(' ');
	const css = `
		:root[data-theme='light'], .invert { --fig-page: #ffffff; ${stops('a')} }
		:root { --serif: Georgia; }
		/* :root { --dither-0: #123456; } */
		:root, [data-force-dark] { --fig-page: #111821; ${stops('0')} }
	`;
	const palette = readAppPalette(css);
	assert.equal(palette.dark.figPageHex, '#111821');
	assert.deepEqual(palette.dark.figPageRgb, [0x11, 0x18, 0x21]);
	assert.deepEqual(palette.dark.ramp[1], [0x00, 0x11, 0x11]);
	assert.equal(palette.light.figPageHex, '#ffffff');
	assert.deepEqual(palette.light.ramp[4], [0xaa, 0x44, 0x44]);
});
