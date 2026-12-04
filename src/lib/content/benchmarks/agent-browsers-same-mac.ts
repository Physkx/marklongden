import type { BrowserId, Fraction, OrdinaryTaskTimes, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;
const tt = (T0: number, T1: number, T2a: number, T2b: number, T2c: number, T3: number, T4: number): OrdinaryTaskTimes => ({ T0, T1, T2a, T2b, T2c, T3, T4 });

export type SameMacDriverId = 'playwright-cdp' | 'cdp-share' | 'opencode-browse' | 'browsermcp' | 'ardia-cli';

export interface SameMacDriverRow {
	readonly id: string;
	readonly driver: SameMacDriverId;
	readonly driverName: string;
	readonly driverVersion: string;
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly passed: Fraction;
	readonly taskSeriesS: number;
	readonly wholeRunS: number;
	readonly warmOpenMs: number;
	readonly warmCloseMs: number;
	readonly teardownS: number;
	readonly browserPeakRssMiB: number;
	readonly estimatedTokens: number | null;
	readonly taskMedianS: OrdinaryTaskTimes;
}

export interface SeparateHarnessRow {
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly passed: Fraction;
	readonly fullRuns: number;
	readonly taskSeriesS: number | null;
	readonly wholeRunS: number | null;
	readonly warmOpenMs: number;
	readonly warmCloseMs: number;
	readonly teardownS: number;
	readonly browserPeakRssMiB: number;
	readonly misses: string;
}

export interface Stage3b extends StageBase {
	readonly dates: RunDates;
	readonly runs: string;
	readonly rows: readonly SameMacDriverRow[];
	readonly separateHarness: readonly SeparateHarnessRow[];
}

export interface WebkitAgentRow {
	readonly model: string;
	readonly harness: string;
	readonly runs: number;
	readonly passed: Fraction;
	readonly medianWholeRunS: number;
	readonly medianTaskTotalS: number;
	readonly medianPeakCombinedRssMiB: number;
}

export interface SkyvernRow {
	readonly id: string;
	readonly model: string;
	readonly where: string;
	readonly effort: string | null;
	readonly runs: Fraction;
	readonly passed: Fraction;
	readonly medianEndToEndS: number;
	readonly medianTaskSeriesS: number;
	readonly modelCalls: number | null;
	readonly outputTokens: number | null;
	readonly preliminary: boolean;
}

export interface Stage4b extends StageBase {
	readonly dates: RunDates;
	readonly webkit: {
		readonly browser: string;
		readonly driver: string;
		readonly rows: readonly WebkitAgentRow[];
	};
	readonly skyvern: {
		readonly version: string;
		readonly browser: string;
		readonly rows: readonly SkyvernRow[];
	};
}

export const stage3b: Stage3b = {
	id: 'stage-3b',
	title: 'More drivers on the same Mac',
	status: 'partial',
	question: 'How do newer drivers compare with Playwright over CDP when the driver and browser share one Mac?',
	dates: { start: '2026-12-04', end: '2026-12-05', timeZone: nz },
	runs: '1 warm-up and 5 measured runs per route, seven tasks each',
	rows: [
		{ id: 'playwright-cdp-chrome', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 11.961, wholeRunS: 14.142, warmOpenMs: 35, warmCloseMs: 4, teardownS: 0.304, browserPeakRssMiB: 1601.6, estimatedTokens: 4717, taskMedianS: tt(0.067, 0.991, 3.083, 0.342, 5.543, 1.74, 0.199) },
		{ id: 'cdp-share-chrome', driver: 'cdp-share', driverName: 'Playwright via cdp-share', driverVersion: '0.2.1', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 12.083, wholeRunS: 14.402, warmOpenMs: 35, warmCloseMs: 4, teardownS: 0.609, browserPeakRssMiB: 1582.7, estimatedTokens: 4717, taskMedianS: tt(0.062, 1.103, 2.785, 0.331, 5.525, 2.032, 0.199) },
		{ id: 'playwright-cdp-aside', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.2', browser: 'aside', browserVersion: '1.0.1125.1', passed: { passed: 35, total: 35 }, taskSeriesS: 12.183, wholeRunS: 14.365, warmOpenMs: 73, warmCloseMs: 5, teardownS: 1.156, browserPeakRssMiB: 1844.4, estimatedTokens: 5292, taskMedianS: tt(0.182, 1.116, 2.909, 0.356, 5.533, 1.835, 0.297) },
		{ id: 'opencode-browse-chrome', driver: 'opencode-browse', driverName: 'OpenCode Browse', driverVersion: '0.3.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 14.417, wholeRunS: 17.349, warmOpenMs: 92, warmCloseMs: 31, teardownS: 0.708, browserPeakRssMiB: 2609.1, estimatedTokens: null, taskMedianS: tt(0.143, 0.776, 2.27, 0.608, 6.169, 2.242, 2.218) },
		{ id: 'browsermcp-chrome', driver: 'browsermcp', driverName: 'Browser MCP', driverVersion: '2.5.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 15.232, wholeRunS: 17.889, warmOpenMs: 224, warmCloseMs: 20, teardownS: 0.956, browserPeakRssMiB: 2307.5, estimatedTokens: 7630, taskMedianS: tt(0.222, 0.9, 1.71, 1.152, 5.767, 2.399, 2.736) },
		{ id: 'ardia-cli-ardia', driver: 'ardia-cli', driverName: 'Ardia CLI', driverVersion: '0.7.0', browser: 'ardia', browserVersion: '0.2.49', passed: { passed: 35, total: 35 }, taskSeriesS: 20.338, wholeRunS: 23.998, warmOpenMs: 920, warmCloseMs: 304, teardownS: 0.626, browserPeakRssMiB: 1658.4, estimatedTokens: 12811, taskMedianS: tt(0.994, 1.507, 3.205, 1.962, 6.649, 3.067, 2.972) }
	],
	separateHarness: [
		{ id: 'axi', name: 'AXI with Chrome DevTools MCP', version: '0.1.46', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 29, total: 35 }, fullRuns: 0, taskSeriesS: null, wholeRunS: null, warmOpenMs: 3539, warmCloseMs: 565, teardownS: 0.925, browserPeakRssMiB: 4188.6, misses: 'T4 missed 5 times: the check expected list items, but the page snapshot showed unnamed checkboxes. T3 navigation failed once.' },
		{ id: 'browser-control', name: 'Browser Control over CDP', version: '0.2.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 14, total: 35 }, fullRuns: 2, taskSeriesS: 41.16, wholeRunS: 55.324, warmOpenMs: 883, warmCloseMs: 499, teardownS: 0.827, browserPeakRssMiB: 1643.5, misses: 'Three runs failed the T3 tab-close check and stopped before T4, so the 15 passes seen earlier in those runs do not count.' }
	],
	caveats: [
		'Each route had one warm-up and five measured runs, so small timing gaps are only a guide.'
	]
};

export const stage4b: Stage4b = {
	id: 'stage-4b',
	title: 'Agents on the same Mac',
	status: 'partial',
	question: 'How do model-driven agents do when the browser, driver and agent all run on one Mac?',
	dates: { start: '2026-12-04', end: '2026-12-04', timeZone: nz },
	webkit: {
		browser: 'WebKit 27.2',
		driver: 'Playwright MCP 0.0.86',
		rows: [
			{ model: 'GPT 6.2 Sol', harness: 'Codex', runs: 3, passed: { passed: 18, total: 21 }, medianWholeRunS: 233.061, medianTaskTotalS: 209.156, medianPeakCombinedRssMiB: 1399.9 },
			{ model: 'Claude Mythos 5.2', harness: 'Claude Code', runs: 3, passed: { passed: 18, total: 21 }, medianWholeRunS: 392.63, medianTaskTotalS: 361.255, medianPeakCombinedRssMiB: 1680.3 },
			{ model: 'Claude Sonnet 5.5', harness: 'Claude Code', runs: 3, passed: { passed: 18, total: 21 }, medianWholeRunS: 522.692, medianTaskTotalS: 487.054, medianPeakCombinedRssMiB: 1495.5 }
		]
	},
	skyvern: {
		version: '1.0.58',
		browser: 'Chrome 158.0.8127.108',
		rows: [
			{ id: 'skyvern-sonnet', model: 'Claude Sonnet 5.5', where: 'Cloud', effort: 'low', runs: { passed: 5, total: 5 }, passed: { passed: 15, total: 35 }, medianEndToEndS: 115.381, medianTaskSeriesS: 106.444, modelCalls: 76, outputTokens: 23816, preliminary: false },
			{ id: 'skyvern-sol', model: 'GPT 6.2 Sol', where: 'Cloud', effort: 'low', runs: { passed: 5, total: 5 }, passed: { passed: 20, total: 35 }, medianEndToEndS: 117.557, medianTaskSeriesS: 107.859, modelCalls: 72, outputTokens: 14717, preliminary: false },
			{ id: 'skyvern-qwen', model: 'Qwen3.8 Flash Next', where: 'Local', effort: null, runs: { passed: 4, total: 5 }, passed: { passed: 3, total: 35 }, medianEndToEndS: 175.23, medianTaskSeriesS: 165.04, modelCalls: 28, outputTokens: 9760, preliminary: true }
		]
	},
	caveats: [
		'WebKit starts inside the first task, so whole-run time includes browser start-up.'
	]
};
