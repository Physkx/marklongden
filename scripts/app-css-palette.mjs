import { LEVELS } from '../src/lib/dither.ts';

const THEME_SELECTORS = { dark: ':root', light: ":root[data-theme='light']" };

function cssRules(css) {
	return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(
		([, selectors, body]) => ({ selectors: selectors.split(',').map((s) => s.trim()), body })
	);
}

function hexToken(body, token, theme) {
	const hit = body.match(new RegExp(`(?:^|[\\s;])${token}\\s*:\\s*(#[0-9a-f]{6})\\b`, 'i'));
	if (!hit) throw new Error(`app.css: ${token} missing from the ${theme} palette`);
	return hit[1];
}

function hexToRgb(hex) {
	return [1, 3, 5].map((o) => parseInt(hex.slice(o, o + 2), 16));
}

function readTheme(rules, theme) {
	const selector = THEME_SELECTORS[theme];
	const rule = rules.find(
		({ selectors, body }) => selectors.includes(selector) && /(?:^|[\s;])--dither-0\s*:/.test(body)
	);
	if (!rule) throw new Error(`app.css: no rule for "${selector}" declaring --dither-0`);

	const ramp = Array.from({ length: LEVELS }, (_, i) =>
		hexToRgb(hexToken(rule.body, `--dither-${i}`, theme))
	);
	const figPageHex = hexToken(rule.body, '--fig-page', theme);
	const ditherTokens = [...rule.body.matchAll(/(--dither-\d+)\s*:/g)].map((match) => match[1]);
	return { ramp, figPageHex, figPageRgb: hexToRgb(figPageHex), ditherTokens };
}

export function readAppPalette(css) {
	const rules = cssRules(css);
	return { dark: readTheme(rules, 'dark'), light: readTheme(rules, 'light') };
}
