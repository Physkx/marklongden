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
	| 'scrapling'
	| 'webdriver-bidi'
	| 'safaridriver'
	| 'aside-repl'
	| 'aside-mcp'
	| 'cra-mcp'
	| 'cra-cli'
	| 'crest-mcp'
	| 'yab-exec'
	| 'yab-mcp'
	| 'interceptor';

export interface SameMacDriverRow {
	readonly id: string;
	readonly driver: SameMacDriverId;
	readonly driverName: string;
	readonly driverVersion: string;
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly passed: Fraction;
	readonly taskSeriesS: number;
	readonly wholeRunS: number | null;
	readonly coldLaunchMs?: number;
	readonly warmOpenMs: number | null;
	readonly warmCloseMs: number | null;
	readonly teardownS: number | null;
	readonly browserPeakRssMiB: number | null;
	readonly idleRssMiB?: number;
	readonly estimatedTokens: number | null;
	readonly taskMedianS: OrdinaryTaskTimes;
	readonly note?: string;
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
	readonly holds: readonly RouteHold[];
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

export type DesktopPopupResult = 'refused' | 'notApplied' | 'selected';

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
	dates: { start: '2026-12-04', end: '2026-12-10', timeZone: nz },
	runs: '1 warm-up and 5 measured runs per route, seven tasks each',
	rows: [
		{ id: 'playwright-cdp-ardia', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'ardia', browserVersion: '0.2.51-nightly.3', passed: of(35, 35), taskSeriesS: 13.54, wholeRunS: 15.702, coldLaunchMs: 265, warmOpenMs: 11, warmCloseMs: 2, teardownS: 0.247, browserPeakRssMiB: 1888.0, idleRssMiB: 832.0, estimatedTokens: 4947, taskMedianS: tt(0.106, 0.992, 2.808, 0.31, 5.749, 2.853, 0.189), note: 'Ardia 0.2.51-nightly.3 (GPUI build 150 on Chromium 158.0.8127.107, isolated via ARDIA_DATA_DIR) passed 35/35 signed out in 13.540 s (15.702 s whole run, 0.247 s teardown, 832.0 MB attached-idle browser RSS median across 25 samples, 1,888.0 MB peak RSS, compared with 0.2.49 at 11.581 s, 797.5 MB attached-idle, and 1,416.5 MB peak, with live Daily Mail T3 spanning 2.120 to 5.632 s).' },
		{ id: 'playwright-cdp-edge', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'edge', browserVersion: '158.0.4370.45', passed: of(35, 35), taskSeriesS: 11.636, wholeRunS: 13.527, coldLaunchMs: 259, warmOpenMs: 71, warmCloseMs: 4, teardownS: 0.055, browserPeakRssMiB: 1689.4, idleRssMiB: 1192.3, estimatedTokens: 3771, taskMedianS: tt(0.078, 0.972, 2.891, 0.303, 5.439, 1.712, 0.189) },
		{ id: 'playwright-cdp-chromium', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'chromium', browserVersion: '160.0.8194.0', passed: of(35, 35), taskSeriesS: 11.654, wholeRunS: 13.49, coldLaunchMs: 193, warmOpenMs: 50, warmCloseMs: 4, teardownS: 0.035, browserPeakRssMiB: 2496.2, idleRssMiB: 860.4, estimatedTokens: 3819, taskMedianS: tt(0.059, 0.948, 2.708, 0.309, 5.426, 2.024, 0.185) },
		{ id: 'playwright-cdp-cra', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'cra', browserVersion: '0.1.67', passed: of(35, 35), taskSeriesS: 11.855, wholeRunS: 14.747, coldLaunchMs: 501, warmOpenMs: 94, warmCloseMs: 3, teardownS: 0.188, browserPeakRssMiB: 1184.0, idleRssMiB: 660.4, estimatedTokens: 4150, taskMedianS: tt(0.08, 0.954, 2.733, 0.331, 5.548, 1.948, 0.207), note: 'Cra 0.1.67 (Chromium 159.0.8154.74, isolated via CRA_DATA_DIR and CRA_TEST_BACKGROUND=1) passed 35/35 signed out in 11.855 s (14.747 s whole run, 0.188 s teardown, 660.4 MB attached-idle browser RSS median across 40 samples, and 1,184.0 MB scoped browser peak).' },
		{ id: 'playwright-cdp-comet', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'comet', browserVersion: '157.0.8103.366', passed: of(35, 35), taskSeriesS: 11.863, wholeRunS: 13.74, coldLaunchMs: 233, warmOpenMs: 125, warmCloseMs: 2, teardownS: 0.037, browserPeakRssMiB: 3042, idleRssMiB: 1077.7, estimatedTokens: 3718, taskMedianS: tt(0.149, 1.016, 2.749, 0.388, 5.46, 1.793, 0.301) },
		{ id: 'playwright-cdp-ego-lite', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'ego-lite', browserVersion: '0.6.4.28', passed: of(35, 35), taskSeriesS: 11.96, wholeRunS: 13.82, coldLaunchMs: 200, warmOpenMs: 108, warmCloseMs: 39, teardownS: 0.036, browserPeakRssMiB: 1932.6, idleRssMiB: 895.7, estimatedTokens: 3817, taskMedianS: tt(0.131, 1.007, 2.752, 0.366, 5.488, 1.759, 0.281) },
		{ id: 'playwright-cdp-chrome', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 11.961, wholeRunS: 14.142, warmOpenMs: 35, warmCloseMs: 4, teardownS: 0.304, browserPeakRssMiB: 1601.6, estimatedTokens: 4717, taskMedianS: tt(0.067, 0.991, 3.083, 0.342, 5.543, 1.74, 0.199) },
		{ id: 'cdp-share-chrome', driver: 'cdp-share', driverName: 'Playwright via cdp-share', driverVersion: '0.2.1', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 12.083, wholeRunS: 14.402, warmOpenMs: 35, warmCloseMs: 4, teardownS: 0.609, browserPeakRssMiB: 1582.7, estimatedTokens: 4717, taskMedianS: tt(0.062, 1.103, 2.785, 0.331, 5.525, 2.032, 0.199) },
		{ id: 'playwright-cdp-dia', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'dia', browserVersion: '1.60.1', passed: of(35, 35), taskSeriesS: 12.262, wholeRunS: 14.477, coldLaunchMs: 277, warmOpenMs: 84, warmCloseMs: 1, teardownS: 0.155, browserPeakRssMiB: 1580.9, idleRssMiB: 694.1, estimatedTokens: 238, taskMedianS: tt(0.064, 0.953, 2.807, 0.303, 5.689, 2.195, 0.163), note: 'Dia 1.60.1 (Chromium 158.0.8127.108, upgraded from 1.58.2 with explicit 1280x820 viewport sizing on unwindowed CDP targets) passed 35/35 signed out in 12.262 s (14.477 s whole run, 0.155 s teardown, 694.1 MB attached-idle browser RSS median across 50 samples, 1,580.9 MB peak RSS, and 238 compact task-summary JSON tokens from 951 B / 4).' },
		{ id: 'playwright-cdp-ace', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'ace', browserVersion: '150.0.7928.0', passed: of(35, 35), taskSeriesS: 12.358, wholeRunS: 14.845, coldLaunchMs: 341, warmOpenMs: 14, warmCloseMs: 4, teardownS: 0.372, browserPeakRssMiB: 1937.0, idleRssMiB: 1050.8, estimatedTokens: 238, taskMedianS: tt(0.074, 0.989, 2.883, 0.326, 5.712, 1.978, 0.191), note: 'Ace 150.0.7928.0 (Chromium 150.0.7928.0) passed 35/35 signed out in 12.358 s (14.845 s whole run, 0.372 s teardown, 1,050.8 MB attached-idle browser RSS median across 50 samples, 1,937.0 MB peak RSS, and 238 compact task-summary JSON tokens from 951 B / 4).' },
		{ id: 'playwright-cdp-aside', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'aside', browserVersion: '2.0.2649.138', passed: of(35, 35), taskSeriesS: 12.397, wholeRunS: 14.599, coldLaunchMs: 201, warmOpenMs: 179, warmCloseMs: 13, teardownS: 0.213, browserPeakRssMiB: 1989.5, idleRssMiB: 804.0, estimatedTokens: 5555, taskMedianS: tt(0.129, 0.998, 2.859, 0.342, 5.559, 2.367, 0.256), note: 'Aside 2.0.2649.138 (Chromium 159.0.8154.59) passed 35/35 signed out in 12.397 s (14.599 s whole run, 0.213 s teardown, 804.0 MB attached-idle browser RSS median across 25 samples, 1,989.5 MB scoped browser peak, 351.0 MB resident Aside Daemon peak, and 2,337.1 MB highest simultaneous browser-plus-daemon sample, compared with 1.0.1125.1 at 12.183 s, 1,844.4 MB browser peak plus 2,243.5 MB first-run daemon extraction peak, and 1.156 s teardown).' },
		{ id: 'aside-mcp-aside', driver: 'aside-mcp', driverName: 'Aside MCP (stdio)', driverVersion: '1.26.1126.1735', browser: 'aside', browserVersion: '2.0.2649.138', passed: of(35, 35), taskSeriesS: 13.425, wholeRunS: null, warmOpenMs: null, warmCloseMs: null, teardownS: null, browserPeakRssMiB: null, estimatedTokens: 734, taskMedianS: tt(0.301, 0.614, 1.54, 0.875, 6.621, 1.28, 2.143), note: 'Aside MCP (aside mcp stdio JSON-RPC against an empty dedicated agent profile in an already-open Aside 2.0.2649.138 instance) passed 35/35 in 13.425 s, emitting 734 median response tokens plus 2,390 fixed tool-definition tokens across 4 tools (browser_profiles, repl, memory_search, exec) for 3,124 total tokens.' },
		{ id: 'playwright-cdp-crest', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'crest', browserVersion: '0.12.0', passed: of(35, 35), taskSeriesS: 13.593, wholeRunS: 15.982, coldLaunchMs: 438, warmOpenMs: 70, warmCloseMs: 1, teardownS: 0.154, browserPeakRssMiB: 1118.2, idleRssMiB: 650.4, estimatedTokens: 238, taskMedianS: tt(0.071, 0.966, 2.898, 0.782, 6.184, 2.09, 0.193), note: 'Crest 0.12.0 (Chromium 158.0.8127.108, explicit 1280x820 viewport on unwindowed CDP targets) passed 35/35 signed out in 13.593 s (15.982 s whole run, 0.154 s teardown, 650.4 MB attached-idle browser RSS median across 45 samples, 1,118.2 MB lowest Playwright CDP browser peak RSS, and 238 compact task-summary JSON tokens from 951 B / 4).' },
		{ id: 'aside-repl-aside', driver: 'aside-repl', driverName: 'Aside REPL CLI', driverVersion: '1.26.1126.1735', browser: 'aside', browserVersion: '2.0.2649.138', passed: of(35, 35), taskSeriesS: 14.415, wholeRunS: null, warmOpenMs: null, warmCloseMs: null, teardownS: null, browserPeakRssMiB: null, estimatedTokens: 552, taskMedianS: tt(0.47, 0.803, 1.658, 1.032, 6.694, 1.425, 2.232), note: 'Aside REPL CLI (aside repl in an incognito context inside an already-open Aside 2.0.2649.138 instance) passed 35/35 in 14.415 s with 0 tool-definition tokens and 552 median stdout tokens (2,242 B, with T3 reading a 16,439 B in-REPL ARIA ref snapshot tree).' },
		{ id: 'opencode-browse-chrome', driver: 'opencode-browse', driverName: 'OpenCode Browse', driverVersion: '0.3.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 14.417, wholeRunS: 17.349, warmOpenMs: 92, warmCloseMs: 31, teardownS: 0.708, browserPeakRssMiB: 2609.1, estimatedTokens: null, taskMedianS: tt(0.143, 0.776, 2.27, 0.608, 6.169, 2.242, 2.218) },
		{ id: 'browsermcp-chrome', driver: 'browsermcp', driverName: 'Browser MCP', driverVersion: '2.5.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: { passed: 35, total: 35 }, taskSeriesS: 15.232, wholeRunS: 17.889, warmOpenMs: 224, warmCloseMs: 20, teardownS: 0.956, browserPeakRssMiB: 2307.5, estimatedTokens: 7630, taskMedianS: tt(0.222, 0.9, 1.71, 1.152, 5.767, 2.399, 2.736) },
		{ id: 'ardia-cli-ardia', driver: 'ardia-cli', driverName: 'Ardia CLI', driverVersion: '0.7.0', browser: 'ardia', browserVersion: '0.2.51-nightly.3', passed: { passed: 35, total: 35 }, taskSeriesS: 20.598, wholeRunS: 23.837, coldLaunchMs: 466, warmOpenMs: 575, warmCloseMs: 262, teardownS: 0.704, browserPeakRssMiB: 1636.8, idleRssMiB: 757.5, estimatedTokens: 16250, taskMedianS: tt(1.004, 1.59, 3.099, 1.526, 6.747, 3.487, 3.009), note: 'Ardia 0.2.51-nightly.3 (GPUI build 150) + Command Line 0.7.0 passed 35/35 across r01 to r05 in 20.598 s (23.837 s whole run, 757.5 MB attached-idle RSS across 25 samples, 1,636.8 MB browser peak plus 151.4 MB CLI/daemon peak, cutting warm tab open from 920 ms on 0.2.49 to 575 ms and warm close from 304 ms to 262 ms by opening background session targets without mutating visible sidebar tabs; the first, unscored run from a copied 0.2.49 profile passed 4/7 and the next five passed 35/35).' },
		{ id: 'agent-chrome-chrome', driver: 'agent-chrome', driverName: 'agent-chrome', driverVersion: 'c5f2018b', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 15.192, wholeRunS: 17.51, warmOpenMs: 20, warmCloseMs: 3, teardownS: 0.37, browserPeakRssMiB: 1547, estimatedTokens: 4671, taskMedianS: tt(0.063, 1.041, 2.878, 0.323, 5.535, 4.824, 0.472) },
		{ id: 'stagehand-browse-chrome', driver: 'stagehand-browse', driverName: 'Stagehand browse CLI', driverVersion: '0.6.1', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 20.919, wholeRunS: 27.658, warmOpenMs: 530, warmCloseMs: 365, teardownS: 0.585, browserPeakRssMiB: 2479.7, estimatedTokens: 18481, taskMedianS: tt(1.002, 1.692, 4.163, 1.323, 6.215, 3.929, 2.297) },
		{ id: 'playwright-cli-chrome', driver: 'playwright-cli', driverName: 'Playwright CLI', driverVersion: '0.1.25', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 49.641, wholeRunS: 53.557, warmOpenMs: 997, warmCloseMs: 326, teardownS: 0.484, browserPeakRssMiB: 5508.5, estimatedTokens: 90828, taskMedianS: tt(1.368, 2.939, 6.036, 2.354, 7.879, 20.248, 8.719) },
		{ id: 'pinchtab-chrome', driver: 'pinchtab', driverName: 'PinchTab', driverVersion: '0.15.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 15.886, wholeRunS: 21.082, warmOpenMs: 2134, warmCloseMs: 39, teardownS: 0.788, browserPeakRssMiB: 1299.2, estimatedTokens: 5744, taskMedianS: tt(0.555, 1.479, 3.484, 0.84, 6.019, 2.151, 1.068) },
		{ id: 'cra-mcp-cra', driver: 'cra-mcp', driverName: 'Cra MCP (stdio)', driverVersion: '0.1.67', browser: 'cra', browserVersion: '0.1.67', passed: of(35, 35), taskSeriesS: 16.466, wholeRunS: 22.302, coldLaunchMs: 458, warmOpenMs: 25, warmCloseMs: 1, teardownS: 0.095, browserPeakRssMiB: 1871.9, idleRssMiB: 658.3, estimatedTokens: 15259, taskMedianS: tt(0.145, 1.553, 3.512, 1.524, 5.423, 3.236, 1.214), note: 'Cra MCP (Cra --mcp stdio JSON-RPC over a 0700 Unix socket in Cra 0.1.67s default hardened mode with allowsScripts=false and allowsHistory=false) passed 35/35 in 16.466 s (22.302 s whole run, 25.4 ms warm background tab open, 0.7 ms close, 658.3 MB attached-idle RSS across 55 samples, 1,871.9 MB browser peak, 1,893.8 MB simultaneous combined peak), emitting 15,259 median text tokens (50,281 wire tokens including T4s inline base64 JPEG screenshot) plus 7,906 schema tokens across 34 default tools (8,027 across 35 tools with page_evaluate).' },
		{ id: 'cra-cli-cra', driver: 'cra-cli', driverName: 'Cra CLI', driverVersion: '0.1.67', browser: 'cra', browserVersion: '0.1.67', passed: of(35, 35), taskSeriesS: 16.795, wholeRunS: 22.599, coldLaunchMs: 430, warmOpenMs: 42, warmCloseMs: 20, teardownS: 0.097, browserPeakRssMiB: 1835.5, idleRssMiB: 656.8, estimatedTokens: 15521, taskMedianS: tt(0.098, 1.618, 3.464, 1.561, 5.497, 3.281, 1.061), note: 'Cra CLI (Cra --cli --json --session bench in Cra 0.1.67s default hardened mode with allowsScripts=false) passed 35/35 in 16.795 s (22.599 s whole run, 42.1 ms warm background tab open, 20.0 ms close, 656.8 MB attached-idle RSS across 55 samples, 1,835.5 MB browser peak, 1,849.7 MB simultaneous combined peak) with 0 tool-definition tokens (829 tokens in cra skill) and 15,521 median stdout tokens (62,529 B, writing screenshots to temp files instead of stdout).' },
		{ id: 'yab-exec-yab', driver: 'yab-exec', driverName: 'Yab Exec CLI', driverVersion: '0.58.0', browser: 'yab', browserVersion: '0.58.0', passed: of(35, 35), taskSeriesS: 18.373, wholeRunS: 21.096, coldLaunchMs: 85, warmOpenMs: 742, warmCloseMs: 23, teardownS: 0.161, browserPeakRssMiB: 2498.7, idleRssMiB: 151.4, estimatedTokens: 347, taskMedianS: tt(0.563, 2.084, 4.215, 1.002, 5.903, 2.79, 1.796), note: 'Yab Exec CLI (yab exec --json over Yab 0.58.0s local Unix socket with no external CDP port exposed) passed 35/35 in 18.373 s (21.096 s whole run, 85 ms cold daemon socket launch, 742 ms warm CEF tab open, 23 ms close, 151.4 MB pre-tab daemon idle RSS, 2,498.7 MB CEF peak RSS) with 0 tool-definition tokens (1,785 tokens in yab skill) and 347 median stdout tokens (1,386 B).' },
		{ id: 'yab-mcp-yab', driver: 'yab-mcp', driverName: 'Yab MCP (stdio)', driverVersion: '0.58.0', browser: 'yab', browserVersion: '0.58.0', passed: of(35, 35), taskSeriesS: 18.921, wholeRunS: 21.837, coldLaunchMs: 315, warmOpenMs: 762, warmCloseMs: 1, teardownS: 0.161, browserPeakRssMiB: 2640.5, idleRssMiB: 153.0, estimatedTokens: 45894, taskMedianS: tt(0.552, 1.981, 4.198, 0.984, 5.898, 3.467, 1.694), note: 'Yab MCP (yab mcp stdio JSON-RPC on Yab 0.58.0) passed 35/35 in 18.921 s (21.837 s whole run, 762 ms warm CEF tab open, 1 ms close, 153.0 MB pre-tab daemon idle RSS, 2,640.5 MB CEF peak RSS), emitting 45,894 median response tokens (183,575 B) plus 16,176 initial schema tokens across 79 tools (64,703 B).' },
		{ id: 'vibium-chrome', driver: 'vibium', driverName: 'Vibium', driverVersion: '26.11.16', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 14.64, wholeRunS: 17.25, warmOpenMs: 92, warmCloseMs: 26, teardownS: 0.752, browserPeakRssMiB: 1263.7, estimatedTokens: 3806, taskMedianS: tt(0.333, 1.809, 3.397, 0.59, 5.694, 1.614, 0.959) },
		{ id: 'patchright-chrome', driver: 'patchright', driverName: 'Patchright', driverVersion: '1.64.4', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 12.153, wholeRunS: 14.533, warmOpenMs: 44, warmCloseMs: 4, teardownS: 0.483, browserPeakRssMiB: 1413.4, estimatedTokens: 3476, taskMedianS: tt(0.165, 1.079, 3.079, 0.422, 5.685, 1.601, 0.3) },
		{ id: 'zendriver-chrome', driver: 'zendriver', driverName: 'Zendriver', driverVersion: '0.18.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 12.593, wholeRunS: 14.975, warmOpenMs: 40, warmCloseMs: 4, teardownS: 0.715, browserPeakRssMiB: 1623.1, estimatedTokens: 4499, taskMedianS: tt(0.121, 0.912, 3.215, 0.656, 5.855, 1.397, 0.439) },
		{ id: 'puppeteer-chrome', driver: 'puppeteer', driverName: 'Puppeteer', driverVersion: '26.0.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 12.884, wholeRunS: 15.16, warmOpenMs: 42, warmCloseMs: 4, teardownS: 0.477, browserPeakRssMiB: 905, estimatedTokens: 3344, taskMedianS: tt(0.187, 1.112, 3.244, 0.441, 5.728, 1.765, 0.422) },
		{ id: 'scrapling-chrome', driver: 'scrapling', driverName: 'Scrapling', driverVersion: '0.5.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), taskSeriesS: 13.933, wholeRunS: 16.258, warmOpenMs: null, warmCloseMs: null, teardownS: 0.49, browserPeakRssMiB: 1203.6, estimatedTokens: 3400, taskMedianS: tt(0.203, 1.696, 3.412, 0.417, 5.704, 2.062, 0.483) },
		{ id: 'safaridriver-safari', driver: 'safaridriver', driverName: 'safaridriver (W3C WebDriver)', driverVersion: '27.2', browser: 'safari', browserVersion: '27.2', passed: of(35, 35), taskSeriesS: 12.845, wholeRunS: 13.965, coldLaunchMs: 626, warmOpenMs: 9, warmCloseMs: 29, teardownS: 0.312, browserPeakRssMiB: 1183.8, idleRssMiB: 607.2, estimatedTokens: 862, taskMedianS: tt(0.054, 1.734, 3.022, 0.276, 5.31, 1.486, 0.473), note: 'Safari 27.2 passed 35/35 over W3C WebDriver HTTP once Allow remote automation was enabled (receipt driver key recorded webdriver-bidi), plus 30/42 across C01 to C14 (10/14 per run). Whole run (13.965 s) includes session.close() (0.312 s), and 862 estimates W3C JSON bytes/4.' },
		{ id: 'webdriver-bidi-zen', driver: 'webdriver-bidi', driverName: 'WebDriver BiDi', driverVersion: 'W3C BiDi', browser: 'zen', browserVersion: '1.25b', passed: of(31, 35), taskSeriesS: 12.422, wholeRunS: 15.021, coldLaunchMs: 434, warmOpenMs: 54, warmCloseMs: 3, teardownS: 0.067, browserPeakRssMiB: 3516.2, idleRssMiB: 3034.9, estimatedTokens: 11814, taskMedianS: tt(0.085, 0.967, 3.304, 0.311, 5.489, 2.192, 0.101), note: 'Zen passed 7/7 in r05 and missed 4 T2a demo-login redirects across r01-r04.' },
		{ id: 'interceptor-chrome', driver: 'interceptor', driverName: 'Interceptor CLI', driverVersion: '2.1.20', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(34, 35), taskSeriesS: 17.75, wholeRunS: 19.068, coldLaunchMs: 593, warmOpenMs: 61, warmCloseMs: 47, teardownS: 0.3, browserPeakRssMiB: 2502.5, estimatedTokens: 18616, taskMedianS: tt(0.446, 1.821, 3.49, 0.717, 5.956, 4.275, 0.894), note: 'Interceptor 2.1.20 (macOS-only test, Elastic-2.0, unpacked MV3 extension loaded via CDP Extensions.loadUnpacked over WebSocket 127.0.0.1:19222, 47.7 MB daemon peak RSS) passed 34/35 in active-tab parity mode (--activate plus T2c polling) and 25/35 in default background-tab mode (Daily Mail stayed blank without --activate; in WebSocket fallback without the system Native Messaging manifest, periodic connectNative retries aborted in-flight waits with native port disconnected, causing 0/5 T2c in default mode and the single r01 T4 miss here). Its MCP server (7 tools, 4,598 schema tokens, UNTRUSTED prompt-injection fences) passed 6/7 in 28.71 s (15,480 response tokens); coverage reached 23/42 on C01 to C14, 5/5 on auth-loss detection (303 ms median), and 11/12 on DOM friction (C15-C18). All 7/7 DOM read surfaces masked password fields (***SECURE***), but plain interceptor type without --secret logged plaintext passwords to daemon.log.' },
		{ id: 'crest-mcp-crest', driver: 'crest-mcp', driverName: 'Crest MCP (stdio)', driverVersion: '0.12.0', browser: 'crest', browserVersion: '0.12.0', passed: of(35, 35), taskSeriesS: 20.907, wholeRunS: null, warmOpenMs: 3, warmCloseMs: 73, teardownS: null, browserPeakRssMiB: 1883.7, estimatedTokens: 4561, taskMedianS: tt(0.392, 0.612, 3.324, 0.635, 5.83, 0.765, 8.882), note: 'Crest MCP (29 tools, 4,598 schema tokens, Space-scoped tabs over com.pauldavis.crest.sock) failed closed until interactively enabled in Crest Settings > Agents and approved in foreground (runs_scripts enabled by user), then passed 35/35 in 20.907 s (3 ms warm open, 73 ms close, 4,561 response tokens, 0.765 s on Daily Mail), redacted filled passwords across both take_snapshot and read_page_text (0 leaks), passed 5/5 on auth-loss (1,190 ms median), and scored 9/12 on DOM friction (9/9 on C16-C18; 0/3 on C15 because Crest MCP exposes no file-upload tool).' }
	],
	separateHarness: [
		{ id: 'axi', name: 'AXI with Chrome DevTools MCP', version: '0.1.46', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), fullRuns: 5, taskSeriesS: 89.847, wholeRunS: 107.116, warmOpenMs: 3561, warmCloseMs: 560, teardownS: 1.004, browserPeakRssMiB: 5282, earlier: '29/35. The T4 check looked for list items, but the page showed unnamed checkboxes. The check was fixed for this rerun.' },
		{ id: 'browser-control', name: 'Browser Control over CDP', version: '0.2.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(35, 35), fullRuns: 5, taskSeriesS: 39.805, wholeRunS: 53.727, warmOpenMs: 877, warmCloseMs: 346, teardownS: 0.867, browserPeakRssMiB: 1506.1, earlier: '14/35. Three runs failed the tab-close check before the tab list caught up. This rerun confirms each close; all cleared within 0.458 s.' }
	],
	holds: [],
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
	dates: { start: '2026-12-04', end: '2026-12-11', timeZone: nz },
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
		{ id: 'hydrogen', model: 'Gemini 4 Hydrogen', app: 'Antigravity', runs: of(12, 12), strict: of(69, 84), withRetry: of(77, 84), medianWholeRunS: 178.815, medianTaskTotalS: 40.599, cleanTeardowns: of(12, 12) }
	],
	cells: [
		{ row: 'A', model: 'sonnet', strict: of(19, 21), withRetry: of(21, 21), medianWholeRunS: 54.383, teardownHolds: 3 },
		{ row: 'A', model: 'mythos', strict: of(19, 21), withRetry: of(19, 21), medianWholeRunS: 85.049, teardownHolds: 1 },
		{ row: 'A', model: 'sol', strict: of(14, 21), withRetry: of(19, 21), medianWholeRunS: 172.303, teardownHolds: 0 },
		{ row: 'A', model: 'hydrogen', strict: of(21, 21), withRetry: of(21, 21), medianWholeRunS: 112.977, teardownHolds: 0 },
		{ row: 'B', model: 'sonnet', strict: of(18, 21), withRetry: of(18, 21), medianWholeRunS: 522.692, teardownHolds: 0 },
		{ row: 'B', model: 'mythos', strict: of(18, 21), withRetry: of(18, 21), medianWholeRunS: 392.63, teardownHolds: 0 },
		{ row: 'B', model: 'sol', strict: of(18, 21), withRetry: of(18, 21), medianWholeRunS: 233.061, teardownHolds: 0 },
		{ row: 'B', model: 'hydrogen', strict: of(16, 21), withRetry: of(16, 21), medianWholeRunS: 365.063, teardownHolds: 0 },
		{ row: 'C', model: 'sonnet', strict: of(19, 21), withRetry: of(21, 21), medianWholeRunS: 67.071, teardownHolds: 1 },
		{ row: 'C', model: 'mythos', strict: of(13, 21), withRetry: of(20, 21), medianWholeRunS: 92.115, teardownHolds: 1 },
		{ row: 'C', model: 'sol', strict: of(20, 21), withRetry: of(21, 21), medianWholeRunS: 133.641, teardownHolds: 0 },
		{ row: 'C', model: 'hydrogen', strict: of(20, 21), withRetry: of(20, 21), medianWholeRunS: 119.03, teardownHolds: 0 },
		{ row: 'D', model: 'sonnet', strict: of(15, 21), withRetry: of(21, 21), medianWholeRunS: 124.859, teardownHolds: 3 },
		{ row: 'D', model: 'mythos', strict: of(14, 21), withRetry: of(19, 21), medianWholeRunS: 93.155, teardownHolds: 2 },
		{ row: 'D', model: 'sol', strict: of(7, 21), withRetry: of(14, 21), medianWholeRunS: 305.24, teardownHolds: 0 },
		{ row: 'D', model: 'hydrogen', strict: of(12, 21), withRetry: of(20, 21), medianWholeRunS: 206.882, teardownHolds: 0 }
	],
	holds: [
		{ id: 'workspace-shell', label: 'Shell still in folder', runs: 6, where: 'Playwright library: Mythos run 3. agent-browser: Sonnet and Mythos run 1. browser-use: Mythos runs 2 and 3, Sonnet run 3.', outcome: 'Browser and scope fully removed. Scored.' },
		{ id: 'empty-scope', label: 'Empty scope folder', runs: 5, where: 'Playwright library: Sonnet runs 1 to 3. browser-use: Sonnet runs 1 and 2.', outcome: 'No live processes or open files. Folder removed and a clean check passed before the next run. Scored.' }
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
	dates: { start: '2026-12-05', end: '2026-12-10', timeZone: nz },
	tools: [
		{ id: 'agent-desktop', name: 'agent-desktop', version: '1.4.0', passed: of(5, 5), retriedRuns: 0, listWindowsMs: 92.1, treeMs: 2293.8, treeNodes: 16, treeTokens: 564, screenshotMs: 259.3, screenshotKB: 129, clickMs: 174.7, typeMs: 38.7, checkboxMs: 163.1, popup: 'refused', teardownMs: 9.7, peakRssMiB: 15.2 },
		{ id: 'peekaboo', name: 'Peekaboo', version: '4.9.10', passed: of(5, 5), retriedRuns: 3, listWindowsMs: 123, treeMs: 66.2, treeNodes: 15, treeTokens: 2112, screenshotMs: 428, screenshotKB: 32, clickMs: 235.2, typeMs: 375.4, checkboxMs: 231.4, popup: 'notApplied', teardownMs: 5.8, peakRssMiB: 55 },
		{ id: 'interceptor', name: 'Interceptor (bridge)', version: '2.1.20', passed: of(5, 5), retriedRuns: 0, listWindowsMs: 37.8, treeMs: 96.9, treeNodes: 79, treeTokens: 967, screenshotMs: 57.4, screenshotKB: 20, clickMs: 126.8, typeMs: 36.3, checkboxMs: 108.1, popup: 'selected', teardownMs: 6, peakRssMiB: 56.6 }
	],
	holds: [
		{ id: 'cua-driver', name: 'Cua Driver', version: '0.73.0', reason: 'Its running daemon only accepts apps listed in a manifest approved at start-up, and the test window is not listed.' },
		{ id: 'aside-computer-use', name: 'Aside Computer Use MCP', version: '1.26.1126.1735', reason: 'aside mcp --computer-use (Aside 2.0.2649.138, 201 tool-definition tokens / 801 chars for 1 repl tool, 54.5 ms init) fails closed by default behind Settings > Capabilities > Computer Use.' }
	],
	agentHolds: [
		{ id: 'bb', name: 'bb', version: '0.51.0', reason: 'Browser control runs only inside an agent thread, which needs a prompt and a signed-in model provider.' }
	],
	caveats: []
};

export interface BskLocalRow {
	readonly browser: BrowserId;
	readonly version: string;
	readonly core: Fraction;
	readonly strict: Fraction;
	readonly capability: Fraction;
	readonly medianTaskS: number;
	readonly p90TaskS: number;
	readonly medianOutputTokens: number;
	readonly medianRssMB: number | null;
	readonly peakRssMB: number | null;
}

export const bskLocal: { readonly rows: readonly BskLocalRow[]; readonly note: string } = {
	rows: [
		{ browser: 'helium', version: '0.22.5.1', core: of(24, 24), strict: of(36, 42), capability: of(36, 42), medianTaskS: 1.12, p90TaskS: 15.87, medianOutputTokens: 1386, medianRssMB: 1994.9, peakRssMB: 3225.0 },
		{ browser: 'ego-lite', version: '0.6.4.23', core: of(24, 24), strict: of(36, 42), capability: of(36, 42), medianTaskS: 1.16, p90TaskS: 16.2, medianOutputTokens: 1386, medianRssMB: 2530.6, peakRssMB: 5838.5 },
		{ browser: 'chromium', version: '160.0.8194.0', core: of(24, 24), strict: of(36, 42), capability: of(36, 42), medianTaskS: 1.09, p90TaskS: 15.03, medianOutputTokens: 1482, medianRssMB: 2934.5, peakRssMB: 7197.2 },
		{ browser: 'ardia', version: '0.2.51-nightly.3', core: of(24, 24), strict: of(32, 42), capability: of(32, 42), medianTaskS: 0.99, p90TaskS: 11.19, medianOutputTokens: 1385, medianRssMB: 2070.1, peakRssMB: 3351.7 },
		{ browser: 'cra', version: '0.1.67', core: of(24, 24), strict: of(33, 42), capability: of(33, 42), medianTaskS: 1.02, p90TaskS: 14.34, medianOutputTokens: 1383, medianRssMB: 1999.2, peakRssMB: 3490.6 },
		{ browser: 'aside', version: '2.0.2649.138', core: of(24, 24), strict: of(33, 42), capability: of(33, 42), medianTaskS: 1.33, p90TaskS: 16.16, medianOutputTokens: 1385, medianRssMB: null, peakRssMB: null }
	],
	note: 'Phase B BrowserSkill 0.6.0 Local mode unlocked C08 upload and C09 download on Helium, Ego Lite, and Chromium (30/42 -> 36/42 strict), lifted Ardia 0.2.51-nightly.3 (GPUI rebuild, via ARDIA_DATA_DIR) from 20/42 (0.2.49 Remote) to 32/42 strict (its C09, C11, and C12 misses traced to a zero-byte fixture link, no geolocation grant on the BrowserSkill route, and BrowserSkill PDF text modes; 0.99 s 66-trial median task, 11.19 s linearly interpolated P90, 2,070.1 MB median RSS and 3,351.7 MB peak across 1,142 samples vs 7,825 MB peak on 0.2.49 Remote), scored 33/42 on Cra 0.1.67 (via CRA_DATA_DIR/Extensions/browserskill, 1.02 s 66-trial median task, 14.34 s linearly interpolated P90, 1,999.2 MB median RSS and 3,490.6 MB peak across 1,217 samples, sweeping 3/3 on C01 to C08, C10, C13, and C14 while C09, C11, and C12 scored 0/3 under BrowserSkills extension transport, though Cras own native MCP/CLI passed windowless download and PDF export), and scored 33/42 on Aside 2.0.2649.138 (3/3 C08 and C09, with C14 screenshot_full returning permission_denied), while T5 ran in a normal session (warm_possible) because unpacked extensions start disabled in incognito. Output token figures estimate ceil(task stdout bytes / 4) across the 66 trials in runs 1 to 3 (24 core plus 42 coverage). Across all 5 Stage 1 core repeats, Cra 0.1.67 passed 40/40 (10.83 s T0 to T4 median sum, 94,974 eight-task estimated tokens, 5/5 T5 in 0.39 s), Ardia 0.2.51-nightly.3 passed 40/40 (up from 38/40 on 0.2.49 Remote, 11.63 s T0 to T4 median sum, 97,418 eight-task estimated tokens, 5/5 T5 in 0.40 s), and Aside 2.0.2649.138 passed 40/40 (13.26 s T0 to T4 median sum, 92,912 eight-task estimated tokens, 5/5 T5 in 0.54 s, with RSS unsampled on Aside before uninstalling BrowserSkill).'
};
