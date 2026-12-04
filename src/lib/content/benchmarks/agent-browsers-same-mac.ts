import type { BrowserId, Fraction, OrdinaryTaskId, OrdinaryTaskTimes, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;
const tt = (T0: number, T1: number, T2a: number, T2b: number, T2c: number, T3: number, T4: number): OrdinaryTaskTimes => ({ T0, T1, T2a, T2b, T2c, T3, T4 });
const of = (passed: number, total: number): Fraction => ({ passed, total });
const tp = (strict: number, withRetry: number): TaskPasses => ({ strict, withRetry });

export type SameMacDriverId =
	| 'playwright-cdp'
	| 'cdp-share'
	| 'opencode-browse'
	| 'browsermcp'
	| 'ardia-cli'
	| 'agent-chrome'
	| 'stagehand-browse'
	| 'playwright-cli'
	| 'pinchtab'
	| 'vibium'
	| 'patchright'
	| 'zendriver'
	| 'puppeteer'
	| 'scrapling';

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
	readonly warmOpenMs: number | null;
	readonly warmCloseMs: number | null;
	readonly teardownS: number;
	readonly browserPeakRssMiB: number;
	readonly estimatedTokens: number | null;
	readonly taskMedianS: OrdinaryTaskTimes;
}

export type ExtensionDriverId = 'mcp-chrome' | 'browser-control-extension';

export interface ExtensionDriverRow {
	readonly id: string;
	readonly driver: ExtensionDriverId;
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
	readonly bridgePeakRssMiB: number;
	readonly estimatedTokens: number;
	readonly schemaTokens: number | null;
	readonly taskMedianS: OrdinaryTaskTimes;
}

export interface RouteHold {
	readonly id: string;
	readonly name: string;
	readonly version: string | null;
	readonly reason: string;
}

export interface ExtensionLane extends StageBase {
	readonly dates: RunDates;
	readonly rows: readonly ExtensionDriverRow[];
	readonly holds: readonly RouteHold[];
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
	readonly earlier: string;
}

export interface Stage3b extends StageBase {
	readonly dates: RunDates;
	readonly runs: string;
	readonly rows: readonly SameMacDriverRow[];
	readonly separateHarness: readonly SeparateHarnessRow[];
}

export type AgentDriverId = 'playwright-cdp' | 'playwright-mcp' | 'agent-browser' | 'browser-use';
export type AgentModelId = 'sonnet' | 'mythos' | 'sol' | 'hydrogen';

export interface TaskPasses {
	readonly strict: number;
	readonly withRetry: number;
}

export interface AgentDriverRow {
	readonly id: 'A' | 'B' | 'C' | 'D';
	readonly driver: AgentDriverId;
	readonly driverName: string;
	readonly driverVersion: string;
	readonly browser: string;
	readonly browserVersion: string;
	readonly harness: 'original' | 'amended';
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly medianWholeRunS: number;
	readonly medianTaskTotalS: number;
	readonly medianStartMs: number | null;
	readonly medianTeardownS: number;
	readonly medianRssMiB: number;
	readonly medianPeakRssMiB: number;
	readonly driverTokens: number;
	readonly toolTokens: number | null;
	readonly cleanTeardowns: Fraction;
	readonly taskPasses: Readonly<Record<OrdinaryTaskId, TaskPasses>>;
}

export interface AgentModelRow {
	readonly id: AgentModelId;
	readonly model: string;
	readonly app: string;
	readonly runs: Fraction;
	readonly strict: Fraction | null;
	readonly withRetry: Fraction | null;
	readonly medianWholeRunS: number | null;
	readonly medianTaskTotalS: number | null;
	readonly cleanTeardowns: Fraction | null;
}

export interface AgentCell {
	readonly row: AgentDriverRow['id'];
	readonly model: AgentModelId;
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly medianWholeRunS: number;
	readonly teardownHolds: number;
}

export interface AgentHold {
	readonly id: string;
	readonly label: string;
	readonly runs: number;
	readonly where: string;
	readonly outcome: string;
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
	readonly harnesses: Readonly<Record<AgentDriverRow['harness'], string>>;
	readonly drivers: readonly AgentDriverRow[];
	readonly models: readonly AgentModelRow[];
	readonly cells: readonly AgentCell[];
	readonly holds: readonly AgentHold[];
	readonly skyvern: {
		readonly version: string;
		readonly browser: string;
		readonly rows: readonly SkyvernRow[];
	};
}

export type DesktopPopupResult = 'refused' | 'notApplied';

export interface DesktopToolRow {
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly passed: Fraction;
	readonly retriedRuns: number;
	readonly listWindowsMs: number;
	readonly treeMs: number;
	readonly treeNodes: number;
	readonly treeTokens: number;
	readonly screenshotMs: number;
	readonly screenshotKB: number;
	readonly clickMs: number;
	readonly typeMs: number;
	readonly checkboxMs: number;
	readonly popup: DesktopPopupResult;
	readonly teardownMs: number;
	readonly peakRssMiB: number;
}

export interface DesktopLane extends StageBase {
	readonly dates: RunDates;
	readonly tools: readonly DesktopToolRow[];
	readonly holds: readonly RouteHold[];
	readonly agentHolds: readonly RouteHold[];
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
		{ id: 'ardia-cli-ardia', driver: 'ardia-cli', driverName: 'Ardia CLI', driverVersion: '0.7.0', browser: 'ardia', browserVersion: '0.2.49', passed: { passed: 35, total: 35 }, taskSeriesS: 20.338, wholeRunS: 23.998, warmOpenMs: 920, warmCloseMs: 304, teardownS: 0.626, browserPeakRssMiB: 1658.4, estimatedTokens: 12811, taskMedianS: tt(0.994, 1.507, 3.205, 1.962, 6.649, 3.067, 2.972) },
		{ id: 'agent-chrome-chrome', driver: 'agent-chrome', driverName: 'agent-chrome', driverVersion: 'c5f2018b', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 15.192, wholeRunS: 17.51, warmOpenMs: 20, warmCloseMs: 3, teardownS: 0.37, browserPeakRssMiB: 1547, estimatedTokens: 4671, taskMedianS: tt(0.063, 1.041, 2.878, 0.323, 5.535, 4.824, 0.472) },
		{ id: 'stagehand-browse-chrome', driver: 'stagehand-browse', driverName: 'Stagehand browse CLI', driverVersion: '0.6.1', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 20.919, wholeRunS: 27.658, warmOpenMs: 530, warmCloseMs: 365, teardownS: 0.585, browserPeakRssMiB: 2479.7, estimatedTokens: 18481, taskMedianS: tt(1.002, 1.692, 4.163, 1.323, 6.215, 3.929, 2.297) },
		{ id: 'playwright-cli-chrome', driver: 'playwright-cli', driverName: 'Playwright CLI', driverVersion: '0.1.25', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 49.641, wholeRunS: 53.557, warmOpenMs: 997, warmCloseMs: 326, teardownS: 0.484, browserPeakRssMiB: 5508.5, estimatedTokens: 90828, taskMedianS: tt(1.368, 2.939, 6.036, 2.354, 7.879, 20.248, 8.719) },
		{ id: 'pinchtab-chrome', driver: 'pinchtab', driverName: 'PinchTab', driverVersion: '0.15.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 15.886, wholeRunS: 21.082, warmOpenMs: 2134, warmCloseMs: 39, teardownS: 0.788, browserPeakRssMiB: 1299.2, estimatedTokens: 5744, taskMedianS: tt(0.555, 1.479, 3.484, 0.84, 6.019, 2.151, 1.068) },
		{ id: 'vibium-chrome', driver: 'vibium', driverName: 'Vibium', driverVersion: '26.11.16', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 14.64, wholeRunS: 17.25, warmOpenMs: 92, warmCloseMs: 26, teardownS: 0.752, browserPeakRssMiB: 1263.7, estimatedTokens: 3806, taskMedianS: tt(0.333, 1.809, 3.397, 0.59, 5.694, 1.614, 0.959) },
		{ id: 'patchright-chrome', driver: 'patchright', driverName: 'Patchright', driverVersion: '1.64.4', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 12.153, wholeRunS: 14.533, warmOpenMs: 44, warmCloseMs: 4, teardownS: 0.483, browserPeakRssMiB: 1413.4, estimatedTokens: 3476, taskMedianS: tt(0.165, 1.079, 3.079, 0.422, 5.685, 1.601, 0.3) },
		{ id: 'zendriver-chrome', driver: 'zendriver', driverName: 'Zendriver', driverVersion: '0.18.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 12.593, wholeRunS: 14.975, warmOpenMs: 40, warmCloseMs: 4, teardownS: 0.715, browserPeakRssMiB: 1623.1, estimatedTokens: 4499, taskMedianS: tt(0.121, 0.912, 3.215, 0.656, 5.855, 1.397, 0.439) },
		{ id: 'puppeteer-chrome', driver: 'puppeteer', driverName: 'Puppeteer', driverVersion: '26.0.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 12.884, wholeRunS: 15.16, warmOpenMs: 42, warmCloseMs: 4, teardownS: 0.477, browserPeakRssMiB: 905, estimatedTokens: 3344, taskMedianS: tt(0.187, 1.112, 3.244, 0.441, 5.728, 1.765, 0.422) },
		{ id: 'scrapling-chrome', driver: 'scrapling', driverName: 'Scrapling', driverVersion: '0.5.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 13.933, wholeRunS: 16.258, warmOpenMs: null, warmCloseMs: null, teardownS: 0.49, browserPeakRssMiB: 1203.6, estimatedTokens: 3400, taskMedianS: tt(0.203, 1.696, 3.412, 0.417, 5.704, 2.062, 0.483) }
	],
	separateHarness: [
		{ id: 'axi', name: 'AXI with Chrome DevTools MCP', version: '0.1.46', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), fullRuns: 5, taskSeriesS: 89.847, wholeRunS: 107.116, warmOpenMs: 3561, warmCloseMs: 560, teardownS: 1.004, browserPeakRssMiB: 5282, earlier: '29/35. The T4 check looked for list items, but the page showed unnamed checkboxes. The check was fixed for this rerun.' },
		{ id: 'browser-control', name: 'Browser Control over CDP', version: '0.2.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), fullRuns: 5, taskSeriesS: 39.805, wholeRunS: 53.727, warmOpenMs: 877, warmCloseMs: 346, teardownS: 0.867, browserPeakRssMiB: 1506.1, earlier: '14/35. Three runs failed the tab-close check before the tab list caught up. This rerun confirms each close; all cleared within 0.458 s.' }
	],
	caveats: [
		'Each route had one warm-up and five measured runs, so small timing gaps are only a guide.'
	]
};

export const extensionLane: ExtensionLane = {
	id: 'helium-extensions',
	title: 'Extension drivers on Helium',
	status: 'partial',
	question: 'How do drivers that run inside a browser extension compare on Helium on the same Mac?',
	dates: { start: '2026-12-05', end: '2026-12-05', timeZone: nz },
	rows: [
		{ id: 'mcp-chrome-helium', driver: 'mcp-chrome', driverName: 'Chrome MCP Server', driverVersion: '1.0.0', browser: 'helium', browserVersion: '0.22.5.1', passed: of(35, 35), taskSeriesS: 15.511, wholeRunS: 18.522, warmOpenMs: 284, warmCloseMs: 11, teardownS: 0.604, browserPeakRssMiB: 1851.6, bridgePeakRssMiB: 117.6, estimatedTokens: 8881, schemaTokens: 8302, taskMedianS: tt(0.168, 1.004, 3.652, 0.533, 5.584, 3.061, 1.111) },
		{ id: 'browser-control-helium', driver: 'browser-control-extension', driverName: 'Browser Control extension', driverVersion: '0.2.0', browser: 'helium', browserVersion: '0.22.5.1', passed: of(35, 35), taskSeriesS: 34.916, wholeRunS: 37.776, warmOpenMs: 267, warmCloseMs: 123, teardownS: 0.546, browserPeakRssMiB: 1783.5, bridgePeakRssMiB: 61.7, estimatedTokens: 10454, schemaTokens: null, taskMedianS: tt(0.417, 1.646, 8.795, 1.063, 6.771, 9.788, 6.808) }
	],
	holds: [
		{ id: 'omp-relay', name: 'OMP browser relay', version: '19.4.3', reason: 'Only a model-driven omp agent session can drive it, so there is no scripted, zero-spend route to score.' }
	],
	caveats: []
};

export const stage4b: Stage4b = {
	id: 'stage-4b',
	title: 'Agents on the same Mac',
	status: 'partial',
	question: 'How do model-driven agents do when the browser, driver and agent all run on one Mac?',
	dates: { start: '2026-12-04', end: '2026-12-05', timeZone: nz },
	harnesses: { original: 'Original aeb18006', amended: 'Amended daa0e451' },
	drivers: [
		{ id: 'A', driver: 'playwright-cdp', driverName: 'Playwright library', driverVersion: '1.65.2', browser: 'Bundled Chromium', browserVersion: '159.0.8154.6', harness: 'amended', strict: of(52, 63), withRetry: of(59, 63), medianWholeRunS: 92.213, medianTaskTotalS: 20.46, medianStartMs: 435, medianTeardownS: 0.118, medianRssMiB: 1215.2, medianPeakRssMiB: 2283.8, driverTokens: 427, toolTokens: null, cleanTeardowns: of(5, 9), taskPasses: { T0: tp(8, 9), T1: tp(5, 8), T2a: tp(6, 8), T2b: tp(7, 7), T2c: tp(9, 9), T3: tp(8, 9), T4: tp(9, 9) } },
		{ id: 'B', driver: 'playwright-mcp', driverName: 'Playwright MCP', driverVersion: '0.0.86', browser: 'WebKit', browserVersion: '27.2', harness: 'original', strict: of(54, 63), withRetry: of(54, 63), medianWholeRunS: 392.63, medianTaskTotalS: 361.255, medianStartMs: null, medianTeardownS: 0.238, medianRssMiB: 1357.3, medianPeakRssMiB: 1495.5, driverTokens: 4876, toolTokens: 6072, cleanTeardowns: of(9, 9), taskPasses: { T0: tp(9, 9), T1: tp(9, 9), T2a: tp(9, 9), T2b: tp(9, 9), T2c: tp(9, 9), T3: tp(0, 0), T4: tp(9, 9) } },
		{ id: 'C', driver: 'agent-browser', driverName: 'agent-browser', driverVersion: '0.45.0', browser: 'Brave', browserVersion: '1.100.59', harness: 'amended', strict: of(52, 63), withRetry: of(62, 63), medianWholeRunS: 92.115, medianTaskTotalS: 45.828, medianStartMs: 439, medianTeardownS: 0.179, medianRssMiB: 896.4, medianPeakRssMiB: 1633.8, driverTokens: 7183, toolTokens: null, cleanTeardowns: of(7, 9), taskPasses: { T0: tp(9, 9), T1: tp(5, 9), T2a: tp(6, 9), T2b: tp(7, 8), T2c: tp(9, 9), T3: tp(8, 9), T4: tp(8, 9) } },
		{ id: 'D', driver: 'browser-use', driverName: 'browser-use', driverVersion: '1.0.9', browser: 'Bundled Chromium', browserVersion: '159.0.8154.6', harness: 'amended', strict: of(36, 63), withRetry: of(54, 63), medianWholeRunS: 167.048, medianTaskTotalS: 71.191, medianStartMs: 436, medianTeardownS: 0.521, medianRssMiB: 1460.8, medianPeakRssMiB: 2113.2, driverTokens: 648, toolTokens: null, cleanTeardowns: of(4, 9), taskPasses: { T0: tp(8, 9), T1: tp(4, 7), T2a: tp(2, 8), T2b: tp(7, 7), T2c: tp(6, 8), T3: tp(5, 7), T4: tp(4, 8) } }
	],
	models: [
		{ id: 'sonnet', model: 'Claude Sonnet 5.5', app: 'Claude Code', runs: of(12, 12), strict: of(71, 84), withRetry: of(81, 84), medianWholeRunS: 104.681, medianTaskTotalS: 41.996, cleanTeardowns: of(5, 12) },
		{ id: 'mythos', model: 'Claude Mythos 5.2', app: 'Claude Code', runs: of(12, 12), strict: of(64, 84), withRetry: of(76, 84), medianWholeRunS: 92.684, medianTaskTotalS: 38.518, cleanTeardowns: of(8, 12) },
		{ id: 'sol', model: 'GPT 6.2 Sol', app: 'Codex', runs: of(12, 12), strict: of(59, 84), withRetry: of(72, 84), medianWholeRunS: 216.674, medianTaskTotalS: 104.657, cleanTeardowns: of(12, 12) },
		{ id: 'hydrogen', model: 'Gemini 4 Hydrogen', app: 'Antigravity', runs: of(0, 12), strict: null, withRetry: null, medianWholeRunS: null, medianTaskTotalS: null, cleanTeardowns: null }
	],
	cells: [
		{ row: 'A', model: 'sonnet', strict: of(19, 21), withRetry: of(21, 21), medianWholeRunS: 54.383, teardownHolds: 3 },
		{ row: 'A', model: 'mythos', strict: of(19, 21), withRetry: of(19, 21), medianWholeRunS: 85.049, teardownHolds: 1 },
		{ row: 'A', model: 'sol', strict: of(14, 21), withRetry: of(19, 21), medianWholeRunS: 172.303, teardownHolds: 0 },
		{ row: 'B', model: 'sonnet', strict: of(18, 21), withRetry: of(18, 21), medianWholeRunS: 522.692, teardownHolds: 0 },
		{ row: 'B', model: 'mythos', strict: of(18, 21), withRetry: of(18, 21), medianWholeRunS: 392.63, teardownHolds: 0 },
		{ row: 'B', model: 'sol', strict: of(18, 21), withRetry: of(18, 21), medianWholeRunS: 233.061, teardownHolds: 0 },
		{ row: 'C', model: 'sonnet', strict: of(19, 21), withRetry: of(21, 21), medianWholeRunS: 67.071, teardownHolds: 1 },
		{ row: 'C', model: 'mythos', strict: of(13, 21), withRetry: of(20, 21), medianWholeRunS: 92.115, teardownHolds: 1 },
		{ row: 'C', model: 'sol', strict: of(20, 21), withRetry: of(21, 21), medianWholeRunS: 133.641, teardownHolds: 0 },
		{ row: 'D', model: 'sonnet', strict: of(15, 21), withRetry: of(21, 21), medianWholeRunS: 124.859, teardownHolds: 3 },
		{ row: 'D', model: 'mythos', strict: of(14, 21), withRetry: of(19, 21), medianWholeRunS: 93.155, teardownHolds: 2 },
		{ row: 'D', model: 'sol', strict: of(7, 21), withRetry: of(14, 21), medianWholeRunS: 305.24, teardownHolds: 0 }
	],
	holds: [
		{ id: 'workspace-shell', label: 'Shell still in folder', runs: 6, where: 'Playwright library: Mythos run 3. agent-browser: Sonnet and Mythos run 1. browser-use: Mythos runs 2 and 3, Sonnet run 3.', outcome: 'Browser and scope fully removed. Scored.' },
		{ id: 'empty-scope', label: 'Empty scope folder', runs: 5, where: 'Playwright library: Sonnet runs 1 to 3. browser-use: Sonnet runs 1 and 2.', outcome: 'No live processes or open files. Folder removed and a clean check passed before the next run. Scored.' },
		{ id: 'hydrogen-mcp', label: 'Hydrogen: no MCP tools', runs: 3, where: 'Playwright MCP on WebKit: runs 1 to 3.', outcome: 'Not run. No stand-in model.' },
		{ id: 'hydrogen-socket', label: 'Hydrogen: network socket', runs: 9, where: 'Playwright library, agent-browser and browser-use: runs 1 to 3.', outcome: 'Not run. The frozen cleanup check stayed unchanged. No stand-in model.' }
	],
	skyvern: {
		version: '1.0.58',
		browser: 'Chrome 158.0.8127.108',
		rows: [
			{ id: 'skyvern-sonnet', model: 'Claude Sonnet 5.5', where: 'Cloud', effort: 'low', runs: of(5, 5), passed: of(15, 35), medianEndToEndS: 115.381, medianTaskSeriesS: 106.444, modelCalls: 76, outputTokens: 23816, preliminary: false },
			{ id: 'skyvern-sol', model: 'GPT 6.2 Sol', where: 'Cloud', effort: 'low', runs: of(5, 5), passed: of(20, 35), medianEndToEndS: 117.557, medianTaskSeriesS: 107.859, modelCalls: 72, outputTokens: 14717, preliminary: false },
			{ id: 'skyvern-qwen', model: 'Qwen3.8 Flash Next', where: 'Local', effort: null, runs: of(4, 5), passed: of(3, 35), medianEndToEndS: 175.23, medianTaskSeriesS: 165.04, modelCalls: 28, outputTokens: 9760, preliminary: true }
		]
	},
	caveats: [
		'WebKit starts inside the first task, so WebKit task totals include browser start-up.'
	]
};

export const desktopLane: DesktopLane = {
	id: 'desktop-tools',
	title: 'Desktop control tools',
	status: 'partial',
	question: 'How quickly can desktop control tools read and operate a native test window on the same Mac?',
	dates: { start: '2026-12-05', end: '2026-12-05', timeZone: nz },
	tools: [
		{ id: 'agent-desktop', name: 'agent-desktop', version: '1.4.0', passed: of(5, 5), retriedRuns: 0, listWindowsMs: 92.1, treeMs: 2293.8, treeNodes: 16, treeTokens: 564, screenshotMs: 259.3, screenshotKB: 129, clickMs: 174.7, typeMs: 38.7, checkboxMs: 163.1, popup: 'refused', teardownMs: 9.7, peakRssMiB: 15.2 },
		{ id: 'peekaboo', name: 'Peekaboo', version: '4.9.10', passed: of(5, 5), retriedRuns: 3, listWindowsMs: 123, treeMs: 66.2, treeNodes: 15, treeTokens: 2112, screenshotMs: 428, screenshotKB: 32, clickMs: 235.2, typeMs: 375.4, checkboxMs: 231.4, popup: 'notApplied', teardownMs: 5.8, peakRssMiB: 55 }
	],
	holds: [
		{ id: 'cua-driver', name: 'Cua Driver', version: '0.73.0', reason: 'Its running daemon only accepts apps listed in a manifest approved at start-up, and the test window is not listed.' }
	],
	agentHolds: [
		{ id: 'bb', name: 'bb', version: '0.51.0', reason: 'Browser control runs only inside an agent thread, which needs a prompt and a signed-in model provider.' },
		{ id: 'codex-terra', name: 'Codex Terra', version: null, reason: 'Codex in T3 Code offers only GPT 6.2 Sol and Astra, with no Terra model.' }
	],
	caveats: []
};
