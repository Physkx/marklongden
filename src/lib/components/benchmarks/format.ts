import { browsers, type BrowserId, type Fraction } from '#lib/content/benchmarks/agent-browsers.js';
import { labels } from './labels.js';

const browserNames = new Map(browsers.map((browser) => [browser.id, browser.name]));

export const browserName = (id: BrowserId): string => browserNames.get(id) ?? id;

const formatters = new Map<number, Intl.NumberFormat>();

export const num = (value: number, digits = 0): string => {
	let formatter = formatters.get(digits);
	if (!formatter) {
		formatter = new Intl.NumberFormat('en-NZ', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		});
		formatters.set(digits, formatter);
	}
	return formatter.format(value);
};

export const optionalNum = (value: number | null, digits = 0): string =>
	value === null ? labels.values.notAvailable : num(value, digits);

export const fraction = ({ passed, total }: Fraction): string => `${passed}/${total}`;

export const seconds = (value: number, digits = 1): string => `${num(value, digits)} ${labels.units.seconds}`;

export const median = (values: readonly number[]): number => {
	const sorted = [...values].sort((a, b) => a - b);
	const middle = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

export const accent = 'var(--chart-series)';

export const browserColour: Readonly<Record<string, string>> = {
	ardia: 'var(--browser-ardia)',
	brave: 'var(--browser-brave)',
	chrome: 'var(--browser-chrome)',
	chromium: 'var(--browser-chromium)',
	comet: 'var(--browser-comet)',
	edge: 'var(--browser-edge)',
	'ego-lite': 'var(--browser-ego-lite)',
	helium: 'var(--browser-helium)',
	opera: 'var(--browser-opera)',
	vivaldi: 'var(--browser-vivaldi)',
	safari: 'var(--browser-webkit)',
	'playwright-chromium': 'var(--browser-bundled-chromium)',
	'playwright-firefox': 'var(--browser-firefox)',
	'playwright-webkit': 'var(--browser-webkit)'
};

export const browserFill = (id: string): string => browserColour[id] ?? accent;
export const muted = 'var(--chart-muted)';

const driverAliases: Readonly<Record<string, string>> = {
	playwright: 'playwright-cdp',
	'devtools-mcp': 'chrome-devtools-mcp'
};

export const driverFill = (id: string): string => `var(--driver-${driverAliases[id] ?? id}, ${accent})`;

export type ChartRow = {
	id: string;
	label: string;
	value: number;
	start?: number;
	display: string;
	note?: string;
	fill: string;
	details?: readonly string[];
};

export type LegendItem = { label: string; fill: string };
