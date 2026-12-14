import type {
	BrowserId,
	DriverId,
	DriverInfo,
	DriverMatrixCell,
	Fraction,
	OrdinaryTaskId,
	OrdinaryTaskTimes,
	RunDates,
	StageBase
} from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;
const tt = (T1: number, T2a: number, T2b: number, T3: number, T4: number): OrdinaryTaskTimes => ({ T1, T2a, T2b, T3, T4 });
const tm = (T1: number | null, T2a: number | null, T2b: number | null, T3: number | null, T4: number | null): TaskMedians => ({ T1, T2a, T2b, T3, T4 });
const m = (passed: number, total: number, topology?: 'same-mac'): DriverMatrixCell =>
	topology ? { status: 'measured', passed, total, topology } : { status: 'measured', passed, total };
const of = (passed: number, total: number): Fraction => ({ passed, total });

export type TaskMedians = Readonly<Record<OrdinaryTaskId, number | null>>;

export const sumOfTaskMedians = (times: TaskMedians): number | null => {
	const values = Object.values(times);
	return values.every((value) => value !== null) ? values.reduce((sum, value) => sum + value, 0) : null;
};

export interface LocalDriverCohortRow {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly driver: DriverId;
	readonly passed: number;
	readonly total: number;
	readonly taskMedianS: TaskMedians;
	readonly coldStartMs: number;
	readonly warmStartMs: number;
	readonly shutdownMs: number;
}

export interface DriverCohortRow {
	readonly driver: DriverId;
	readonly passed: number;
	readonly total: number;
	readonly medianAttachMs: number;
	readonly taskMedianS: OrdinaryTaskTimes;
}

export interface DriverCohort {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly note: string | null;
	readonly rows: readonly DriverCohortRow[];
}

export interface BskTransportRow {
	readonly passed: number;
	readonly total: number;
	readonly taskMedianS: TaskMedians;
	readonly t1SyncCompactB: number | null;
}

export interface DriverPhases {
	readonly browser: BrowserId;
	readonly driver: DriverId;
	readonly coldStartMs: number | null;
	readonly warmStartMs: number;
	readonly shutdownMs: number | null;
}

export interface BskComparison {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly cli: BskTransportRow;
	readonly mcp: BskTransportRow;
	readonly note?: string;
}

export interface Stage3 extends StageBase {
	readonly dates: RunDates;
	readonly run: {
		readonly batteriesPerDriver: string;
		readonly profiles: string;
		readonly bskProfiles: string;
		readonly scoredChecksPerBattery: number;
	};
	readonly drivers: readonly DriverInfo[];
	readonly matrixBrowsers: readonly BrowserId[];
	readonly matrix: readonly { readonly browser: BrowserId; readonly cells: Readonly<Record<DriverId, DriverMatrixCell>> }[];
	readonly cohorts: readonly DriverCohort[];
	readonly localCohorts: readonly LocalDriverCohortRow[];
	readonly bskComparisons: readonly BskComparison[];
	readonly phases: readonly DriverPhases[];
	readonly supersededCohorts: readonly {
		readonly browser: BrowserId;
		readonly title: string;
		readonly rows: readonly { readonly driver: DriverId; readonly passed: number; readonly total: number }[];
		readonly note: string;
	}[];
	readonly capabilityPilot: {
		readonly label: string;
		readonly drivers: readonly DriverId[];
		readonly rows: readonly { readonly browser: BrowserId; readonly cells: Readonly<Partial<Record<DriverId, Fraction>>> }[];
		readonly notes: readonly string[];
	};
	readonly capabilityFindings: readonly { readonly task: string; readonly driver: DriverId | 'all'; readonly result: string }[];
}

export type SameMacDriverId =
	| 'playwright-cdp'
	| 'cdp-share'
	| 'opencode-browse'
	| 'browsermcp'
	| 'ardia-cli'
	| 'ardia-mcp'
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
	readonly coldLaunchMs?: number;
	readonly warmOpenMs: number | null;
	readonly warmCloseMs: number | null;
	readonly teardownS: number | null;
	readonly idleRssMiB?: number;
	readonly taskMedianS: OrdinaryTaskTimes;
	readonly note?: string;
}

export interface SeparateHarnessRow {
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly passed: Fraction;
	readonly fullRuns: number;
	readonly warmOpenMs: number;
	readonly warmCloseMs: number;
	readonly teardownS: number;
	readonly earlier: string;
}

export interface Stage3b extends StageBase {
	readonly dates: RunDates;
	readonly runs: string;
	readonly rows: readonly SameMacDriverRow[];
	readonly separateHarness: readonly SeparateHarnessRow[];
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
	readonly warmOpenMs: number;
	readonly warmCloseMs: number;
	readonly teardownS: number;
	readonly schemaTokens: number | null;
	readonly taskMedianS: OrdinaryTaskTimes;
}

export interface ExtensionLane extends StageBase {
	readonly dates: RunDates;
	readonly rows: readonly ExtensionDriverRow[];
}

export const stage3: Stage3 = {
	id: 'stage-3',
	title: 'Other drivers',
	status: 'partial',
	question: 'Does the driver matter? The same five tasks run through Playwright over CDP, Chrome DevTools MCP, Playwright MCP, agent-browser, and BrowserSkill CLI versus MCP.',
	dates: { start: '2026-12-01', end: '2026-12-01', timeZone: nz },
	run: {
		batteriesPerDriver: '1 warm-up and 5 measured runs per driver and browser, with driver order rotated',
		profiles: 'CDP drivers start a fresh temporary profile in a visible window for every run',
		bskProfiles: 'BrowserSkill uses the paired signed-out test profile, a fresh session per task, and alternating CLI and MCP order',
		scoredChecksPerBattery: 5
	},
	drivers: [
		{ id: 'playwright-cdp', name: 'Playwright over CDP', version: '1.65.1', transport: 'Playwright library connected over CDP', replyFormat: 'Library objects; raw network bytes unavailable' },
		{ id: 'playwright-mcp', name: 'Playwright MCP', version: '0.0.86', transport: 'MCP over standard I/O, connected over CDP', replyFormat: 'MCP results' },
		{ id: 'chrome-devtools-mcp', name: 'Chrome DevTools MCP', version: '1.14.0', transport: 'MCP over standard I/O, connected over CDP', replyFormat: 'MCP results' },
		{ id: 'agent-browser', name: 'agent-browser', version: '0.45.0', transport: 'CLI connected over CDP', replyFormat: 'Command-line text output' },
		{ id: 'bsk-cli', name: 'BrowserSkill CLI', version: '0.6.0', transport: 'CLI through the paired browser extension', replyFormat: 'Command-line JSON output' },
		{ id: 'bsk-mcp', name: 'BrowserSkill MCP', version: '0.6.0', transport: 'MCP through the paired browser extension', replyFormat: 'MCP text response' }
	],
	matrixBrowsers: ['chrome', 'chromium', 'brave', 'helium', 'opera', 'edge', 'comet', 'ego-lite', 'ardia', 'cra', 'aside', 'crest', 'dia', 'ace', 'vivaldi'],
	matrix: [
		{ browser: 'chrome', cells: { 'playwright-cdp': m(25, 25), 'playwright-mcp': m(25, 25), 'chrome-devtools-mcp': m(25, 25), 'agent-browser': m(25, 25), 'bsk-cli': m(25, 25), 'bsk-mcp': m(25, 25) } },
		{ browser: 'chromium', cells: { 'playwright-cdp': m(25, 25), 'playwright-mcp': m(25, 25), 'chrome-devtools-mcp': m(25, 25), 'agent-browser': m(25, 25), 'bsk-cli': m(20, 25), 'bsk-mcp': m(20, 25) } },
		{ browser: 'brave', cells: { 'playwright-cdp': m(25, 25), 'playwright-mcp': m(25, 25), 'chrome-devtools-mcp': m(25, 25), 'agent-browser': m(25, 25), 'bsk-cli': m(25, 25), 'bsk-mcp': m(25, 25) } },
		{ browser: 'helium', cells: { 'playwright-cdp': m(25, 25), 'playwright-mcp': m(25, 25), 'chrome-devtools-mcp': m(25, 25), 'agent-browser': m(25, 25), 'bsk-cli': m(25, 25), 'bsk-mcp': m(25, 25) } },
		{ browser: 'opera', cells: { 'playwright-cdp': m(25, 25), 'playwright-mcp': m(25, 25), 'chrome-devtools-mcp': m(25, 25), 'agent-browser': m(25, 25), 'bsk-cli': m(21, 25), 'bsk-mcp': m(20, 25) } },
		{ browser: 'edge', cells: { 'playwright-cdp': m(20, 25, 'same-mac'), 'playwright-mcp': m(25, 25), 'chrome-devtools-mcp': m(25, 25), 'agent-browser': m(25, 25), 'bsk-cli': m(25, 25), 'bsk-mcp': m(25, 25) } },
		{ browser: 'comet', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': m(25, 25), 'bsk-mcp': m(25, 25) } },
		{ browser: 'ego-lite', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': m(25, 25), 'bsk-mcp': m(25, 25) } },
		{ browser: 'ardia', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': m(25, 25, 'same-mac'), 'bsk-mcp': m(25, 25, 'same-mac') } },
		{ browser: 'cra', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': m(25, 25, 'same-mac'), 'bsk-mcp': m(25, 25, 'same-mac') } },
		{ browser: 'aside', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': m(25, 25, 'same-mac'), 'bsk-mcp': m(25, 25, 'same-mac') } },
		{ browser: 'crest', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': { status: 'incompatible', reason: 'Crests AppKit window host rejects chrome.windows.create during BrowserSkill session start.' }, 'bsk-mcp': { status: 'incompatible', reason: 'Crests AppKit window host rejects chrome.windows.create during BrowserSkill session start.' } } },
		{ browser: 'dia', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(24, 25, 'same-mac'), 'agent-browser': m(23, 25, 'same-mac'), 'bsk-cli': { status: 'ineligible', reason: 'Signed-out Dia targets open at 0x0 without an active window under BrowserSkill.' }, 'bsk-mcp': { status: 'ineligible', reason: 'Signed-out Dia targets open at 0x0 without an active window under BrowserSkill.' } } },
		{ browser: 'ace', cells: { 'playwright-cdp': m(25, 25, 'same-mac'), 'playwright-mcp': m(25, 25, 'same-mac'), 'chrome-devtools-mcp': m(25, 25, 'same-mac'), 'agent-browser': m(25, 25, 'same-mac'), 'bsk-cli': m(25, 25, 'same-mac'), 'bsk-mcp': m(25, 25, 'same-mac') } },
		{ browser: 'vivaldi', cells: { 'playwright-cdp': { status: 'incompatible', reason: 'Vivaldis extension-hosted window.html shell exposes unattached <webview> guest targets that stall Playwright connectOverCDP newPage().' }, 'playwright-mcp': { status: 'incompatible', reason: 'Stalls on browser_tabs new over CDP due to Vivaldis unattached <webview> guest targets.' }, 'chrome-devtools-mcp': m(15, 25, 'same-mac'), 'agent-browser': { status: 'incompatible', reason: 'Verified 40,022 ms timeout on tab new over CDP due to Vivaldis unattached <webview> guest targets.' }, 'bsk-cli': m(18, 25, 'same-mac'), 'bsk-mcp': m(15, 25, 'same-mac') } }
	],
	cohorts: [
		{
			browser: 'chrome',
			browserVersion: '158.0.8127.37',
			note: null,
			rows: [
				{ driver: 'playwright-cdp', passed: 25, total: 25, medianAttachMs: 25.3, taskMedianS: tt(1.05, 3.02, 0.32, 2.03, 0.2) },
				{ driver: 'agent-browser', passed: 25, total: 25, medianAttachMs: 129.0, taskMedianS: tt(1.85, 3.44, 0.36, 3.31, 0.22) },
				{ driver: 'chrome-devtools-mcp', passed: 25, total: 25, medianAttachMs: 294.4, taskMedianS: tt(2.1, 4.08, 0.77, 3.39, 2.16) },
				{ driver: 'playwright-mcp', passed: 25, total: 25, medianAttachMs: 214.9, taskMedianS: tt(1.95, 3.99, 0.37, 3.03, 3.57) }
			]
		},
		{
			browser: 'chromium',
			browserVersion: '160.0.8194.0',
			note: 'Resumed after a network dropout; 22 runs came from before the interruption.',
			rows: [
				{ driver: 'playwright-cdp', passed: 25, total: 25, medianAttachMs: 28.3, taskMedianS: tt(1.05, 3.0, 0.32, 3.6, 0.2) },
				{ driver: 'agent-browser', passed: 25, total: 25, medianAttachMs: 126.1, taskMedianS: tt(1.76, 3.33, 0.34, 4.53, 0.24) },
				{ driver: 'chrome-devtools-mcp', passed: 25, total: 25, medianAttachMs: 292.2, taskMedianS: tt(2.09, 4.08, 0.77, 3.89, 2.18) },
				{ driver: 'playwright-mcp', passed: 25, total: 25, medianAttachMs: 216.4, taskMedianS: tt(1.86, 3.72, 0.36, 4.83, 3.7) }
			]
		},
		{
			browser: 'brave',
			browserVersion: '1.100.59',
			note: null,
			rows: [
				{ driver: 'playwright-cdp', passed: 25, total: 25, medianAttachMs: 21.4, taskMedianS: tt(1.07, 3.04, 0.33, 1.95, 0.21) },
				{ driver: 'agent-browser', passed: 25, total: 25, medianAttachMs: 125.8, taskMedianS: tt(1.71, 3.7, 0.38, 3.01, 0.23) },
				{ driver: 'chrome-devtools-mcp', passed: 25, total: 25, medianAttachMs: 290.5, taskMedianS: tt(2.21, 4.35, 0.78, 3.16, 2.19) },
				{ driver: 'playwright-mcp', passed: 25, total: 25, medianAttachMs: 210.0, taskMedianS: tt(1.94, 4.03, 0.38, 2.99, 2.83) }
			]
		},
		{
			browser: 'helium',
			browserVersion: '0.22.5.1',
			note: 'The driver PC was also generating reports during this run, so timings include any extra load from that work.',
			rows: [
				{ driver: 'playwright-cdp', passed: 25, total: 25, medianAttachMs: 22.1, taskMedianS: tt(1.07, 2.72, 0.32, 2.05, 0.22) },
				{ driver: 'agent-browser', passed: 25, total: 25, medianAttachMs: 124.1, taskMedianS: tt(1.89, 3.38, 0.36, 3.98, 0.22) },
				{ driver: 'chrome-devtools-mcp', passed: 25, total: 25, medianAttachMs: 291.0, taskMedianS: tt(2.3, 4.18, 0.78, 2.92, 2.17) },
				{ driver: 'playwright-mcp', passed: 25, total: 25, medianAttachMs: 206.0, taskMedianS: tt(1.85, 3.75, 0.37, 2.69, 2.82) }
			]
		},
		{
			browser: 'opera',
			browserVersion: '141.0.6089.33',
			note: null,
			rows: [
				{ driver: 'playwright-cdp', passed: 25, total: 25, medianAttachMs: 27.6, taskMedianS: tt(1.08, 2.95, 0.32, 2.78, 0.26) },
				{ driver: 'agent-browser', passed: 25, total: 25, medianAttachMs: 125.5, taskMedianS: tt(1.71, 3.35, 0.37, 3.47, 0.24) },
				{ driver: 'chrome-devtools-mcp', passed: 25, total: 25, medianAttachMs: 287.1, taskMedianS: tt(2.26, 4.07, 0.77, 3.49, 2.18) },
				{ driver: 'playwright-mcp', passed: 25, total: 25, medianAttachMs: 212.1, taskMedianS: tt(1.81, 3.88, 0.36, 2.98, 3.64) }
			]
		},
		{
			browser: 'edge',
			browserVersion: '158.0.4370.45',
			note: 'Three working drivers; resumed after an interruption, with 5 runs from before it.',
			rows: [
				{ driver: 'agent-browser', passed: 25, total: 25, medianAttachMs: 127.5, taskMedianS: tt(2.21, 3.28, 0.35, 3.27, 0.42) },
				{ driver: 'chrome-devtools-mcp', passed: 25, total: 25, medianAttachMs: 296.2, taskMedianS: tt(2.38, 4.06, 0.76, 3.37, 2.34) },
				{ driver: 'playwright-mcp', passed: 25, total: 25, medianAttachMs: 212.9, taskMedianS: tt(2.32, 3.72, 0.35, 2.89, 3.63) }
			]
		}
	],
	localCohorts: [
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.959, 2.788, 0.289, 2.29, 0.193), coldStartMs: 410, warmStartMs: 8, shutdownMs: 137 },
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.545, 3.022, 0.323, 2.851, 0.239), coldStartMs: 535, warmStartMs: 22, shutdownMs: 140 },
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(1.799, 3.781, 0.714, 2.818, 2.254), coldStartMs: 576, warmStartMs: 117, shutdownMs: 146 },
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.613, 3.498, 0.343, 2.771, 2.802), coldStartMs: 537, warmStartMs: 11, shutdownMs: 153 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(1.014, 2.771, 0.327, 2.324, 0.217), coldStartMs: 169, warmStartMs: 21, shutdownMs: 140 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.851, 3.475, 0.383, 3.08, 0.237), coldStartMs: 273, warmStartMs: 27, shutdownMs: 140 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(2.074, 4.071, 0.802, 3.003, 2.514), coldStartMs: 345, warmStartMs: 127, shutdownMs: 158 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.689, 4.046, 0.356, 3.081, 2.831), coldStartMs: 291, warmStartMs: 14, shutdownMs: 144 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(1.014, 2.787, 0.368, 2.741, 0.292), coldStartMs: 200, warmStartMs: 66, shutdownMs: 159 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.642, 3.18, 0.419, 3.341, 0.332), coldStartMs: 323, warmStartMs: 73, shutdownMs: 156 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(1.885, 3.856, 0.847, 3.218, 2.296), coldStartMs: 380, warmStartMs: 175, shutdownMs: 157 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.696, 3.769, 0.4, 3.375, 3.627), coldStartMs: 331, warmStartMs: 71, shutdownMs: 171 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.953, 2.936, 0.301, 3.137, 0.192), coldStartMs: 413, warmStartMs: 15, shutdownMs: 142 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.563, 3.228, 0.32, 3.207, 0.23), coldStartMs: 566, warmStartMs: 33, shutdownMs: 146 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(1.805, 3.897, 0.804, 3.761, 2.242), coldStartMs: 571, warmStartMs: 125, shutdownMs: 149 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.721, 3.53, 0.321, 3.489, 3.543), coldStartMs: 532, warmStartMs: 19, shutdownMs: 157 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(1.077, 2.794, 0.301, 2.127, 0.173), coldStartMs: 251, warmStartMs: 17, shutdownMs: 140 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'agent-browser', passed: 23, total: 25, taskMedianS: tm(1.564, 3.095, 0.34, 3.262, 0.436), coldStartMs: 434, warmStartMs: 31, shutdownMs: 146 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'chrome-devtools-mcp', passed: 24, total: 25, taskMedianS: tm(1.829, 3.798, 0.736, 3.195, 2.38), coldStartMs: 450, warmStartMs: 126, shutdownMs: 148 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.738, 3.706, 0.354, 3.184, 3.671), coldStartMs: 406, warmStartMs: 20, shutdownMs: 150 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(1, 2.758, 0.313, 2.861, 0.237), coldStartMs: 339, warmStartMs: 16, shutdownMs: 412 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.558, 3.234, 0.349, 3.635, 0.264), coldStartMs: 416, warmStartMs: 32, shutdownMs: 411 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(1.777, 3.901, 0.825, 3.516, 2.263), coldStartMs: 484, warmStartMs: 124, shutdownMs: 3710 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.646, 3.513, 0.339, 3.48, 3.588), coldStartMs: 437, warmStartMs: 17, shutdownMs: 428 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.963, 2.893, 0.315, 2.619, 0.235), coldStartMs: 223, warmStartMs: 26, shutdownMs: 148 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.601, 3.26, 0.342, 3.394, 0.29), coldStartMs: 354, warmStartMs: 46, shutdownMs: 154 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(1.846, 3.835, 0.736, 3.279, 2.261), coldStartMs: 441, warmStartMs: 143, shutdownMs: 156 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.699, 3.444, 0.339, 3.413, 3.588), coldStartMs: 376, warmStartMs: 36, shutdownMs: 153 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.982, 2.773, 0.329, 2.351, 0.268), coldStartMs: 328, warmStartMs: 34, shutdownMs: 175 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'agent-browser', passed: 25, total: 25, taskMedianS: tm(1.679, 3.176, 0.405, 2.536, 0.324), coldStartMs: 539, warmStartMs: 62, shutdownMs: 173 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'chrome-devtools-mcp', passed: 25, total: 25, taskMedianS: tm(1.949, 3.78, 0.81, 2.505, 2.229), coldStartMs: 498, warmStartMs: 161, shutdownMs: 176 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'playwright-mcp', passed: 25, total: 25, taskMedianS: tm(1.872, 3.559, 0.388, 2.473, 2.897), coldStartMs: 712, warmStartMs: 64, shutdownMs: 170 },
		{ browser: 'edge', browserVersion: '158.0.4370.45', driver: 'playwright-cdp', passed: 20, total: 25, taskMedianS: tm(1.013, null, 0.319, 2.75, 0.222), coldStartMs: 280, warmStartMs: 27, shutdownMs: 149 },
		{ browser: 'vivaldi', browserVersion: '8.3.4191.47', driver: 'chrome-devtools-mcp', passed: 15, total: 25, taskMedianS: tm(1.924, null, 0.837, 3.228, null), coldStartMs: 485, warmStartMs: 144, shutdownMs: 157 },
		{ browser: 'brave', browserVersion: '158.1.100.59', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.986, 2.841, 0.328, 2.956, 0.236), coldStartMs: 280, warmStartMs: 28, shutdownMs: 143 },
		{ browser: 'helium', browserVersion: '0.23.1.1', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.951, 3.003, 0.329, 2.93, 0.239), coldStartMs: 252, warmStartMs: 12, shutdownMs: 136 },
		{ browser: 'opera', browserVersion: '141.0', driver: 'playwright-cdp', passed: 25, total: 25, taskMedianS: tm(0.999, 2.797, 0.329, 2.711, 0.234), coldStartMs: 159, warmStartMs: 44, shutdownMs: 1718 }
	],
	bskComparisons: [
		{
			browser: 'chrome',
			browserVersion: '158.0.8127.37',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.79, 1.17, 0.48, 3.48, 1.01), t1SyncCompactB: 151299 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.76, 1.14, 0.47, 2.96, 0.91), t1SyncCompactB: 554 },
		},
		{
			browser: 'brave',
			browserVersion: '1.100.59',
			cli: { passed: 25, total: 25, taskMedianS: tm(1.13, 1.2, 0.54, 4.67, 1.02), t1SyncCompactB: 155996 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(1.11, 1.19, 0.51, 4.56, 0.95), t1SyncCompactB: 555 },
		},
		{
			browser: 'helium',
			browserVersion: '0.22.5.1',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.94, 1.17, 0.49, 4.12, 0.94), t1SyncCompactB: 155995 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.93, 1.14, 0.47, 4.08, 0.89), t1SyncCompactB: 555 },
		},
		{
			browser: 'comet',
			browserVersion: '157.0.8103.366',
			cli: { passed: 25, total: 25, taskMedianS: tm(1.35, 1.34, 0.63, 3.67, 1.16), t1SyncCompactB: 155996 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(1.38, 1.32, 0.59, 3.39, 1.09), t1SyncCompactB: 555 },
		},
		{
			browser: 'ego-lite',
			browserVersion: '0.6.4.22',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.93, 1.21, 0.52, 3.69, 1.0), t1SyncCompactB: 155997 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.91, 1.17, 0.49, 3.67, 0.91), t1SyncCompactB: 556 },
		},
		{
			browser: 'edge',
			browserVersion: '158.0.4370.45',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.95, 1.19, 0.49, 2.79, 1.03), t1SyncCompactB: 156229 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.88, 1.17, 0.47, 2.74, 0.94), t1SyncCompactB: 555 },
		},
		{
			browser: 'opera',
			browserVersion: '141.0.6089.33',
			cli: { passed: 21, total: 25, taskMedianS: tm(0.96, 1.25, 0.52, 2.62, 1.0), t1SyncCompactB: 156230 },
			mcp: { passed: 20, total: 25, taskMedianS: tm(0.94, 1.24, 0.48, null, 1.01), t1SyncCompactB: 557 },
			note: 'Opera missed T3 (Daily Mail) in 4/5 CLI runs and 5/5 MCP runs.'
		},
		{
			browser: 'chromium',
			browserVersion: '160.0.8194.0',
			cli: { passed: 20, total: 25, taskMedianS: tm(0.92, 6.34, 0.49, 4.7, null), t1SyncCompactB: 175878 },
			mcp: { passed: 20, total: 25, taskMedianS: tm(0.89, 6.34, 0.46, 4.36, null), t1SyncCompactB: 556 },
			note: 'Chromium missed T4 (TodoMVC) in 5/5 runs on both CLI and MCP.'
		},
		{
			browser: 'ardia',
			browserVersion: '0.2.51-nightly.3',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.925, 1.112, 0.44, 2.551, 0.912), t1SyncCompactB: null },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.946, 1.083, 0.418, 2.523, 0.818), t1SyncCompactB: null },
			note: 'Ardia 0.2.51-nightly.3 ran in temporary BrowserSkill 0.6.0 Local mode via ARDIA_DATA_DIR on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing), resolving the 0.2.49 Remote navigation permission errors.'
		},
		{
			browser: 'aside',
			browserVersion: '2.0.2649.138',
			cli: { passed: 25, total: 25, taskMedianS: tm(1.088, 1.283, 0.557, 3.435, 1.101), t1SyncCompactB: null },
			mcp: { passed: 25, total: 25, taskMedianS: tm(1.115, 1.215, 0.486, 3.086, 0.966), t1SyncCompactB: null },
			note: 'Aside 2.0.2649.138 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing).'
		},
		{
			browser: 'cra',
			browserVersion: '0.1.67',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.709, 1.117, 0.422, 2.203, 0.924), t1SyncCompactB: null },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.68, 1.059, 0.401, 2.185, 0.876), t1SyncCompactB: null },
			note: 'Cra 0.1.67 ran in temporary BrowserSkill 0.6.0 Local mode via CRA_DATA_DIR/Extensions/browserskill on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing).'
		},
		{
			browser: 'ace',
			browserVersion: '150.0.7928.0',
			cli: { passed: 25, total: 25, taskMedianS: tm(0.951, 1.144, 0.455, 3.376, 0.968), t1SyncCompactB: 156217 },
			mcp: { passed: 25, total: 25, taskMedianS: tm(0.905, 1.1, 0.429, 4.401, 0.855), t1SyncCompactB: 554 },
			note: 'Ace 150.0.7928.0 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing).'
		},
		{
			browser: 'vivaldi',
			browserVersion: '8.3.4191.47',
			cli: { passed: 18, total: 25, taskMedianS: tm(3.706, 1.235, 0.569, 4.58, 0.977), t1SyncCompactB: 156220 },
			mcp: { passed: 15, total: 25, taskMedianS: tm(3.369, null, 2.993, 4.536, null), t1SyncCompactB: 556 },
			note: 'Vivaldi 8.3.4191.47 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (missing 7/25 CLI checks and 10/25 MCP checks, including all 5 T2a and T4 MCP runs).'
		}
	],
	phases: [
		{ browser: 'chrome', driver: 'playwright-cdp', coldStartMs: 615, warmStartMs: 20, shutdownMs: 196 },
		{ browser: 'chrome', driver: 'agent-browser', coldStartMs: 711, warmStartMs: 41, shutdownMs: 200 },
		{ browser: 'chrome', driver: 'playwright-mcp', coldStartMs: 816, warmStartMs: 34, shutdownMs: 215 },
		{ browser: 'chrome', driver: 'chrome-devtools-mcp', coldStartMs: 884, warmStartMs: 143, shutdownMs: 218 },
		{ browser: 'chrome', driver: 'bsk-cli', coldStartMs: null, warmStartMs: 64, shutdownMs: null },
		{ browser: 'chrome', driver: 'bsk-mcp', coldStartMs: null, warmStartMs: 63, shutdownMs: null },
		{ browser: 'chromium', driver: 'playwright-cdp', coldStartMs: 620, warmStartMs: 18, shutdownMs: 159 },
		{ browser: 'chromium', driver: 'agent-browser', coldStartMs: 699, warmStartMs: 43, shutdownMs: 164 },
		{ browser: 'chromium', driver: 'playwright-mcp', coldStartMs: 799, warmStartMs: 28, shutdownMs: 159 },
		{ browser: 'chromium', driver: 'chrome-devtools-mcp', coldStartMs: 874, warmStartMs: 143, shutdownMs: 167 },
		{ browser: 'brave', driver: 'playwright-cdp', coldStartMs: 606, warmStartMs: 20, shutdownMs: 157 },
		{ browser: 'brave', driver: 'agent-browser', coldStartMs: 713, warmStartMs: 42, shutdownMs: 161 },
		{ browser: 'brave', driver: 'playwright-mcp', coldStartMs: 799, warmStartMs: 36, shutdownMs: 159 },
		{ browser: 'brave', driver: 'chrome-devtools-mcp', coldStartMs: 879, warmStartMs: 147, shutdownMs: 164 },
		{ browser: 'brave', driver: 'bsk-cli', coldStartMs: null, warmStartMs: 75, shutdownMs: null },
		{ browser: 'brave', driver: 'bsk-mcp', coldStartMs: null, warmStartMs: 71, shutdownMs: null },
		{ browser: 'helium', driver: 'playwright-cdp', coldStartMs: 611, warmStartMs: 18, shutdownMs: 152 },
		{ browser: 'helium', driver: 'agent-browser', coldStartMs: 715, warmStartMs: 38, shutdownMs: 157 },
		{ browser: 'helium', driver: 'playwright-mcp', coldStartMs: 791, warmStartMs: 29, shutdownMs: 155 },
		{ browser: 'helium', driver: 'chrome-devtools-mcp', coldStartMs: 886, warmStartMs: 142, shutdownMs: 157 },
		{ browser: 'helium', driver: 'bsk-cli', coldStartMs: null, warmStartMs: 48, shutdownMs: null },
		{ browser: 'helium', driver: 'bsk-mcp', coldStartMs: null, warmStartMs: 50, shutdownMs: null },
		{ browser: 'opera', driver: 'playwright-cdp', coldStartMs: 635, warmStartMs: 49, shutdownMs: 2483 },
		{ browser: 'opera', driver: 'agent-browser', coldStartMs: 721, warmStartMs: 60, shutdownMs: 2494 },
		{ browser: 'opera', driver: 'playwright-mcp', coldStartMs: 800, warmStartMs: 50, shutdownMs: 2488 },
		{ browser: 'opera', driver: 'chrome-devtools-mcp', coldStartMs: 883, warmStartMs: 160, shutdownMs: 2564 },
		{ browser: 'edge', driver: 'agent-browser', coldStartMs: 720, warmStartMs: 43, shutdownMs: 225 },
		{ browser: 'edge', driver: 'playwright-mcp', coldStartMs: 782, warmStartMs: 34, shutdownMs: 225 },
		{ browser: 'edge', driver: 'chrome-devtools-mcp', coldStartMs: 882, warmStartMs: 146, shutdownMs: 227 },
		{ browser: 'edge', driver: 'bsk-cli', coldStartMs: null, warmStartMs: 72, shutdownMs: null },
		{ browser: 'edge', driver: 'bsk-mcp', coldStartMs: null, warmStartMs: 70, shutdownMs: null },
		{ browser: 'comet', driver: 'bsk-cli', coldStartMs: null, warmStartMs: 137, shutdownMs: null },
		{ browser: 'comet', driver: 'bsk-mcp', coldStartMs: null, warmStartMs: 142, shutdownMs: null },
		{ browser: 'ego-lite', driver: 'bsk-cli', coldStartMs: null, warmStartMs: 70, shutdownMs: null },
		{ browser: 'ego-lite', driver: 'bsk-mcp', coldStartMs: null, warmStartMs: 65, shutdownMs: null }
	],
	supersededCohorts: [
		{
			browser: 'chrome',
			title: 'Earlier Chrome three-driver run',
			rows: [
				{ driver: 'playwright-cdp', passed: 25, total: 25 },
				{ driver: 'playwright-mcp', passed: 25, total: 25 },
				{ driver: 'agent-browser', passed: 24, total: 25 }
			],
			note: "Replaced by the matched four-driver Chrome run. The agent-browser miss was a headline snapshot error at 512,002 bytes, right at the test runners 512,000-byte output limit; later runs raised that limit to 8 MB."
		}
	],
	capabilityPilot: {
		label: 'Unscored feature check, C01, C02 and C04 to C07, one run per browser and driver',
		drivers: ['playwright-cdp', 'playwright-mcp', 'chrome-devtools-mcp', 'agent-browser'],
		rows: [
			{ browser: 'chrome', cells: { 'playwright-cdp': { passed: 6, total: 6 }, 'playwright-mcp': { passed: 6, total: 6 }, 'chrome-devtools-mcp': { passed: 6, total: 6 }, 'agent-browser': { passed: 6, total: 6 } } },
			{ browser: 'chromium', cells: { 'playwright-cdp': { passed: 5, total: 6 }, 'playwright-mcp': { passed: 6, total: 6 }, 'chrome-devtools-mcp': { passed: 6, total: 6 }, 'agent-browser': { passed: 6, total: 6 } } },
			{ browser: 'brave', cells: { 'playwright-cdp': { passed: 6, total: 6 }, 'playwright-mcp': { passed: 6, total: 6 }, 'chrome-devtools-mcp': { passed: 6, total: 6 }, 'agent-browser': { passed: 6, total: 6 } } },
			{ browser: 'helium', cells: { 'playwright-cdp': { passed: 5, total: 6 }, 'playwright-mcp': { passed: 6, total: 6 }, 'chrome-devtools-mcp': { passed: 6, total: 6 }, 'agent-browser': { passed: 6, total: 6 } } },
			{ browser: 'opera', cells: { 'playwright-cdp': { passed: 5, total: 6 }, 'playwright-mcp': { passed: 6, total: 6 }, 'chrome-devtools-mcp': { passed: 6, total: 6 }, 'agent-browser': { passed: 6, total: 6 } } },
			{ browser: 'edge', cells: { 'playwright-cdp': { passed: 6, total: 6 }, 'playwright-mcp': { passed: 6, total: 6 }, 'chrome-devtools-mcp': { passed: 6, total: 6 }, 'agent-browser': { passed: 6, total: 6 } } }
		],
		notes: [
			'All three Playwright CDP misses happened on the first read of the C02 editor frame; all eight follow-up C02 checks passed once the editor was ready.'
		]
	},
	capabilityFindings: [
		{ task: 'C08 upload', driver: 'playwright-mcp', result: '6 of 6 browsers passed with the file stored on the driver PC.' },
		{ task: 'C08 upload', driver: 'chrome-devtools-mcp', result: '6 of 6 browsers passed with the file copied to the Mac first.' },
		{ task: 'C08 upload', driver: 'agent-browser', result: '0 of 6 confirmed; a file kept only on the driver PC arrived at the browser as zero bytes.' },
		{ task: 'C10 infinite scroll', driver: 'playwright-mcp', result: '6 of 6 browsers reached ten blocks using mouse-wheel scrolling.' },
		{ task: 'C10 infinite scroll', driver: 'agent-browser', result: '6 of 6 browsers reached ten blocks using mouse-wheel scrolling.' },
		{ task: 'C10 infinite scroll', driver: 'chrome-devtools-mcp', result: 'Not tried: its 31-tool catalogue has no mouse-wheel or scroll tool.' },
		{ task: 'C01, C02, C04 to C08 and C10', driver: 'playwright-cdp', result: '45 passes in 48 checks across six browsers; the three misses were the first C02 read.' },
		{ task: 'C09 download', driver: 'playwright-cdp', result: 'All 6 browsers saved the 31-byte file on the Mac, yet all 6 saves to the driver PC came back unreadable.' },
		{ task: 'C11 permission', driver: 'playwright-cdp', result: 'All 6 browsers reported the default location permission prompt.' },
		{ task: 'C12 PDF', driver: 'playwright-cdp', result: 'All 6 browsers took a screenshot of the visible window; none returned readable PDF text.' },
		{ task: 'C13 ad-heavy page', driver: 'playwright-cdp', result: 'All 6 browsers matched the heading.' },
		{ task: 'C14 observation modes', driver: 'playwright-cdp', result: 'In all 6 browsers the full-page screenshot exceeded the 24-million-pixel limit, so only the visible window was captured.' }
	],
	caveats: [
		'Unverified, not-eligible and not-run cells have no score; the reason is shown instead.',
		'BrowserSkill CLI returned far more page-sync data than MCP on Chrome: 151,299 B against 554 B for the T1 sync.',
		'The Safari Remote Automation setting was unconfirmed during Stage 3 (later recorded off in the S0 to S3 v1 probe before passing 25/25 in Stage 3b once enabled), while Zen lacked geckodriver (later passing 21/25 over native WebDriver BiDi).'
	]
};

export const stage3b: Stage3b = {
	id: 'stage-3b',
	title: 'More drivers on the same Mac',
	status: 'partial',
	question: 'How do newer drivers compare with Playwright over CDP when the driver and browser share one Mac?',
	dates: { start: '2026-12-04', end: '2026-12-11', timeZone: nz },
	runs: '1 warm-up and 5 measured runs per route, five tasks each',
	rows: [
		{ id: 'playwright-cdp-ardia', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'ardia', browserVersion: '0.2.51-nightly.3', passed: of(25, 25), coldLaunchMs: 265, warmOpenMs: 11, warmCloseMs: 2, teardownS: 0.247, idleRssMiB: 832.0, taskMedianS: tt(0.992, 2.808, 0.31, 2.853, 0.189), note: 'Ardia 0.2.51-nightly.3 (GPUI build 150 on Chromium 158.0.8127.107, isolated via ARDIA_DATA_DIR) passed 25/25 signed out (0.247 s teardown and 832.0 MB attached-idle browser RSS median across 25 samples, compared with 0.2.49 at 797.5 MB attached-idle), with live Daily Mail T3 spanning 2.120 to 5.632 s.' },
		{ id: 'playwright-cdp-edge', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'edge', browserVersion: '158.0.4370.45', passed: of(25, 25), coldLaunchMs: 259, warmOpenMs: 71, warmCloseMs: 4, teardownS: 0.055, idleRssMiB: 1192.3, taskMedianS: tt(0.972, 2.891, 0.303, 1.712, 0.189) },
		{ id: 'playwright-cdp-chromium', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'chromium', browserVersion: '160.0.8194.0', passed: of(25, 25), coldLaunchMs: 193, warmOpenMs: 50, warmCloseMs: 4, teardownS: 0.035, idleRssMiB: 860.4, taskMedianS: tt(0.948, 2.708, 0.309, 2.024, 0.185) },
		{ id: 'playwright-cdp-cra', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'cra', browserVersion: '0.1.67', passed: of(25, 25), coldLaunchMs: 501, warmOpenMs: 94, warmCloseMs: 3, teardownS: 0.188, idleRssMiB: 660.4, taskMedianS: tt(0.954, 2.733, 0.331, 1.948, 0.207), note: 'Cra 0.1.67 (Chromium 159.0.8154.74, isolated via CRA_DATA_DIR and CRA_TEST_BACKGROUND=1) passed 25/25 signed out (0.188 s teardown and 660.4 MB attached-idle browser RSS median across 40 samples).' },
		{ id: 'playwright-cdp-comet', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'comet', browserVersion: '157.0.8103.366', passed: of(25, 25), coldLaunchMs: 233, warmOpenMs: 125, warmCloseMs: 2, teardownS: 0.037, idleRssMiB: 1077.7, taskMedianS: tt(1.016, 2.749, 0.388, 1.793, 0.301) },
		{ id: 'playwright-cdp-ego-lite', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'ego-lite', browserVersion: '0.6.4.28', passed: of(25, 25), coldLaunchMs: 200, warmOpenMs: 108, warmCloseMs: 39, teardownS: 0.036, idleRssMiB: 895.7, taskMedianS: tt(1.007, 2.752, 0.366, 1.759, 0.281) },
		{ id: 'playwright-cdp-chrome', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 35, warmCloseMs: 4, teardownS: 0.304, taskMedianS: tt(0.991, 3.083, 0.342, 1.74, 0.199) },
		{ id: 'cdp-share-chrome', driver: 'cdp-share', driverName: 'Playwright via cdp-share', driverVersion: '0.2.1', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 35, warmCloseMs: 4, teardownS: 0.609, taskMedianS: tt(1.103, 2.785, 0.331, 2.032, 0.199) },
		{ id: 'playwright-cdp-dia', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'dia', browserVersion: '1.60.1', passed: of(25, 25), coldLaunchMs: 277, warmOpenMs: 84, warmCloseMs: 1, teardownS: 0.155, idleRssMiB: 694.1, taskMedianS: tt(0.953, 2.807, 0.303, 2.195, 0.163), note: 'Dia 1.60.1 (Chromium 158.0.8127.108, upgraded from 1.58.2 with explicit 1280x820 viewport sizing on unwindowed CDP targets) passed 25/25 signed out (0.155 s teardown and 694.1 MB attached-idle browser RSS median across 50 samples).' },
		{ id: 'playwright-cdp-ace', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'ace', browserVersion: '150.0.7928.0', passed: of(25, 25), coldLaunchMs: 341, warmOpenMs: 14, warmCloseMs: 4, teardownS: 0.372, idleRssMiB: 1050.8, taskMedianS: tt(0.989, 2.883, 0.326, 1.978, 0.191), note: 'Ace 150.0.7928.0 (Chromium 150.0.7928.0) passed 25/25 signed out (0.372 s teardown and 1,050.8 MB attached-idle browser RSS median across 50 samples).' },
		{ id: 'playwright-cdp-aside', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'aside', browserVersion: '2.0.2649.138', passed: of(25, 25), coldLaunchMs: 201, warmOpenMs: 179, warmCloseMs: 13, teardownS: 0.213, idleRssMiB: 804.0, taskMedianS: tt(0.998, 2.859, 0.342, 2.367, 0.256), note: 'Aside 2.0.2649.138 (Chromium 159.0.8154.59) passed 25/25 signed out (0.213 s teardown and 804.0 MB attached-idle browser RSS median across 25 samples, compared with 1.0.1125.1 at 1.156 s teardown).' },
		{ id: 'aside-mcp-aside', driver: 'aside-mcp', driverName: 'Aside MCP (stdio)', driverVersion: '1.26.1126.1735', browser: 'aside', browserVersion: '2.0.2649.138', passed: of(25, 25), warmOpenMs: null, warmCloseMs: null, teardownS: null, taskMedianS: tt(0.614, 1.54, 0.875, 1.28, 2.143), note: 'Aside MCP (aside mcp stdio JSON-RPC against an empty dedicated agent profile in an already-open Aside 2.0.2649.138 instance) passed 25/25 with 2,390 fixed tool-definition tokens across 4 tools (browser_profiles, repl, memory_search, exec).' },
		{ id: 'playwright-cdp-crest', driver: 'playwright-cdp', driverName: 'Playwright over CDP', driverVersion: '1.65.1', browser: 'crest', browserVersion: '0.12.0', passed: of(25, 25), coldLaunchMs: 438, warmOpenMs: 70, warmCloseMs: 1, teardownS: 0.154, idleRssMiB: 650.4, taskMedianS: tt(0.966, 2.898, 0.782, 2.09, 0.193), note: 'Crest 0.12.0 (Chromium 158.0.8127.108, explicit 1280x820 viewport on unwindowed CDP targets) passed 25/25 signed out (0.154 s teardown and 650.4 MB attached-idle browser RSS median across 45 samples).' },
		{ id: 'aside-repl-aside', driver: 'aside-repl', driverName: 'Aside REPL CLI', driverVersion: '1.26.1126.1735', browser: 'aside', browserVersion: '2.0.2649.138', passed: of(25, 25), warmOpenMs: null, warmCloseMs: null, teardownS: null, taskMedianS: tt(0.803, 1.658, 1.032, 1.425, 2.232), note: 'Aside REPL CLI (aside repl in an incognito context inside an already-open Aside 2.0.2649.138 instance) passed 25/25 with 0 tool-definition tokens, with T3 reading a 16,439 B in-REPL ARIA ref snapshot tree.' },
		{ id: 'opencode-browse-chrome', driver: 'opencode-browse', driverName: 'OpenCode Browse', driverVersion: '0.3.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 92, warmCloseMs: 31, teardownS: 0.708, taskMedianS: tt(0.776, 2.27, 0.608, 2.242, 2.218) },
		{ id: 'browsermcp-chrome', driver: 'browsermcp', driverName: 'Browser MCP', driverVersion: '2.5.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 224, warmCloseMs: 20, teardownS: 0.956, taskMedianS: tt(0.9, 1.71, 1.152, 2.399, 2.736) },
		{ id: 'ardia-cli-ardia', driver: 'ardia-cli', driverName: 'Ardia CLI (--port)', driverVersion: '0.8.0', browser: 'ardia', browserVersion: '0.2.51-nightly.5', passed: of(25, 25), coldLaunchMs: 491, warmOpenMs: 67, warmCloseMs: 31, teardownS: 0.596, idleRssMiB: 801.5, taskMedianS: tt(0.704, 1.814, 0.462, 2.553, 1.016), note: 'Ardia 0.2.51-nightly.5 (GPUI build 152) + Command Line 0.8.0 passed 25/25 across r01 to r05 with default text output (801.5 MB attached-idle RSS), and --json output also passed 25/25. Both ran over the documented --port DevTools route because the native control socket needs a GUI consent click in a fresh data dir, so the gains over nightly.3 (CLI 0.7.0 over the socket, 575 ms warm open) mix app, CLI and route changes.' },
		{ id: 'ardia-cli-155-ardia', driver: 'ardia-cli', driverName: 'Ardia CLI (native socket)', driverVersion: '0.8.0', browser: 'ardia', browserVersion: '0.2.51 (155)', passed: of(25, 25), coldLaunchMs: 495, warmOpenMs: 103, warmCloseMs: 35, teardownS: 0.577, idleRssMiB: 758.4, taskMedianS: tt(0.793, 2.095, 0.615, 2.36, 1.243), note: 'Ardia updated itself from 0.2.51-nightly.6 to 0.2.51 (build 155) at its first launch, so the Ardia CLI and Ardia MCP routes were rerun on build 155 over the native control socket after a one-time consent, on an idle Mac (28 of 30 measured runs below load 1.5). Default text output passed 25/25 (103 ms warm open, 758.4 MB attached-idle RSS) and --json output also passed 25/25 (174 ms warm open, 21,222 tokens per run, 62.2% of them tab-list housekeeping). browser_act passed 25/25 with 8,265 task tokens per run and browser_repl passed 25/25 with 329, from 379 tool-definition tokens across the two tools.' },
		{ id: 'ardia-mcp-act-ardia', driver: 'ardia-mcp', driverName: 'Ardia MCP browser_act (stdio)', driverVersion: '0.8.0', browser: 'ardia', browserVersion: '0.2.51 (155)', passed: of(25, 25), warmOpenMs: 51, warmCloseMs: 7, teardownS: null, taskMedianS: tt(0.698, 1.932, 0.515, 2.836, 1.023) },
		{ id: 'ardia-mcp-repl-ardia', driver: 'ardia-mcp', driverName: 'Ardia MCP browser_repl (stdio)', driverVersion: '0.8.0', browser: 'ardia', browserVersion: '0.2.51 (155)', passed: of(25, 25), warmOpenMs: null, warmCloseMs: null, teardownS: null, taskMedianS: tt(0.824, 1.7, 0.42, 2.302, 0.616) },
		{ id: 'agent-chrome-chrome', driver: 'agent-chrome', driverName: 'agent-chrome', driverVersion: 'c5f2018b', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 20, warmCloseMs: 3, teardownS: 0.37, taskMedianS: tt(1.041, 2.878, 0.323, 4.824, 0.472) },
		{ id: 'stagehand-browse-chrome', driver: 'stagehand-browse', driverName: 'Stagehand browse CLI', driverVersion: '0.6.1', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 530, warmCloseMs: 365, teardownS: 0.585, taskMedianS: tt(1.692, 4.163, 1.323, 3.929, 2.297) },
		{ id: 'playwright-cli-chrome', driver: 'playwright-cli', driverName: 'Playwright CLI', driverVersion: '0.1.25', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 997, warmCloseMs: 326, teardownS: 0.484, taskMedianS: tt(2.939, 6.036, 2.354, 20.248, 8.719) },
		{ id: 'pinchtab-chrome', driver: 'pinchtab', driverName: 'PinchTab', driverVersion: '0.15.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 2134, warmCloseMs: 39, teardownS: 0.788, taskMedianS: tt(1.479, 3.484, 0.84, 2.151, 1.068) },
		{ id: 'cra-mcp-cra', driver: 'cra-mcp', driverName: 'Cra MCP (stdio)', driverVersion: '0.1.67', browser: 'cra', browserVersion: '0.1.67', passed: of(25, 25), coldLaunchMs: 458, warmOpenMs: 25, warmCloseMs: 1, teardownS: 0.095, idleRssMiB: 658.3, taskMedianS: tt(1.553, 3.512, 1.524, 3.236, 1.214), note: 'Cra MCP (Cra --mcp stdio JSON-RPC over a 0700 Unix socket in Cra 0.1.67s default hardened mode with allowsScripts=false and allowsHistory=false) passed 25/25 (25.4 ms warm background tab open, 0.7 ms close, 658.3 MB attached-idle RSS across 55 samples) with 7,906 schema tokens across 34 default tools (8,027 across 35 tools with page_evaluate).' },
		{ id: 'cra-cli-cra', driver: 'cra-cli', driverName: 'Cra CLI', driverVersion: '0.1.67', browser: 'cra', browserVersion: '0.1.67', passed: of(25, 25), coldLaunchMs: 430, warmOpenMs: 42, warmCloseMs: 20, teardownS: 0.097, idleRssMiB: 656.8, taskMedianS: tt(1.618, 3.464, 1.561, 3.281, 1.061), note: 'Cra CLI (Cra --cli --json --session bench in Cra 0.1.67s default hardened mode with allowsScripts=false) passed 25/25 (42.1 ms warm background tab open, 20.0 ms close, 656.8 MB attached-idle RSS across 55 samples) with 0 tool-definition tokens (829 tokens in cra skill), writing screenshots to temp files instead of stdout.' },
		{ id: 'yab-exec-yab', driver: 'yab-exec', driverName: 'Yab Exec CLI', driverVersion: '0.58.0', browser: 'yab', browserVersion: '0.58.0', passed: of(25, 25), coldLaunchMs: 85, warmOpenMs: 742, warmCloseMs: 23, teardownS: 0.161, idleRssMiB: 151.4, taskMedianS: tt(2.084, 4.215, 1.002, 2.79, 1.796), note: 'Yab Exec CLI (yab exec --json over Yab 0.58.0s local Unix socket with no external CDP port exposed) passed 25/25 (85 ms cold daemon socket launch, 742 ms warm CEF tab open, 23 ms close, 151.4 MB pre-tab daemon idle RSS) with 0 tool-definition tokens (1,785 tokens in yab skill).' },
		{ id: 'yab-mcp-yab', driver: 'yab-mcp', driverName: 'Yab MCP (stdio)', driverVersion: '0.58.0', browser: 'yab', browserVersion: '0.58.0', passed: of(25, 25), coldLaunchMs: 315, warmOpenMs: 762, warmCloseMs: 1, teardownS: 0.161, idleRssMiB: 153.0, taskMedianS: tt(1.981, 4.198, 0.984, 3.467, 1.694), note: 'Yab MCP (yab mcp stdio JSON-RPC on Yab 0.58.0) passed 25/25 (762 ms warm CEF tab open, 1 ms close, 153.0 MB pre-tab daemon idle RSS) with 16,176 initial schema tokens across 79 tools (64,703 B).' },
		{ id: 'vibium-chrome', driver: 'vibium', driverName: 'Vibium', driverVersion: '26.11.16', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 92, warmCloseMs: 26, teardownS: 0.752, taskMedianS: tt(1.809, 3.397, 0.59, 1.614, 0.959) },
		{ id: 'patchright-chrome', driver: 'patchright', driverName: 'Patchright', driverVersion: '1.64.4', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 44, warmCloseMs: 4, teardownS: 0.483, taskMedianS: tt(1.079, 3.079, 0.422, 1.601, 0.3) },
		{ id: 'zendriver-chrome', driver: 'zendriver', driverName: 'Zendriver', driverVersion: '0.18.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 40, warmCloseMs: 4, teardownS: 0.715, taskMedianS: tt(0.912, 3.215, 0.656, 1.397, 0.439) },
		{ id: 'puppeteer-chrome', driver: 'puppeteer', driverName: 'Puppeteer', driverVersion: '26.0.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: 42, warmCloseMs: 4, teardownS: 0.477, taskMedianS: tt(1.112, 3.244, 0.441, 1.765, 0.422) },
		{ id: 'scrapling-chrome', driver: 'scrapling', driverName: 'Scrapling', driverVersion: '0.5.2', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), warmOpenMs: null, warmCloseMs: null, teardownS: 0.49, taskMedianS: tt(1.696, 3.412, 0.417, 2.062, 0.483) },
		{ id: 'safaridriver-safari', driver: 'safaridriver', driverName: 'safaridriver (W3C WebDriver)', driverVersion: '27.2', browser: 'safari', browserVersion: '27.2', passed: of(25, 25), coldLaunchMs: 626, warmOpenMs: 9, warmCloseMs: 29, teardownS: 0.312, idleRssMiB: 607.2, taskMedianS: tt(1.734, 3.022, 0.276, 1.486, 0.473), note: 'Safari 27.2 passed 25/25 over W3C WebDriver HTTP once Allow remote automation was enabled (receipt driver key recorded webdriver-bidi), plus 27/39 across C01, C02 and C04 to C14 (9/13 per run).' },
		{ id: 'webdriver-bidi-zen', driver: 'webdriver-bidi', driverName: 'WebDriver BiDi', driverVersion: 'W3C BiDi', browser: 'zen', browserVersion: '1.25b', passed: of(21, 25), coldLaunchMs: 434, warmOpenMs: 54, warmCloseMs: 3, teardownS: 0.067, idleRssMiB: 3034.9, taskMedianS: tt(0.967, 3.304, 0.311, 2.192, 0.101), note: 'Zen passed 5/5 in r05 and missed 4 T2a demo-login redirects across r01-r04.' },
		{ id: 'interceptor-chrome', driver: 'interceptor', driverName: 'Interceptor CLI', driverVersion: '2.1.20', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(24, 25), coldLaunchMs: 593, warmOpenMs: 61, warmCloseMs: 47, teardownS: 0.3, taskMedianS: tt(1.821, 3.49, 0.717, 4.275, 0.894), note: 'Interceptor 2.1.20 (macOS-only test, Elastic-2.0, unpacked MV3 extension loaded via CDP Extensions.loadUnpacked over WebSocket 127.0.0.1:19222) passed 24/25 in active-tab parity mode (--activate) and 20/25 in default background-tab mode (Daily Mail stayed blank without --activate). In WebSocket fallback without the system Native Messaging manifest, periodic connectNative retries aborted in-flight waits with native port disconnected, causing the single r01 T4 miss here. Its MCP server (7 tools, 4,598 schema tokens, UNTRUSTED prompt-injection fences) passed 4/5; coverage reached 20/39 on C01, C02 and C04 to C14, 5/5 on auth-loss detection (303 ms median), and 8/9 on DOM friction (C15-C17). All 7/7 DOM read surfaces masked password fields (***SECURE***), but plain interceptor type without --secret logged plaintext passwords to daemon.log.' },
		{ id: 'crest-mcp-crest', driver: 'crest-mcp', driverName: 'Crest MCP (stdio)', driverVersion: '0.12.0', browser: 'crest', browserVersion: '0.12.0', passed: of(25, 25), warmOpenMs: 3, warmCloseMs: 73, teardownS: null, taskMedianS: tt(0.612, 3.324, 0.635, 0.765, 8.882), note: 'Crest MCP (29 tools, 4,598 schema tokens, Space-scoped tabs over com.pauldavis.crest.sock) failed closed until interactively enabled in Crest Settings > Agents and approved in foreground (runs_scripts enabled by user), then passed 25/25 (3 ms warm open, 73 ms close, 0.765 s on Daily Mail), redacted filled passwords across both take_snapshot and read_page_text (0 leaks), passed 5/5 on auth-loss (1,190 ms median), and scored 6/9 on DOM friction (6/6 on C16 and C17; 0/3 on C15 because Crest MCP exposes no file-upload tool).' }
	],
	separateHarness: [
		{ id: 'axi', name: 'AXI with Chrome DevTools MCP', version: '0.1.46', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), fullRuns: 5, warmOpenMs: 3561, warmCloseMs: 560, teardownS: 1.004, earlier: 'The T4 check looked for list items, but the page showed unnamed checkboxes. The check was fixed for this rerun.' },
		{ id: 'browser-control', name: 'Browser Control over CDP', version: '0.2.0', browser: 'chrome', browserVersion: '158.0.8127.108', passed: of(25, 25), fullRuns: 5, warmOpenMs: 877, warmCloseMs: 346, teardownS: 0.867, earlier: 'Three runs failed the tab-close check before the tab list caught up. This rerun confirms each close; all cleared within 0.458 s.' }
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
	dates: { start: '2026-12-05', end: '2026-12-11', timeZone: nz },
	rows: [
		{ id: 'mcp-chrome-helium', driver: 'mcp-chrome', driverName: 'Chrome MCP Server', driverVersion: '1.0.0', browser: 'helium', browserVersion: '0.23.1.1', passed: of(25, 25), warmOpenMs: 293, warmCloseMs: 9, teardownS: 0.645, schemaTokens: 8302, taskMedianS: tt(1.001, 3.642, 0.589, 3.887, 1.121) },
		{ id: 'browser-control-helium', driver: 'browser-control-extension', driverName: 'Browser Control extension', driverVersion: '0.2.0', browser: 'helium', browserVersion: '0.23.1.1', passed: of(25, 25), warmOpenMs: 287, warmCloseMs: 142, teardownS: 0.624, schemaTokens: null, taskMedianS: tt(1.662, 8.064, 1.059, 11.531, 6.690) }
	],
	caveats: []
};
