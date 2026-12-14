import { browsers, method, type BrowserId, type CoreTaskId, type CoverageTaskId, type Fraction } from '#lib/content/benchmarks/agent-browsers.js';
import { labels } from './labels.js';

const browserNames = new Map(browsers.map((browser) => [browser.id, browser.name]));

export const browserName = (id: BrowserId | 'firefox'): string =>
	id === 'firefox' ? 'Firefox' : (browserNames.get(id) ?? id);

const coreTasks = [...method.ordinaryTasks, ...method.extraCoreTasks];
const taskNames = new Map([...coreTasks, ...method.coverageTasks].map(({ id, name }) => [id, name]));

export const taskName = (id: string): string => taskNames.get(id) ?? id;

const signedInTaskNames: Readonly<Record<string, string>> = {
	S0: 'cold start',
	S1: 'profile restoration',
	S2: 'cold sign-in',
	S3: 'handoff',
	T2: 'interactive tasks'
};

export const taskText = (text: string): string => text
	.replace(/ login \(T2a\)/g, ' login')
	.replace(/\bS1 (?=(?:authenticated )?cookie restoration)/g, '')
	.replace(/\bS2 auth\b/g, 'cold sign-in')
	.replace(/\bC08 up pass\b/g, 'upload passed')
	.replace(/\bC09 iso unsupported\b/g, 'isolated download unsupported')
	.replace(/\bC01 to C14\b/g, 'the browser feature checks')
	.replace(/\bS0(?: to |-)S3\b/g, 'the signed-in checks')
	.replace(/\bS0, S2, and S3\b/g, 'cold start, sign-in, and handoff')
	.replace(/\bCloudflare T5\b/g, 'Cloudflare challenge')
	.replace(/\bT2a (?:demo-)?login\b/g, 'demo login')
	.replace(/\bT3 \(Daily Mail\)/g, 'Daily Mail headline')
	.replace(/\bT4 \(TodoMVC\)/g, 'TodoMVC')
	.replace(/\bC12 PDF\b/g, 'PDF')
	.replace(/\bT[0-5][a-cx]?\b(?! (?:Code|Antigravity))|\b(?:S[0-3]|C(?:0[1-9]|1[0-4]))\b/g,
		(id) => signedInTaskNames[id] ?? taskName(id).toLowerCase());

export const scriptedTasks = coreTasks.map((task) => ({ ...task, id: task.id as CoreTaskId }));

export const coverageTasks = method.coverageTasks.map((task) => ({ ...task, id: task.id as CoverageTaskId }));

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
	ace: 'var(--browser-ace)',
	ardia: 'var(--browser-ardia)',
	aside: 'var(--browser-aside)',
	brave: 'var(--browser-brave)',
	chrome: 'var(--browser-chrome)',
	chromium: 'var(--browser-chromium)',
	comet: 'var(--browser-comet)',
	cra: 'var(--browser-cra)',
	crest: 'var(--browser-crest)',
	dia: 'var(--browser-dia)',
	edge: 'var(--browser-edge)',
	'ego-lite': 'var(--browser-ego-lite)',
	firefox: 'var(--browser-firefox)',
	helium: 'var(--browser-helium)',
	opera: 'var(--browser-opera)',
	vivaldi: 'var(--browser-vivaldi)',
	yab: 'var(--browser-yab)',
	zen: 'var(--browser-zen)',
	safari: 'var(--browser-webkit)',
	'playwright-chromium': 'var(--browser-bundled-chromium)',
	'playwright-firefox': 'var(--browser-firefox)',
	'playwright-webkit': 'var(--browser-webkit)'
};

export const browserFill = (id: string): string => browserColour[id] ?? accent;
export const muted = 'var(--chart-muted)';

const driverAliases: Readonly<Record<string, string>> = {
	playwright: 'playwright-cdp',
	'devtools-mcp': 'chrome-devtools-mcp',
	'ardia-mcp': 'ardia-cli'
};

export const driverFill = (id: string): string => `var(--driver-${driverAliases[id] ?? id}, ${accent})`;

export type ChartRow = {
	id: string;
	label: string;
	value: number;
	start?: number;
	inner?: number;
	display: string;
	note?: string;
	fill: string;
	details?: readonly string[];
};

export type LegendItem = { label: string; fill: string };
