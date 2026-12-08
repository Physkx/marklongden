import { stage3b, stage4b } from './agent-browsers-same-mac.js';
import { security } from './agent-browsers-security.js';
import { stage0 } from './agent-browsers-stage0.js';
import { stage1, stage1b } from './agent-browsers-stage1.js';

export {
	type PrivacyCategoryId,
	type RubricCategory,
	type RubricRow,
	type ScoreCell,
	type Security,
	type SecurityCategoryId,
	security
} from './agent-browsers-security.js';

export {
	type SettledFootprintRow,
	type SettledFootprintStage,
	type Speedometer31Stage,
	type SpeedometerRow,
	type Stage0,
	type Stage0Row,
	settledFootprints,
	speedometer31,
	stage0
} from './agent-browsers-stage0.js';

export {
	type CoverageCell,
	type CoverageNonPass,
	type Stage1,
	type Stage1Command,
	type Stage1Failure,
	type Stage1Overview,
	type Stage1TaskCell,
	type Stage1b,
	stage1,
	stage1b
} from './agent-browsers-stage1.js';

export type StageStatus = 'complete' | 'partial';

export type BrowserId =
	| 'chrome'
	| 'chromium'
	| 'ardia'
	| 'ego-lite'
	| 'edge'
	| 'brave'
	| 'opera'
	| 'helium'
	| 'comet'
	| 'vivaldi'
	| 'safari'
	| 'atlas'
	| 'aside'
	| 'cra'
	| 'crest'
	| 'dia'
	| 'yab'
	| 'ace'
	| 'zen';

export type OrdinaryTaskId = 'T0' | 'T1' | 'T2a' | 'T2b' | 'T2c' | 'T3' | 'T4';
export type CoreTaskId = OrdinaryTaskId | 'T5' | 'T2x';
export type CoverageTaskId =
	| 'C01'
	| 'C02'
	| 'C03'
	| 'C04'
	| 'C05'
	| 'C06'
	| 'C07'
	| 'C08'
	| 'C09'
	| 'C10'
	| 'C11'
	| 'C12'
	| 'C13'
	| 'C14';
export type DriverId = 'playwright-cdp' | 'playwright-mcp' | 'chrome-devtools-mcp' | 'agent-browser' | 'bsk-cli' | 'bsk-mcp';
export type HarnessId = 'claude' | 'codex' | 'antigravity';

export type OrdinaryTaskTimes = Readonly<Record<OrdinaryTaskId, number>>;

export interface Fraction {
	readonly passed: number;
	readonly total: number;
}

export interface RunDates {
	readonly start: string;
	readonly end: string;
	readonly timeZone: 'Pacific/Auckland';
}

export interface BrowserInfo {
	readonly id: BrowserId;
	readonly name: string;
	readonly testedVersion: string | null;
	readonly engine: string;
	readonly measured: boolean;
}

export interface TaskDefinition {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	readonly scored: boolean;
}

export interface MetricDefinition {
	readonly field: string;
	readonly unit: string;
	readonly definition: string;
}

export interface Method {
	readonly benchmarkDates: RunDates;
	readonly question: string;
	readonly hardware: {
		readonly browserHost: string;
		readonly browserHostOs: string;
		readonly driverHost: string;
		readonly connection: string;
	};
	readonly profiles: string;
	readonly ordinaryTasks: readonly TaskDefinition[];
	readonly extraCoreTasks: readonly TaskDefinition[];
	readonly coverageTasks: readonly TaskDefinition[];
	readonly repetitions: readonly { readonly stage: string; readonly detail: string }[];
	readonly passModes: { readonly strict: string; readonly withRetry: string };
	readonly metrics: readonly MetricDefinition[];
}

export interface StageBase {
	readonly id: string;
	readonly title: string;
	readonly status: StageStatus;
	readonly question: string;
	readonly caveats: readonly string[];
}

export type Stage2aTokens =
	| { readonly kind: 'input-cached-output'; readonly inputTokens: number; readonly cachedInputTokens: number; readonly outputTokens: number }
	| {
			readonly kind: 'cache-read-write';
			readonly uncachedInputTokens: number;
			readonly cacheReadTokens: number;
			readonly cacheWriteTokens: number;
			readonly outputTokens: number;
	  }
	| { readonly kind: 'unavailable' };

export interface Stage2aResources {
	readonly samples: number;
	readonly medianRssMiB: number;
	readonly peakRssMiB: number;
	readonly medianCpuPct: number;
	readonly peakCpuPct: number;
}

export interface Stage2aBattery {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly model: Stage2aModelId;
	readonly battery: Fraction;
	readonly batteryNote: string | null;
	readonly batteryWallS: number;
	readonly t5Mode: string;
	readonly humanInterventions: number;
	readonly ordinaryTasks: { readonly passed: number; readonly total: number; readonly taskSumS: number; readonly cliCalls: number };
	readonly tokens: Stage2aTokens;
	readonly resources: Stage2aResources | null;
}

export type Stage2aModelId = 'opus-5-5' | 'astra-6-2' | 'neon-4';

export interface Stage2a extends StageBase {
	readonly run: {
		readonly dates: RunDates;
		readonly bskVersion: string;
		readonly effort: string;
		readonly batteries: number;
		readonly browsers: number;
		readonly ordinaryTrials: number;
		readonly ordinaryPassed: number;
	};
	readonly models: readonly { readonly id: Stage2aModelId; readonly name: string; readonly modelId: string; readonly harness: HarnessId }[];
	readonly batteries: readonly Stage2aBattery[];
}

export interface Stage2bBrowserRow {
	readonly browser: BrowserId;
	readonly versions: string;
	readonly completed: number;
	readonly exhausted: number;
	readonly strict: Fraction;
	readonly strictPct: number;
	readonly withRetry: Fraction | null;
	readonly withRetryPct: number | null;
	readonly cleanTimingN: number;
	readonly medianWallS: number;
	readonly meanWallS: number;
	readonly medianTaskSumS: number;
	readonly medianRssMiB: number;
	readonly medianPeakRssMiB: number;
	readonly maxPeakRssMiB: number;
	readonly medianCpuPct: number;
	readonly maxCpuPct: number;
}

export type Stage2bBrowserTotals = Omit<Stage2bBrowserRow, 'browser' | 'versions'>;

export interface Stage2bBrowserTable {
	readonly id: 'frozen' | 'sonnet-addendum' | 'combined';
	readonly title: string;
	readonly plannedCells: number;
	readonly rows: readonly Stage2bBrowserRow[];
	readonly total: Stage2bBrowserTotals;
}

export interface Stage2bRoute {
	readonly order: number;
	readonly route: string;
	readonly modelName: string;
	readonly modelId: string;
	readonly harness: HarnessId;
	readonly suite: 'frozen' | 'addendum';
	readonly reasoning: string;
	readonly completed: number;
	readonly exhausted: number;
	readonly strict: Fraction;
	readonly strictPct: number;
	readonly withRetry: Fraction;
	readonly withRetryPct: number;
	readonly cleanTimingN: number;
	readonly medianWallS: number;
	readonly meanWallS: number;
	readonly medianTaskSumS: number;
	readonly note: string;
}

export interface Stage2b extends StageBase {
	readonly run: {
		readonly dates: RunDates;
		readonly bskVersion: string;
		readonly tasks: readonly OrdinaryTaskId[];
		readonly t5: string;
		readonly browsers: readonly BrowserId[];
		readonly repetitions: number;
		readonly frozenRoutes: number;
		readonly frozenCells: number;
		readonly addendumCells: number;
		readonly totalCells: number;
		readonly completedBatteries: number;
		readonly allowanceExhaustedCells: number;
		readonly resourceTraces: number;
	};
	readonly browserTables: readonly Stage2bBrowserTable[];
	readonly browserRanking: readonly { readonly rank: number; readonly browser: BrowserId; readonly verdict: string }[];
	readonly routes: readonly Stage2bRoute[];
	readonly routeRankingOrder: string;
	readonly routeHighlights: readonly { readonly rank: number; readonly route: string; readonly verdict: string }[];
	readonly failures: readonly { readonly browser: BrowserId; readonly route: string; readonly passed: Fraction; readonly failedTasks: readonly OrdinaryTaskId[]; readonly note: string }[];
}

export interface DriverInfo {
	readonly id: DriverId;
	readonly name: string;
	readonly version: string;
	readonly transport: string;
	readonly replyFormat: string;
}

export type MatrixStatus = 'measured' | 'unverified' | 'ineligible' | 'not-run' | 'incompatible';

export type DriverMatrixCell =
	| { readonly status: 'measured'; readonly passed: number; readonly total: number }
	| { readonly status: Exclude<MatrixStatus, 'measured'>; readonly reason: string };

export interface DriverCohortRow {
	readonly driver: DriverId;
	readonly passed: number;
	readonly total: number;
	readonly medianBatteryS: number;
	readonly minBatteryS: number;
	readonly maxBatteryS: number;
	readonly medianAttachMs: number;
	readonly taskMedianS: OrdinaryTaskTimes;
	readonly browserPeakRssMiB: number;
	readonly driverPeakRssMiB: number;
	readonly nativeTaskCalls: number | null;
	readonly nativeTaskRepliesKiB: number | null;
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
	readonly medianBatteryS: number;
	readonly minBatteryS: number;
	readonly maxBatteryS: number;
	readonly taskMedianS: Readonly<Record<OrdinaryTaskId, number | null>>;
	readonly nativeTaskRepliesB: number;
	readonly compactTaskRepliesB: number;
	readonly t1SyncCompactB: number | null;
}

export interface DriverPhases {
	readonly browser: BrowserId;
	readonly driver: DriverId;
	readonly taskS: number;
	readonly coldStartMs: number | null;
	readonly warmStartMs: number;
	readonly shutdownMs: number | null;
}

export interface BskComparison {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly cli: BskTransportRow;
	readonly mcp: BskTransportRow;
	readonly medianPairedCliMinusMcpS: number;
	readonly pairedRange: string | null;
	readonly note?: string;
}

export interface Stage3 extends StageBase {
	readonly run: {
		readonly dates: RunDates;
		readonly batteriesPerDriver: string;
		readonly profiles: string;
		readonly bskProfiles: string;
		readonly scoredChecksPerBattery: number;
	};
	readonly drivers: readonly DriverInfo[];
	readonly matrixBrowsers: readonly BrowserId[];
	readonly matrix: readonly { readonly browser: BrowserId; readonly cells: Readonly<Record<DriverId, DriverMatrixCell>> }[];
	readonly cohorts: readonly DriverCohort[];
	readonly bskComparisons: readonly BskComparison[];
	readonly phases: readonly DriverPhases[];
	readonly supersededCohorts: readonly {
		readonly browser: BrowserId;
		readonly title: string;
		readonly rows: readonly { readonly driver: DriverId; readonly passed: number; readonly total: number; readonly medianBatteryS: number }[];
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

export type Stage4BrowserId = 'playwright-chromium' | 'playwright-firefox' | 'playwright-webkit' | 'chrome' | 'brave' | 'opera' | 'helium' | 'comet' | 'vivaldi' | 'edge';
export type Stage4DriverId = 'playwright' | 'playwright-mcp' | 'devtools-mcp' | 'agent-browser';

export interface Stage4ScoredPair {
	readonly browser: Stage4BrowserId;
	readonly driver: Stage4DriverId;
	readonly core: Fraction;
	readonly strict: Fraction;
	readonly capability: Fraction;
	readonly medianTaskS: number;
	readonly p90TaskS: number;
	readonly medianOutputTokens: number;
	readonly toolDefinitionTokens: number | null;
	readonly medianCombinedRssMiB: number;
}

export interface Stage4HeldPair {
	readonly browser: Stage4BrowserId;
	readonly driver: Stage4DriverId;
	readonly reason: string;
}

export interface Stage4ColdStart {
	readonly browser: Stage4BrowserId;
	readonly build: string;
	readonly readyMedianMs: number;
	readonly readyP90Ms: number;
	readonly medianIdleRssMiB: number;
}

export type Stage4EffSummary = 'strong' | 'some' | 'no';
export type Stage4EffFingerprint = 'randomized' | 'unique' | 'nearly-unique';

export interface Stage4Diagnostic {
	readonly browser: Stage4BrowserId;
	readonly driver: Stage4DriverId;
	readonly recaptchaV3Score: number;
	readonly sannysoftFailed: number;
	readonly sannysoftWarned: number;
	readonly browserScanVerdict: 'robot';
	readonly creepLikeHeadlessPct: number;
	readonly creepHeadlessPct: number;
	readonly creepStealthPct: number;
	readonly webrtcPublicExposed: boolean;
	readonly adBlock: { readonly blocked: number; readonly total: number } | 'not-found';
	readonly eff: { readonly summary: Stage4EffSummary; readonly fingerprint: Stage4EffFingerprint } | 'not-found';
}

export interface Stage4 extends StageBase {
	readonly browsers: readonly { readonly id: Stage4BrowserId; readonly name: string }[];
	readonly drivers: readonly { readonly id: Stage4DriverId; readonly name: string }[];
	readonly scored: readonly Stage4ScoredPair[];
	readonly held: readonly Stage4HeldPair[];
	readonly coldStart: readonly Stage4ColdStart[];
	readonly diagnostics: readonly Stage4Diagnostic[];
}

export interface Candidate {
	readonly browser: BrowserId;
	readonly version: string | null;
	readonly reason: string;
}

export const browsers: readonly BrowserInfo[] = [
	{ id: 'chrome', name: 'Chrome', testedVersion: '158.0.8127.37', engine: 'Chromium 158', measured: true },
	{ id: 'chromium', name: 'Chromium', testedVersion: '160.0.8194.0', engine: 'Chromium 160 development snapshot', measured: true },
	{ id: 'ardia', name: 'Ardia', testedVersion: '0.2.51-nightly.3', engine: 'Chromium 158.0.8127.107 (GPUI + Helium base)', measured: true },
	{ id: 'ego-lite', name: 'Ego Lite', testedVersion: '0.6.4.22', engine: 'Chromium 158', measured: true },
	{ id: 'edge', name: 'Edge', testedVersion: '158.0.4370.45', engine: 'Chromium 158', measured: true },
	{ id: 'brave', name: 'Brave', testedVersion: '1.100.59', engine: 'Chromium 158.0.8127.92', measured: true },
	{ id: 'opera', name: 'Opera', testedVersion: '141.0.6089.33', engine: 'Chromium 158.0.8127.3', measured: true },
	{ id: 'helium', name: 'Helium', testedVersion: '0.22.5.1', engine: 'Chromium 158.0.8127.88', measured: true },
	{ id: 'comet', name: 'Comet', testedVersion: '157.0.8103.366', engine: 'Chromium 157', measured: true },
	{ id: 'vivaldi', name: 'Vivaldi', testedVersion: '8.3.4191.47', engine: 'Chromium 156 extended-support base', measured: true },
	{ id: 'safari', name: 'Safari', testedVersion: '27.2', engine: 'WebKit', measured: true },
	{ id: 'atlas', name: 'Atlas', testedVersion: null, engine: 'Chromium', measured: false },
	{ id: 'aside', name: 'Aside', testedVersion: '2.0.2649.138', engine: 'Chromium 159.0.8154.59', measured: true },
	{ id: 'cra', name: 'Cra', testedVersion: '0.1.67', engine: 'Chromium 159.0.8154.74', measured: true },
	{ id: 'crest', name: 'Crest', testedVersion: '0.12.0', engine: 'Chromium 158.0.8127.108 + WebKit', measured: true },
	{ id: 'dia', name: 'Dia', testedVersion: '1.60.1', engine: 'Chromium 158.0.8127.108', measured: true },
	{ id: 'yab', name: 'Yab', testedVersion: '0.58.0', engine: 'CEF 158.0.8127.36 + WebKit', measured: true },
	{ id: 'ace', name: 'Ace', testedVersion: '150.0.7928.0', engine: 'Chromium 150.0.7928.0', measured: true },
	{ id: 'zen', name: 'Zen', testedVersion: '1.25b', engine: 'Gecko 161.0', measured: true }
];

const nz = 'Pacific/Auckland' as const;

export const method: Method = {
	benchmarkDates: { start: '2026-11-30', end: '2026-12-02', timeZone: nz },
	question: 'Which browser works best when an AI agent drives it, and does the driver change the answer?',
	hardware: {
		browserHost: 'Mac mini, Apple M6, 32 GB',
		browserHostOs: 'macOS 27.2.1',
		driverHost: 'Separate PC running Ubuntu 24.04 (Intel Core i5-13600KF, 62 GB) that runs the drivers and agents',
		connection: 'BrowserSkill browsers connect in Remote mode to a single background service on the driver PC; CDP drivers connect over a temporary local-only tunnel'
	},
	profiles: 'Each browser runs a signed-out test profile with default settings and built-in ad blockers left on. Only one test browser runs at a time.',
	ordinaryTasks: [
		{ id: 'T0', name: 'Page title', description: 'Open example.com and read the page title Example Domain.', scored: true },
		{ id: 'T1', name: 'Release year', description: 'Read the Release row of the Chromium Wikipedia infobox and find 2008.', scored: true },
		{ id: 'T2a', name: 'Demo login', description: 'Log in to the-internet demo site and confirm the logged-in banner appears.', scored: true },
		{ id: 'T2b', name: 'Dropdown', description: 'Choose Option 2 in the demo dropdown and confirm the selected value is 2.', scored: true },
		{ id: 'T2c', name: 'Dynamic text', description: 'Click Start on the dynamic-loading demo and wait for Hello World!.', scored: true },
		{ id: 'T3', name: 'Headline', description: 'Open the Daily Mail home page and return a top headline of at least 20 characters.', scored: true },
		{ id: 'T4', name: 'TodoMVC', description: 'Add alpha, beta and gamma, complete beta, filter Active and see only alpha and gamma.', scored: true }
	],
	extraCoreTasks: [
		{ id: 'T5', name: 'Cloudflare challenge', description: 'Open a real Cloudflare managed challenge page in a fresh private window and pass it with no human help within 90 s.', scored: true },
		{ id: 'T2x', name: 'Chained login and click', description: 'Log in, then click Start on the dynamic-loading demo in the same session to confirm the click reaches the page.', scored: false }
	],
	coverageTasks: [
		{ id: 'C01', name: 'New tab', description: 'Click a link that opens a new window and read its contents.', scored: true },
		{ id: 'C02', name: 'Frames', description: 'Read text inside nested frames and a rich-text editor frame.', scored: true },
		{ id: 'C03', name: 'Shadow DOM', description: 'Read both pieces of text inside a shadow DOM component.', scored: true },
		{ id: 'C04', name: 'JS dialogs', description: 'Accept a confirmation popup and answer a text-prompt popup.', scored: true },
		{ id: 'C05', name: 'Hover', description: 'Hover over an image and read the caption that appears.', scored: true },
		{ id: 'C06', name: 'Drag', description: 'Drag column A onto column B and confirm they swap.', scored: true },
		{ id: 'C07', name: 'Keys', description: 'Press Enter and read the key the page received.', scored: true },
		{ id: 'C08', name: 'Upload', description: 'Upload a 37-byte file through a file input and confirm the server lists it.', scored: true },
		{ id: 'C09', name: 'Download', description: 'Download a linked file and confirm the agent can read it.', scored: true },
		{ id: 'C10', name: 'Infinite scroll', description: 'Scroll until 10 extra blocks load within 30 s.', scored: true },
		{ id: 'C11', name: 'Permission', description: 'Trigger a location request and record whether a permission prompt blocks it.', scored: true },
		{ id: 'C12', name: 'PDF', description: 'Open a PDF and try to read its text using every page-reading mode.', scored: true },
		{ id: 'C13', name: 'Ad-heavy page', description: 'Read the heading of an ad-heavy weather page and compare response sizes.', scored: true },
		{ id: 'C14', name: 'Page-reading modes', description: 'Run every page-reading mode and take a full-page screenshot on the Wikipedia page.', scored: true }
	],
	repetitions: [
		{ stage: 'stage-0', detail: '3 fresh starts per browser, each sitting idle for 60 s' },
		{ stage: 'stage-1', detail: '1 warm-up and 5 measured runs of every task per browser' },
		{ stage: 'stage-1b', detail: '1 warm-up and 3 measured runs of every feature test per browser, with a fresh session per task' },
		{ stage: 'stage-2a', detail: '1 full agent run per browser and model' },
		{ stage: 'stage-2b', detail: '5 repeats x 3 browsers x 8 setups, plus 15 extra Sonnet runs' },
		{ stage: 'stage-3', detail: '1 warm-up and 5 measured runs per driver and browser' }
	],
	passModes: {
		strict: 'First-try (strict): a task counts only if it passed in its scheduled order during the run.',
		withRetry: 'With retry: also counts a task that failed in order and then passed when the agent re-ran it later in the same run.'
	},
	metrics: [
		{ field: 'passed / total', unit: 'count', definition: 'Scored checks passed out of checks attempted. Warm-ups are left out.' },
		{ field: 'medianWallS', unit: 's', definition: 'Median total run time. Stage 2 includes model thinking time and closing the browser; Stage 3 includes starting the browser, connecting, running tasks, and closing.' },
		{ field: 'meanWallS', unit: 's', definition: 'Average total run time across clean timed runs.' },
		{ field: 'medianTaskSumS', unit: 's', definition: 'Median of the combined individual task times in a run.' },
		{ field: 'cleanTimingN', unit: 'count', definition: 'Number of runs included in the clean timing totals.' },
		{ field: 'medianS / medianPassS', unit: 's', definition: 'Median time per task; feature tests and Stage 3 task cells count passing runs only.' },
		{ field: 'RSS (MiB)', unit: 'MiB', definition: 'Total memory across all processes for that browser, sampled about every 2 s. Shared memory can be counted more than once.' },
		{ field: 'CPU (%)', unit: '%', definition: 'CPU use across all processes for that browser. Can go above 100% on multi-core machines.' },
		{ field: 'tokens', unit: 'tokens', definition: 'Stage 1 estimates tokens by dividing raw BrowserSkill character counts by four. Stage 2a uses provider token counts.' },
		{ field: 'compact replies', unit: 'B', definition: 'Task response size in bytes with JSON whitespace stripped, including session setup and closing.' },
		{ field: 'launchToConnected', unit: 'ms', definition: 'Upper limit on start-up time, checked every 0.5 s after launching the browser.' },
		{ field: 'attach', unit: 'ms', definition: 'Time from when the driver connects until the browser is ready to use.' }
	]
};

const astra = (inputTokens: number, cachedInputTokens: number, outputTokens: number): Stage2aTokens => ({ kind: 'input-cached-output', inputTokens, cachedInputTokens, outputTokens });
const opus = (uncachedInputTokens: number, cacheReadTokens: number, cacheWriteTokens: number, outputTokens: number): Stage2aTokens => ({ kind: 'cache-read-write', uncachedInputTokens, cacheReadTokens, cacheWriteTokens, outputTokens });
const noTokens: Stage2aTokens = { kind: 'unavailable' };
const r = (samples: number, medianRssMiB: number, peakRssMiB: number, medianCpuPct: number, peakCpuPct: number): Stage2aResources => ({ samples, medianRssMiB, peakRssMiB, medianCpuPct, peakCpuPct });
const o = (passed: number, taskSumS: number, cliCalls: number) => ({ passed, total: 7, taskSumS, cliCalls });

export const stage2a: Stage2a = {
	id: 'stage-2a',
	title: 'Model-driven screening',
	status: 'complete',
	question: 'Does the browser change how well a real agent finishes the tasks, and how long it takes?',
	run: {
		dates: { start: '2026-12-01', end: '2026-12-01', timeZone: nz },
		bskVersion: '0.6.0',
		effort: 'high',
		batteries: 27,
		browsers: 9,
		ordinaryTrials: 189,
		ordinaryPassed: 188
	},
	models: [
		{ id: 'opus-5-5', name: 'Opus 5.5', modelId: 'claude-opus-5-5', harness: 'claude' },
		{ id: 'astra-6-2', name: 'Astra 6.2', modelId: 'gpt-6.2-astra', harness: 'codex' },
		{ id: 'neon-4', name: 'Neon 4', modelId: 'gemini-4-neon', harness: 'antigravity' }
	],
	batteries: [
		{ browser: 'ardia', browserVersion: '0.2.49', model: 'neon-4', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 270.15, t5Mode: 'Normal window (not fresh)', humanInterventions: 0, ordinaryTasks: o(7, 117.7, 55), tokens: noTokens, resources: r(130, 2070.3, 2730.8, 2.35, 165.0) },
		{ browser: 'ardia', browserVersion: '0.2.49', model: 'astra-6-2', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 122.694, t5Mode: 'Normal window (not fresh)', humanInterventions: 0, ordinaryTasks: o(7, 98.0, 45), tokens: astra(1180186, 1172352, 2845), resources: r(59, 2783.1, 3488.1, 13.5, 156.1) },
		{ browser: 'ardia', browserVersion: '0.2.49', model: 'opus-5-5', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 108.19, t5Mode: 'Normal window (not fresh)', humanInterventions: 0, ordinaryTasks: o(7, 72.8, 47), tokens: opus(52, 2036354, 19909, 9820), resources: r(52, 3851.2, 4718.0, 21.2, 131.2) },
		{ browser: 'chromium', browserVersion: '160.0.8194.0', model: 'astra-6-2', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 133.485, t5Mode: 'Private window', humanInterventions: 0, ordinaryTasks: o(7, 113.5, 51), tokens: astra(1506427, 1498752, 3365), resources: r(64, 2010.8, 5163.1, 23.0, 228.3) },
		{ browser: 'chromium', browserVersion: '160.0.8194.0', model: 'opus-5-5', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 84.913, t5Mode: 'Private window', humanInterventions: 0, ordinaryTasks: o(7, 70.2, 49), tokens: opus(34, 1559999, 12462, 6844), resources: r(41, 2483.1, 4629.7, 31.3, 211.3) },
		{ browser: 'chromium', browserVersion: '160.0.8194.0', model: 'neon-4', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 209.613, t5Mode: 'Private window', humanInterventions: 0, ordinaryTasks: o(7, 115.5, 61), tokens: noTokens, resources: r(100, 2113.7, 4551.5, 20.1, 236.3) },
		{ browser: 'comet', browserVersion: '157.0.8103.366', model: 'opus-5-5', battery: { passed: 7, total: 8 }, batteryNote: null, batteryWallS: 193.548, t5Mode: 'Private window, result not shown', humanInterventions: 0, ordinaryTasks: o(7, 92.2, 62), tokens: opus(52, 2269664, 19239, 11148), resources: null },
		{ browser: 'comet', browserVersion: '157.0.8103.366', model: 'neon-4', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 147.526, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 98.4, 52), tokens: noTokens, resources: null },
		{ browser: 'comet', browserVersion: '157.0.8103.366', model: 'astra-6-2', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 88.254, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 74.3, 52), tokens: astra(975984, 969216, 3587), resources: null },
		{ browser: 'helium', browserVersion: '0.22.5.1', model: 'neon-4', battery: { passed: 7, total: 8 }, batteryNote: '1 early stop', batteryWallS: 254.393, t5Mode: 'Private window, agent stopped at Cloudflare screen', humanInterventions: 0, ordinaryTasks: o(7, 112.6, 65), tokens: noTokens, resources: r(122, 1386.45, 2272.3, 2.0, 136.0) },
		{ browser: 'helium', browserVersion: '0.22.5.1', model: 'astra-6-2', battery: { passed: 7, total: 8 }, batteryNote: null, batteryWallS: 155.131, t5Mode: 'Private window, manual check shown', humanInterventions: 0, ordinaryTasks: o(7, 65.3, 48), tokens: astra(1380323, 1372288, 3826), resources: r(73, 2398.5, 2620.2, 13.0, 241.2) },
		{ browser: 'helium', browserVersion: '0.22.5.1', model: 'opus-5-5', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 90.513, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 78.6, 51), tokens: opus(26, 1107955, 14025, 5676), resources: r(43, 1646.2, 2272.7, 18.1, 144.3) },
		{ browser: 'brave', browserVersion: '1.100.59', model: 'astra-6-2', battery: { passed: 7, total: 8 }, batteryNote: null, batteryWallS: 180.959, t5Mode: 'Private window, manual check shown', humanInterventions: 0, ordinaryTasks: o(7, 90.6, 54), tokens: astra(1527546, 1519744, 3294), resources: r(86, 2590.05, 2901.4, 11.25, 112.7) },
		{ browser: 'brave', browserVersion: '1.100.59', model: 'opus-5-5', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 90.092, t5Mode: 'Private window requested, result shown', humanInterventions: 0, ordinaryTasks: o(7, 27.5, 49), tokens: opus(20, 810202, 8550, 5717), resources: r(43, 2008.6, 2726.9, 2.4, 138.4) },
		{ browser: 'brave', browserVersion: '1.100.59', model: 'neon-4', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 204.061, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 85.1, 52), tokens: noTokens, resources: r(98, 2019.6, 2779.7, 1.7, 206.4) },
		{ browser: 'ego-lite', browserVersion: '0.6.4.22', model: 'opus-5-5', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 114.663, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 54.1, 72), tokens: opus(26, 1007373, 11689, 6804), resources: r(54, 1286.5, 1966.5, 11.75, 89.6) },
		{ browser: 'ego-lite', browserVersion: '0.6.4.22', model: 'neon-4', battery: { passed: 7, total: 8 }, batteryNote: '1 early stop', batteryWallS: 183.695, t5Mode: 'Private window, agent stopped at Cloudflare screen', humanInterventions: 0, ordinaryTasks: o(7, 162.3, 52), tokens: noTokens, resources: r(89, 1671.4, 4755.8, 19.4, 189.9) },
		{ browser: 'ego-lite', browserVersion: '0.6.4.22', model: 'astra-6-2', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 88.618, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 66.6, 49), tokens: astra(831619, 823936, 3487), resources: r(43, 1692.0, 4162.0, 22.3, 239.3) },
		{ browser: 'opera', browserVersion: '141.0.6089.33', model: 'neon-4', battery: { passed: 7, total: 8 }, batteryNote: '1 early stop', batteryWallS: 176.938, t5Mode: 'Private window, agent stopped at Cloudflare screen', humanInterventions: 0, ordinaryTasks: o(7, 84.6, 54), tokens: noTokens, resources: r(85, 4868.7, 9183.1, 1.4, 190.5) },
		{ browser: 'opera', browserVersion: '141.0.6089.33', model: 'astra-6-2', battery: { passed: 7, total: 8 }, batteryNote: null, batteryWallS: 81.335, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(6, 70.4, 53), tokens: astra(1213354, 1206528, 2930), resources: r(38, 5384.25, 8575.1, 14.6, 186.0) },
		{ browser: 'opera', browserVersion: '141.0.6089.33', model: 'opus-5-5', battery: { passed: 8, total: 8 }, batteryNote: null, batteryWallS: 95.417, t5Mode: 'Private window, result shown', humanInterventions: 0, ordinaryTasks: o(7, 33.5, 57), tokens: opus(28, 1189810, 12172, 5782), resources: r(46, 4983.8, 6214.8, 2.3, 158.5) },
		{ browser: 'edge', browserVersion: '158.0.4370.45', model: 'astra-6-2', battery: { passed: 7, total: 7 }, batteryNote: 'T5 skipped', batteryWallS: 132.106, t5Mode: 'Skipped', humanInterventions: 0, ordinaryTasks: o(7, 132.1, 56), tokens: astra(1390463, 1383680, 2851), resources: r(63, 1329.2, 5019.5, 8.8, 258.1) },
		{ browser: 'edge', browserVersion: '158.0.4370.45', model: 'opus-5-5', battery: { passed: 7, total: 7 }, batteryNote: 'T5 skipped', batteryWallS: 76.529, t5Mode: 'Skipped', humanInterventions: 0, ordinaryTasks: o(7, 42.4, 54), tokens: opus(22, 896447, 8583, 5322), resources: r(37, 1571.9, 3912.6, 6.8, 109.3) },
		{ browser: 'edge', browserVersion: '158.0.4370.45', model: 'neon-4', battery: { passed: 7, total: 7 }, batteryNote: 'T5 skipped', batteryWallS: 173.758, t5Mode: 'Skipped', humanInterventions: 0, ordinaryTasks: o(7, 139.9, 57), tokens: noTokens, resources: r(83, 1583.7, 4076.2, 4.9, 237.3) },
		{ browser: 'chrome', browserVersion: '158.0.8127.37', model: 'opus-5-5', battery: { passed: 7, total: 7 }, batteryNote: 'T5 skipped', batteryWallS: 64.179, t5Mode: 'Skipped', humanInterventions: 0, ordinaryTasks: o(7, 60.5, 71), tokens: opus(18, 837820, 14559, 4225), resources: r(31, 1437.1, 3138.9, 9.8, 118.0) },
		{ browser: 'chrome', browserVersion: '158.0.8127.37', model: 'neon-4', battery: { passed: 7, total: 7 }, batteryNote: 'T5 skipped', batteryWallS: 132.153, t5Mode: 'Skipped', humanInterventions: 0, ordinaryTasks: o(7, 94.0, 52), tokens: noTokens, resources: r(63, 1692.6, 2719.9, 1.6, 142.1) },
		{ browser: 'chrome', browserVersion: '158.0.8127.37', model: 'astra-6-2', battery: { passed: 7, total: 7 }, batteryNote: 'T5 skipped', batteryWallS: 82.181, t5Mode: 'Skipped', humanInterventions: 0, ordinaryTasks: o(7, 82.2, 55), tokens: astra(911403, 908032, 1618), resources: r(39, 1769.5, 4209.3, 8.8, 261.7) }
	],
	caveats: [
		'Each browser and model ran once, so individual timings are screening observations only.',
		'The only ordinary-task failure was the Daily Mail headline on Opera with Astra 6.2.',
		'Edge and Chrome runs tested the seven ordinary tasks only; T5 was skipped.',
		'Total run time comes from the agent logs and includes closing the browser; the task total adds the seven individual task times.',
		'Neon 4 token counts were not reported by its agent app. Opus 5.5 counts cache reads, cache writes and uncached input separately.',
		'Each browser stayed open across its three runs, so memory and caches could build up. Logging for Comet stopped before its first run.'
	]
};

const frozenRows: readonly Stage2bBrowserRow[] = [
	{ browser: 'helium', versions: '0.22.5.1', completed: 40, exhausted: 0, strict: { passed: 280, total: 280 }, strictPct: 100.0, withRetry: { passed: 280, total: 280 }, withRetryPct: 100.0, cleanTimingN: 40, medianWallS: 138.5, meanWallS: 160.7, medianTaskSumS: 105.4, medianRssMiB: 1635.9, medianPeakRssMiB: 1893.8, maxPeakRssMiB: 2048.3, medianCpuPct: 2.5, maxCpuPct: 206.9 },
	{ browser: 'ego-lite', versions: '0.6.4.22 -> 0.6.4.23', completed: 39, exhausted: 1, strict: { passed: 272, total: 273 }, strictPct: 99.6, withRetry: { passed: 273, total: 273 }, withRetryPct: 100.0, cleanTimingN: 36, medianWallS: 123.4, meanWallS: 158.2, medianTaskSumS: 100.2, medianRssMiB: 1665.7, medianPeakRssMiB: 3998.8, maxPeakRssMiB: 5435.2, medianCpuPct: 24.5, maxCpuPct: 423.3 },
	{ browser: 'chrome', versions: '158.0.8127.37 -> 158.0.8127.107', completed: 39, exhausted: 1, strict: { passed: 267, total: 273 }, strictPct: 97.8, withRetry: { passed: 267, total: 273 }, withRetryPct: 97.8, cleanTimingN: 39, medianWallS: 118.7, meanWallS: 149.0, medianTaskSumS: 102.1, medianRssMiB: 1830.2, medianPeakRssMiB: 4140.8, maxPeakRssMiB: 5443.3, medianCpuPct: 5.2, maxCpuPct: 270.9 }
];

const addendumRows: readonly Stage2bBrowserRow[] = [
	{ browser: 'helium', versions: '0.22.5.1', completed: 5, exhausted: 0, strict: { passed: 35, total: 35 }, strictPct: 100.0, withRetry: null, withRetryPct: null, cleanTimingN: 5, medianWallS: 102.0, meanWallS: 95.0, medianTaskSumS: 95.9, medianRssMiB: 1366.3, medianPeakRssMiB: 1824.3, maxPeakRssMiB: 1862.1, medianCpuPct: 2.4, maxCpuPct: 184.8 },
	{ browser: 'ego-lite', versions: '0.6.4.23', completed: 5, exhausted: 0, strict: { passed: 35, total: 35 }, strictPct: 100.0, withRetry: null, withRetryPct: null, cleanTimingN: 5, medianWallS: 90.1, meanWallS: 93.3, medianTaskSumS: 69.0, medianRssMiB: 1224.4, medianPeakRssMiB: 3373.2, maxPeakRssMiB: 4631.7, medianCpuPct: 8.2, maxCpuPct: 366.2 },
	{ browser: 'chrome', versions: '158.0.8127.107', completed: 5, exhausted: 0, strict: { passed: 35, total: 35 }, strictPct: 100.0, withRetry: null, withRetryPct: null, cleanTimingN: 5, medianWallS: 93.8, meanWallS: 98.4, medianTaskSumS: 81.4, medianRssMiB: 1514.5, medianPeakRssMiB: 3606.6, maxPeakRssMiB: 4692.5, medianCpuPct: 3.4, maxCpuPct: 173.8 }
];

const combinedRows: readonly Stage2bBrowserRow[] = [
	{ browser: 'helium', versions: '0.22.5.1', completed: 45, exhausted: 0, strict: { passed: 315, total: 315 }, strictPct: 100.0, withRetry: { passed: 315, total: 315 }, withRetryPct: 100.0, cleanTimingN: 45, medianWallS: 135.6, meanWallS: 153.4, medianTaskSumS: 103.6, medianRssMiB: 1630.9, medianPeakRssMiB: 1879.1, maxPeakRssMiB: 2048.3, medianCpuPct: 2.4, maxCpuPct: 206.9 },
	{ browser: 'ego-lite', versions: '0.6.4.22 -> 0.6.4.23', completed: 44, exhausted: 1, strict: { passed: 307, total: 308 }, strictPct: 99.7, withRetry: { passed: 308, total: 308 }, withRetryPct: 100.0, cleanTimingN: 41, medianWallS: 115.7, meanWallS: 150.2, medianTaskSumS: 94.3, medianRssMiB: 1661.8, medianPeakRssMiB: 3994.2, maxPeakRssMiB: 5435.2, medianCpuPct: 20.6, maxCpuPct: 423.3 },
	{ browser: 'chrome', versions: '158.0.8127.37 -> 158.0.8127.107', completed: 44, exhausted: 1, strict: { passed: 302, total: 308 }, strictPct: 98.1, withRetry: { passed: 302, total: 308 }, withRetryPct: 98.1, cleanTimingN: 44, medianWallS: 113.7, meanWallS: 143.3, medianTaskSumS: 95.7, medianRssMiB: 1812.0, medianPeakRssMiB: 4140.4, maxPeakRssMiB: 5443.3, medianCpuPct: 4.0, maxCpuPct: 270.9 }
];

export const stage2b: Stage2b = {
	id: 'stage-2b',
	title: 'Model-driven confirmation',
	status: 'complete',
	question: 'Across repeated runs with eight model and agent setups, which shortlisted browser and setup finish agent tasks most reliably and quickly?',
	run: {
		dates: { start: '2026-12-02', end: '2026-12-02', timeZone: nz },
		bskVersion: '0.6.0',
		tasks: ['T0', 'T1', 'T2a', 'T2b', 'T2c', 'T3', 'T4'],
		t5: 'Skipped',
		browsers: ['helium', 'ego-lite', 'chrome'],
		repetitions: 5,
		frozenRoutes: 8,
		frozenCells: 120,
		addendumCells: 15,
		totalCells: 135,
		completedBatteries: 133,
		allowanceExhaustedCells: 2,
		resourceTraces: 31
	},
	browserTables: [
		{ id: 'frozen', title: 'Main test set, 8 setups x 5 repeats', plannedCells: 120, rows: frozenRows, total: { completed: 118, exhausted: 2, strict: { passed: 819, total: 826 }, strictPct: 99.2, withRetry: { passed: 820, total: 826 }, withRetryPct: 99.3, cleanTimingN: 115, medianWallS: 130.0, meanWallS: 155.9, medianTaskSumS: 103.0, medianRssMiB: 1665.7, medianPeakRssMiB: 3890.9, maxPeakRssMiB: 5443.3, medianCpuPct: 6.2, maxCpuPct: 423.3 } },
		{ id: 'sonnet-addendum', title: 'Claude Sonnet 5.5 follow-up, fresh browser per run', plannedCells: 15, rows: addendumRows, total: { completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: null, withRetryPct: null, cleanTimingN: 15, medianWallS: 91.3, meanWallS: 95.6, medianTaskSumS: 81.4, medianRssMiB: 1373.1, medianPeakRssMiB: 2939.3, maxPeakRssMiB: 4692.5, medianCpuPct: 4.0, maxCpuPct: 366.2 } },
		{ id: 'combined', title: 'Combined, all 9 setups', plannedCells: 135, rows: combinedRows, total: { completed: 133, exhausted: 2, strict: { passed: 924, total: 931 }, strictPct: 99.2, withRetry: { passed: 925, total: 931 }, withRetryPct: 99.4, cleanTimingN: 130, medianWallS: 118.8, meanWallS: 149.0, medianTaskSumS: 101.5, medianRssMiB: 1656.0, medianPeakRssMiB: 3846.1, maxPeakRssMiB: 5443.3, medianCpuPct: 5.8, maxCpuPct: 423.3 } }
	],
	browserRanking: [
		{ rank: 1, browser: 'helium', verdict: 'Clear overall winner: 100% first-try pass rate on every run, less than half the peak memory of Ego Lite and Chrome, and the lowest median CPU. Slightly slower median total time.' },
		{ rank: 2, browser: 'ego-lite', verdict: 'High reliability with high CPU and memory cost: one first-try miss, fixed on retry, and the highest median CPU.' },
		{ rank: 3, browser: 'chrome', verdict: 'Fastest median total time, but the lowest reliability and highest memory: 6 of the 7 task failures, all on Codex.' }
	],
	routes: [
		{ order: 1, route: 'Sonnet / Claude', modelName: 'Claude Sonnet 5.5', modelId: 'claude-sonnet-5-5', harness: 'claude', suite: 'addendum', reasoning: 'effort: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 91.3, meanWallS: 95.6, medianTaskSumS: 81.4, note: 'Fastest 100% first-try setup. Started a fresh browser for each run; 3 runs used extra sequential script retries with no overlap.' },
		{ order: 2, route: 'Opus / Claude', modelName: 'Claude Opus 5.5', modelId: 'claude-opus-5-5', harness: 'claude', suite: 'frozen', reasoning: 'effort: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 14, medianWallS: 120.7, meanWallS: 111.1, medianTaskSumS: 98.6, note: 'Top 100% first-try setup in the main set. One run left out of timing due to an overlapping session; one Chrome run completed all seven tasks in a single script (13.3 s).' },
		{ order: 3, route: 'Hydrogen / Antigravity', modelName: 'Gemini 4 Hydrogen', modelId: 'gemini-4-hydrogen', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 124.6, meanWallS: 131.3, medianTaskSumS: 83.7, note: 'Fastest Antigravity setup; zero task failures across all 15 runs.' },
		{ order: 4, route: 'Opus / Antigravity', modelName: 'Claude Opus 5.5', modelId: 'claude-opus-5-5', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', completed: 13, exhausted: 2, strict: { passed: 91, total: 91 }, strictPct: 100.0, withRetry: { passed: 91, total: 91 }, withRetryPct: 100.0, cleanTimingN: 13, medianWallS: 162.7, meanWallS: 164.2, medianTaskSumS: 154.6, note: '100% on completed runs. Two repetition-5 runs (Chrome, Ego Lite) did not run after Antigravity hit its quota.' },
		{ order: 5, route: 'Neon / Antigravity', modelName: 'Gemini 4 Neon', modelId: 'gemini-4-neon', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 204.7, meanWallS: 222.7, medianTaskSumS: 153.5, note: 'Zero task failures across all 15 runs; slow model thinking time.' },
		{ order: 6, route: 'Carbon / Antigravity', modelName: 'Gemini 4 Carbon', modelId: 'gemini-4-carbon', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 290.0, meanWallS: 315.2, medianTaskSumS: 277.5, note: 'Zero task failures across all 15 runs; slowest setup overall.' },
		{ order: 7, route: 'Mythos / Claude', modelName: 'Claude Mythos 5.2', modelId: 'claude-mythos-5-2', harness: 'claude', suite: 'frozen', reasoning: 'effort: high', completed: 15, exhausted: 0, strict: { passed: 104, total: 105 }, strictPct: 99.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 84.7, meanWallS: 84.1, medianTaskSumS: 82.3, note: 'Fastest setup overall. Only miss: one Ego Lite T3 that failed in order and passed when retried after T4.' },
		{ order: 8, route: 'Astra / Codex', modelName: 'GPT 6.2 Astra', modelId: 'gpt-6.2-astra', harness: 'codex', suite: 'frozen', reasoning: 'reasoningEffort: high', completed: 15, exhausted: 0, strict: { passed: 104, total: 105 }, strictPct: 99.0, withRetry: { passed: 104, total: 105 }, withRetryPct: 99.0, cleanTimingN: 15, medianWallS: 98.9, meanWallS: 118.3, medianTaskSumS: 98.9, note: 'Fast and reliable on Helium and Ego Lite; one Chrome T4 failure (element not found after 334.0 s).' },
		{ order: 9, route: 'Sol / Codex', modelName: 'GPT 6.2 Sol', modelId: 'gpt-6.2-sol', harness: 'codex', suite: 'frozen', reasoning: 'reasoningEffort: high', completed: 15, exhausted: 0, strict: { passed: 100, total: 105 }, strictPct: 95.2, withRetry: { passed: 100, total: 105 }, withRetryPct: 95.2, cleanTimingN: 13, medianWallS: 89.4, meanWallS: 89.9, medianTaskSumS: 81.2, note: 'Fast and 100% on Helium and Ego Lite, with 5 Chrome task failures (one run 4/7, one 5/7). Two Ego Lite runs left out of timing.' }
	],
	routeRankingOrder: 'Ordered by reliability, then median total time.',
	routeHighlights: [
		{ rank: 1, route: 'Sonnet / Claude', verdict: 'Best balance of reliability and speed: 105/105 passed first time at 91.3 s median total time.' },
		{ rank: 2, route: 'Mythos / Claude', verdict: 'Fastest setup overall: 84.7 s median total time, 104/105 passed first time and 105/105 with retry.' },
		{ rank: 3, route: 'Opus / Claude', verdict: 'Top 100% first-try setup in the main set at 120.7 s median total time.' }
	],
	failures: [
		{ browser: 'chrome', route: 'Sol / Codex', passed: { passed: 4, total: 7 }, failedTasks: ['T1', 'T2a', 'T3'], note: 'Repetition 2' },
		{ browser: 'chrome', route: 'Sol / Codex', passed: { passed: 5, total: 7 }, failedTasks: ['T0', 'T2a'], note: 'Repetition 5' },
		{ browser: 'chrome', route: 'Astra / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T4'], note: 'Repetition 3; element not found after 333.996 s' },
		{ browser: 'ego-lite', route: 'Mythos / Claude', passed: { passed: 6, total: 7 }, failedTasks: ['T3'], note: 'Repetition 2; passed when retried out of order after T4' }
	],
	caveats: [
		'The Sonnet follow-up started a fresh browser for every run, while the main set kept each browser open across eight runs in a row. Speed and reliability compare directly; Sonnet\'s lower memory comes from those fresh launches rather than lower browser memory use.',
		'Two Opus / Antigravity runs hit quota: Antigravity\'s third-party Anthropic quota ran out in repetition 5. Zero tasks were attempted, with no swap-in or paid overage.',
		'All 7 first-try failures came from four runs: two Sol / Codex and one Astra / Codex on Chrome, plus one Mythos / Claude on Ego Lite that passed on retry.',
		'Total run time includes model thinking time between tasks. Some runs bundled each task into one shell script, so task totals and total times differ by setup.',
		'Clean timing leaves out three runs: two with overlapping sessions and one whose time could only be approximated from its log.',
		'Ego Lite updated from 0.6.4.22 to 0.6.4.23 from repetition 3, and Chrome updated from 158.0.8127.37 to 158.0.8127.107 from repetition 4. Helium stayed on 0.22.5.1.',
		'Resource readings match browser-process samples on the Mac to run windows on the driver PC; any small clock difference between the two machines was not measured.'
	]
};

const tt = (T0: number, T1: number, T2a: number, T2b: number, T2c: number, T3: number, T4: number): OrdinaryTaskTimes => ({ T0, T1, T2a, T2b, T2c, T3, T4 });
const m = (passed: number, total: number): DriverMatrixCell => ({ status: 'measured', passed, total });

export const stage3: Stage3 = {
	id: 'stage-3',
	title: 'Other drivers',
	status: 'partial',
	question: 'Does the driver matter? The same seven tasks run through Playwright over CDP, Chrome DevTools MCP, Playwright MCP, agent-browser, and BrowserSkill CLI versus MCP.',
	run: {
		dates: { start: '2026-12-01', end: '2026-12-01', timeZone: nz },
		batteriesPerDriver: '1 warm-up and 5 measured runs per driver and browser, with driver order rotated',
		profiles: 'CDP drivers start a fresh temporary profile in a visible window for every run',
		bskProfiles: 'BrowserSkill uses the paired signed-out test profile, a fresh session per task, and alternating CLI and MCP order',
		scoredChecksPerBattery: 7
	},
	drivers: [
		{ id: 'playwright-cdp', name: 'Playwright over CDP', version: '1.65.1', transport: 'Playwright library connected over CDP', replyFormat: 'Library objects; raw network bytes unavailable' },
		{ id: 'playwright-mcp', name: 'Playwright MCP', version: '0.0.86', transport: 'MCP over standard I/O, connected over CDP', replyFormat: 'MCP results' },
		{ id: 'chrome-devtools-mcp', name: 'Chrome DevTools MCP', version: '1.14.0', transport: 'MCP over standard I/O, connected over CDP', replyFormat: 'MCP results' },
		{ id: 'agent-browser', name: 'agent-browser', version: '0.45.0', transport: 'CLI connected over CDP', replyFormat: 'Command-line text output' },
		{ id: 'bsk-cli', name: 'BrowserSkill CLI', version: '0.6.0', transport: 'CLI through the paired browser extension', replyFormat: 'Command-line JSON output' },
		{ id: 'bsk-mcp', name: 'BrowserSkill MCP', version: '0.6.0', transport: 'MCP through the paired browser extension', replyFormat: 'MCP text response' }
	],
	matrixBrowsers: ['chrome', 'chromium', 'brave', 'helium', 'opera', 'edge', 'comet', 'ego-lite', 'ardia', 'vivaldi'],
	matrix: [
		{ browser: 'chrome', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'chromium', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(30, 35), 'bsk-mcp': m(30, 35) } },
		{ browser: 'brave', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'helium', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'opera', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(31, 35), 'bsk-mcp': m(30, 35) } },
		{ browser: 'edge', cells: { 'playwright-cdp': { status: 'ineligible', reason: 'Remote SSH-tunnel login (T2a) missed the /secure redirect - same-Mac Playwright over CDP passed 35/35 in Stage 3b.' }, 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'comet', cells: { 'playwright-cdp': { status: 'not-run', reason: 'Remote four-driver batch stopped on Comet\'s internal startup tab - same-Mac Playwright over CDP passed 35/35 in Stage 3b.' }, 'playwright-mcp': { status: 'not-run', reason: 'Remote four-driver batch stopped on Comet\'s internal startup tab - same-Mac Playwright over CDP passed 35/35 in Stage 3b.' }, 'chrome-devtools-mcp': { status: 'not-run', reason: 'Remote four-driver batch stopped on Comet\'s internal startup tab - same-Mac Playwright over CDP passed 35/35 in Stage 3b.' }, 'agent-browser': { status: 'not-run', reason: 'Remote four-driver batch stopped on Comet\'s internal startup tab - same-Mac Playwright over CDP passed 35/35 in Stage 3b.' }, 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'ego-lite', cells: { 'playwright-cdp': { status: 'unverified', reason: 'Remote pilot passed 7/7 twice before a witness-count mismatch - same-Mac Playwright over CDP passed 35/35 in Stage 3b.' }, 'playwright-mcp': { status: 'not-run', reason: 'Not run in the two-host batch - Ego Lite passed 35/35 locally over CDP in Stage 3b and 36/42 in BrowserSkill Local.' }, 'chrome-devtools-mcp': { status: 'not-run', reason: 'Not run in the two-host batch - Ego Lite passed 35/35 locally over CDP in Stage 3b and 36/42 in BrowserSkill Local.' }, 'agent-browser': { status: 'not-run', reason: 'Not run in the two-host batch - Ego Lite passed 35/35 locally over CDP in Stage 3b and 36/42 in BrowserSkill Local.' }, 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'ardia', cells: { 'playwright-cdp': { status: 'not-run', reason: 'Two-host runner lacked ARDIA_DATA_DIR isolation - same-Mac Playwright over CDP passed 35/35 in 13.54 s on 0.2.51-nightly.3 (11.58 s on 0.2.49) in Stage 3b.' }, 'playwright-mcp': { status: 'not-run', reason: 'Two-host runner lacked ARDIA_DATA_DIR isolation - same-Mac Playwright over CDP passed 35/35 in 13.54 s on 0.2.51-nightly.3 (11.58 s on 0.2.49) in Stage 3b.' }, 'chrome-devtools-mcp': { status: 'not-run', reason: 'Two-host runner lacked ARDIA_DATA_DIR isolation - same-Mac Playwright over CDP passed 35/35 in 13.54 s on 0.2.51-nightly.3 (11.58 s on 0.2.49) in Stage 3b.' }, 'agent-browser': { status: 'not-run', reason: 'Two-host runner lacked ARDIA_DATA_DIR isolation - same-Mac Playwright over CDP passed 35/35 in 13.54 s on 0.2.51-nightly.3 (11.58 s on 0.2.49) in Stage 3b.' }, 'bsk-cli': { status: 'ineligible', reason: 'Remote 0.2.49 pilot passed T0 before navigation permission errors on T1 to T2b - re-tested in temporary BrowserSkill 0.6.0 Local mode below, Ardia 0.2.51-nightly.3 passed 35/35 in 11.70 s.' }, 'bsk-mcp': { status: 'ineligible', reason: 'Remote 0.2.49 pilot passed T0 before navigation permission errors on T1 to T2b - re-tested in temporary BrowserSkill 0.6.0 Local mode below, Ardia 0.2.51-nightly.3 passed 35/35 in 11.39 s.' } } },
		{ browser: 'vivaldi', cells: { 'playwright-cdp': { status: 'incompatible', reason: 'Vivaldi\'s extension-hosted window.html shell exposes unattached guest page targets that stall Playwright connectOverCDP newPage().' }, 'playwright-mcp': { status: 'not-run', reason: 'Skipped after Vivaldi\'s <webview> guest targets stalled Playwright CDP - Chrome DevTools MCP scored 23/42 locally in Stage 4.' }, 'chrome-devtools-mcp': { status: 'not-run', reason: 'Skipped after Vivaldi\'s <webview> guest targets stalled Playwright CDP - Chrome DevTools MCP scored 23/42 locally in Stage 4.' }, 'agent-browser': { status: 'not-run', reason: 'Skipped after Vivaldi\'s <webview> guest targets stalled Playwright CDP - Chrome DevTools MCP scored 23/42 locally in Stage 4.' }, 'bsk-cli': { status: 'incompatible', reason: 'Vivaldi\'s macOS extension toolbar pop-up rejected paste during BrowserSkill pairing.' }, 'bsk-mcp': { status: 'incompatible', reason: 'Vivaldi\'s macOS extension toolbar pop-up rejected paste during BrowserSkill pairing.' } } }
	],
	cohorts: [
		{
			browser: 'chrome',
			browserVersion: '158.0.8127.37',
			note: null,
			rows: [
				{ driver: 'playwright-cdp', passed: 35, total: 35, medianBatteryS: 13.54, minBatteryS: 13.35, maxBatteryS: 14.82, medianAttachMs: 25.3, taskMedianS: tt(0.08, 1.05, 3.02, 0.32, 6.09, 2.03, 0.2), browserPeakRssMiB: 1504.8, driverPeakRssMiB: 153.7, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
				{ driver: 'agent-browser', passed: 35, total: 35, medianBatteryS: 15.7, minBatteryS: 15.27, maxBatteryS: 16.37, medianAttachMs: 129.0, taskMedianS: tt(0.12, 1.85, 3.44, 0.36, 5.41, 3.31, 0.22), browserPeakRssMiB: 2072.4, driverPeakRssMiB: 143.7, nativeTaskCalls: 75.0, nativeTaskRepliesKiB: 465.4 },
				{ driver: 'chrome-devtools-mcp', passed: 35, total: 35, medianBatteryS: 19.88, minBatteryS: 19.05, maxBatteryS: 20.02, medianAttachMs: 294.4, taskMedianS: tt(0.33, 2.1, 4.08, 0.77, 5.58, 3.39, 2.16), browserPeakRssMiB: 2324.1, driverPeakRssMiB: 395.6, nativeTaskCalls: 79.0, nativeTaskRepliesKiB: 1000.1 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 19.69, minBatteryS: 19.37, maxBatteryS: 20.57, medianAttachMs: 214.9, taskMedianS: tt(0.15, 1.95, 3.99, 0.37, 5.7, 3.03, 3.57), browserPeakRssMiB: 2246.7, driverPeakRssMiB: 296.8, nativeTaskCalls: 66.0, nativeTaskRepliesKiB: 380.8 }
			]
		},
		{
			browser: 'chromium',
			browserVersion: '160.0.8194.0',
			note: 'Resumed after a network dropout; 22 runs came from before the interruption.',
			rows: [
				{ driver: 'playwright-cdp', passed: 35, total: 35, medianBatteryS: 14.52, minBatteryS: 14.31, maxBatteryS: 14.8, medianAttachMs: 28.3, taskMedianS: tt(0.08, 1.05, 3.0, 0.32, 5.63, 3.6, 0.2), browserPeakRssMiB: 2803.2, driverPeakRssMiB: 154.4, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
				{ driver: 'agent-browser', passed: 35, total: 35, medianBatteryS: 16.54, minBatteryS: 16.07, maxBatteryS: 17.25, medianAttachMs: 126.1, taskMedianS: tt(0.15, 1.76, 3.33, 0.34, 5.37, 4.53, 0.24), browserPeakRssMiB: 2964.0, driverPeakRssMiB: 143.4, nativeTaskCalls: 75.0, nativeTaskRepliesKiB: 536.2 },
				{ driver: 'chrome-devtools-mcp', passed: 35, total: 35, medianBatteryS: 20.02, minBatteryS: 19.89, maxBatteryS: 20.54, medianAttachMs: 292.2, taskMedianS: tt(0.33, 2.09, 4.08, 0.77, 5.59, 3.89, 2.18), browserPeakRssMiB: 2849.8, driverPeakRssMiB: 395.6, nativeTaskCalls: 79.0, nativeTaskRepliesKiB: 1142.3 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 21.24, minBatteryS: 19.8, maxBatteryS: 22.76, medianAttachMs: 216.4, taskMedianS: tt(0.15, 1.86, 3.72, 0.36, 5.68, 4.83, 3.7), browserPeakRssMiB: 3097.6, driverPeakRssMiB: 310.7, nativeTaskCalls: 67.0, nativeTaskRepliesKiB: 461.9 }
			]
		},
		{
			browser: 'brave',
			browserVersion: '1.100.59',
			note: null,
			rows: [
				{ driver: 'playwright-cdp', passed: 35, total: 35, medianBatteryS: 13.13, minBatteryS: 12.93, maxBatteryS: 14.18, medianAttachMs: 21.4, taskMedianS: tt(0.11, 1.07, 3.04, 0.33, 5.64, 1.95, 0.21), browserPeakRssMiB: 1185.0, driverPeakRssMiB: 153.5, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
				{ driver: 'agent-browser', passed: 35, total: 35, medianBatteryS: 15.55, minBatteryS: 14.86, maxBatteryS: 16.14, medianAttachMs: 125.8, taskMedianS: tt(0.15, 1.71, 3.7, 0.38, 5.42, 3.01, 0.23), browserPeakRssMiB: 1293.1, driverPeakRssMiB: 143.4, nativeTaskCalls: 75.0, nativeTaskRepliesKiB: 543.7 },
				{ driver: 'chrome-devtools-mcp', passed: 35, total: 35, medianBatteryS: 19.75, minBatteryS: 19.44, maxBatteryS: 20.51, medianAttachMs: 290.5, taskMedianS: tt(0.35, 2.21, 4.35, 0.78, 5.6, 3.16, 2.19), browserPeakRssMiB: 1537.5, driverPeakRssMiB: 395.4, nativeTaskCalls: 78.0, nativeTaskRepliesKiB: 806.3 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 18.89, minBatteryS: 18.5, maxBatteryS: 19.75, medianAttachMs: 210.0, taskMedianS: tt(0.16, 1.94, 4.03, 0.38, 5.71, 2.99, 2.83), browserPeakRssMiB: 1542.2, driverPeakRssMiB: 297.5, nativeTaskCalls: 66.0, nativeTaskRepliesKiB: 453.7 }
			]
		},
		{
			browser: 'helium',
			browserVersion: '0.22.5.1',
			note: 'The driver PC was also generating reports during this run, so timings include any extra load from that work.',
			rows: [
				{ driver: 'playwright-cdp', passed: 35, total: 35, medianBatteryS: 14.0, minBatteryS: 13.45, maxBatteryS: 14.87, medianAttachMs: 22.1, taskMedianS: tt(0.95, 1.07, 2.72, 0.32, 5.66, 2.05, 0.22), browserPeakRssMiB: 1203.3, driverPeakRssMiB: 153.6, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
				{ driver: 'agent-browser', passed: 35, total: 35, medianBatteryS: 16.84, minBatteryS: 15.62, maxBatteryS: 17.06, medianAttachMs: 124.1, taskMedianS: tt(0.84, 1.89, 3.38, 0.36, 5.41, 3.98, 0.22), browserPeakRssMiB: 1510.7, driverPeakRssMiB: 143.7, nativeTaskCalls: 75.0, nativeTaskRepliesKiB: 539.2 },
				{ driver: 'chrome-devtools-mcp', passed: 35, total: 35, medianBatteryS: 20.25, minBatteryS: 19.06, maxBatteryS: 20.5, medianAttachMs: 291.0, taskMedianS: tt(0.77, 2.3, 4.18, 0.78, 5.59, 2.92, 2.17), browserPeakRssMiB: 1688.3, driverPeakRssMiB: 395.5, nativeTaskCalls: 78.0, nativeTaskRepliesKiB: 802.9 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 18.93, minBatteryS: 18.69, maxBatteryS: 19.37, medianAttachMs: 206.0, taskMedianS: tt(0.78, 1.85, 3.75, 0.37, 5.7, 2.69, 2.82), browserPeakRssMiB: 1629.1, driverPeakRssMiB: 296.0, nativeTaskCalls: 66.0, nativeTaskRepliesKiB: 450.8 }
			]
		},
		{
			browser: 'opera',
			browserVersion: '141.0.6089.33',
			note: null,
			rows: [
				{ driver: 'playwright-cdp', passed: 35, total: 35, medianBatteryS: 17.21, minBatteryS: 16.03, maxBatteryS: 18.56, medianAttachMs: 27.6, taskMedianS: tt(0.12, 1.08, 2.95, 0.32, 6.56, 2.78, 0.26), browserPeakRssMiB: 3208.7, driverPeakRssMiB: 153.0, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
				{ driver: 'agent-browser', passed: 35, total: 35, medianBatteryS: 18.13, minBatteryS: 17.86, maxBatteryS: 18.22, medianAttachMs: 125.5, taskMedianS: tt(0.17, 1.71, 3.35, 0.37, 5.42, 3.47, 0.24), browserPeakRssMiB: 3089.5, driverPeakRssMiB: 143.7, nativeTaskCalls: 75.0, nativeTaskRepliesKiB: 553.1 },
				{ driver: 'chrome-devtools-mcp', passed: 35, total: 35, medianBatteryS: 22.13, minBatteryS: 21.48, maxBatteryS: 22.39, medianAttachMs: 287.1, taskMedianS: tt(0.35, 2.26, 4.07, 0.77, 5.6, 3.49, 2.18), browserPeakRssMiB: 3333.5, driverPeakRssMiB: 404.0, nativeTaskCalls: 79.0, nativeTaskRepliesKiB: 1142.5 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 21.94, minBatteryS: 21.76, maxBatteryS: 22.11, medianAttachMs: 212.1, taskMedianS: tt(0.18, 1.81, 3.88, 0.36, 5.74, 2.98, 3.64), browserPeakRssMiB: 3462.8, driverPeakRssMiB: 299.3, nativeTaskCalls: 66.0, nativeTaskRepliesKiB: 464.6 }
			]
		},
		{
			browser: 'edge',
			browserVersion: '158.0.4370.45',
			note: 'Three working drivers; resumed after an interruption, with 5 runs from before it.',
			rows: [
				{ driver: 'agent-browser', passed: 35, total: 35, medianBatteryS: 16.09, minBatteryS: 15.82, maxBatteryS: 17.53, medianAttachMs: 127.5, taskMedianS: tt(0.17, 2.21, 3.28, 0.35, 5.4, 3.27, 0.42), browserPeakRssMiB: 2018.7, driverPeakRssMiB: 143.5, nativeTaskCalls: 75.0, nativeTaskRepliesKiB: 553.3 },
				{ driver: 'chrome-devtools-mcp', passed: 35, total: 35, medianBatteryS: 20.14, minBatteryS: 19.89, maxBatteryS: 20.77, medianAttachMs: 296.2, taskMedianS: tt(0.35, 2.38, 4.06, 0.76, 5.58, 3.37, 2.34), browserPeakRssMiB: 1928.7, driverPeakRssMiB: 398.5, nativeTaskCalls: 79.0, nativeTaskRepliesKiB: 1142.7 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 19.86, minBatteryS: 19.45, maxBatteryS: 20.04, medianAttachMs: 212.9, taskMedianS: tt(0.16, 2.32, 3.72, 0.35, 5.7, 2.89, 3.63), browserPeakRssMiB: 1875.5, driverPeakRssMiB: 307.0, nativeTaskCalls: 66.0, nativeTaskRepliesKiB: 464.9 }
			]
		}
	],
	phases: [
		{ browser: 'chrome', driver: 'playwright-cdp', taskS: 12.49, coldStartMs: 615, warmStartMs: 20, shutdownMs: 196 },
		{ browser: 'chrome', driver: 'agent-browser', taskS: 14.28, coldStartMs: 711, warmStartMs: 41, shutdownMs: 200 },
		{ browser: 'chrome', driver: 'playwright-mcp', taskS: 18.24, coldStartMs: 816, warmStartMs: 34, shutdownMs: 215 },
		{ browser: 'chrome', driver: 'chrome-devtools-mcp', taskS: 17.57, coldStartMs: 884, warmStartMs: 143, shutdownMs: 218 },
		{ browser: 'chrome', driver: 'bsk-cli', taskS: 11.98, coldStartMs: null, warmStartMs: 64, shutdownMs: null },
		{ browser: 'chrome', driver: 'bsk-mcp', taskS: 11.26, coldStartMs: null, warmStartMs: 63, shutdownMs: null },
		{ browser: 'chromium', driver: 'playwright-cdp', taskS: 13.17, coldStartMs: 620, warmStartMs: 18, shutdownMs: 159 },
		{ browser: 'chromium', driver: 'agent-browser', taskS: 15.18, coldStartMs: 699, warmStartMs: 43, shutdownMs: 164 },
		{ browser: 'chromium', driver: 'playwright-mcp', taskS: 19.87, coldStartMs: 799, warmStartMs: 28, shutdownMs: 159 },
		{ browser: 'chromium', driver: 'chrome-devtools-mcp', taskS: 17.7, coldStartMs: 874, warmStartMs: 143, shutdownMs: 167 },
		{ browser: 'brave', driver: 'playwright-cdp', taskS: 12.15, coldStartMs: 606, warmStartMs: 20, shutdownMs: 157 },
		{ browser: 'brave', driver: 'agent-browser', taskS: 14.17, coldStartMs: 713, warmStartMs: 42, shutdownMs: 161 },
		{ browser: 'brave', driver: 'playwright-mcp', taskS: 17.52, coldStartMs: 799, warmStartMs: 36, shutdownMs: 159 },
		{ browser: 'brave', driver: 'chrome-devtools-mcp', taskS: 17.48, coldStartMs: 879, warmStartMs: 147, shutdownMs: 164 },
		{ browser: 'brave', driver: 'bsk-cli', taskS: 13.62, coldStartMs: null, warmStartMs: 75, shutdownMs: null },
		{ browser: 'brave', driver: 'bsk-mcp', taskS: 13.41, coldStartMs: null, warmStartMs: 71, shutdownMs: null },
		{ browser: 'helium', driver: 'playwright-cdp', taskS: 13.03, coldStartMs: 611, warmStartMs: 18, shutdownMs: 152 },
		{ browser: 'helium', driver: 'agent-browser', taskS: 15.52, coldStartMs: 715, warmStartMs: 38, shutdownMs: 157 },
		{ browser: 'helium', driver: 'playwright-mcp', taskS: 17.61, coldStartMs: 791, warmStartMs: 29, shutdownMs: 155 },
		{ browser: 'helium', driver: 'chrome-devtools-mcp', taskS: 17.46, coldStartMs: 886, warmStartMs: 142, shutdownMs: 157 },
		{ browser: 'helium', driver: 'bsk-cli', taskS: 12.92, coldStartMs: null, warmStartMs: 48, shutdownMs: null },
		{ browser: 'helium', driver: 'bsk-mcp', taskS: 12.75, coldStartMs: null, warmStartMs: 50, shutdownMs: null },
		{ browser: 'opera', driver: 'playwright-cdp', taskS: 12.85, coldStartMs: 635, warmStartMs: 49, shutdownMs: 2483 },
		{ browser: 'opera', driver: 'agent-browser', taskS: 14.26, coldStartMs: 721, warmStartMs: 60, shutdownMs: 2494 },
		{ browser: 'opera', driver: 'playwright-mcp', taskS: 18.12, coldStartMs: 800, warmStartMs: 50, shutdownMs: 2488 },
		{ browser: 'opera', driver: 'chrome-devtools-mcp', taskS: 17.52, coldStartMs: 883, warmStartMs: 160, shutdownMs: 2564 },
		{ browser: 'edge', driver: 'agent-browser', taskS: 14.6, coldStartMs: 720, warmStartMs: 43, shutdownMs: 225 },
		{ browser: 'edge', driver: 'playwright-mcp', taskS: 18.37, coldStartMs: 782, warmStartMs: 34, shutdownMs: 225 },
		{ browser: 'edge', driver: 'chrome-devtools-mcp', taskS: 17.82, coldStartMs: 882, warmStartMs: 146, shutdownMs: 227 },
		{ browser: 'edge', driver: 'bsk-cli', taskS: 12.28, coldStartMs: null, warmStartMs: 72, shutdownMs: null },
		{ browser: 'edge', driver: 'bsk-mcp', taskS: 12.17, coldStartMs: null, warmStartMs: 70, shutdownMs: null },
		{ browser: 'comet', driver: 'bsk-cli', taskS: 12.87, coldStartMs: null, warmStartMs: 137, shutdownMs: null },
		{ browser: 'comet', driver: 'bsk-mcp', taskS: 12.51, coldStartMs: null, warmStartMs: 142, shutdownMs: null },
		{ browser: 'ego-lite', driver: 'bsk-cli', taskS: 12.31, coldStartMs: null, warmStartMs: 70, shutdownMs: null },
		{ browser: 'ego-lite', driver: 'bsk-mcp', taskS: 12.19, coldStartMs: null, warmStartMs: 65, shutdownMs: null }
	],
	bskComparisons: [
		{
			browser: 'chrome',
			browserVersion: '158.0.8127.37',
			cli: { passed: 35, total: 35, medianBatteryS: 12.719, minBatteryS: 12.26, maxBatteryS: 20.71, taskMedianS: tt(0.21, 0.79, 1.17, 0.48, 5.55, 3.48, 1.01), nativeTaskRepliesB: 381134, compactTaskRepliesB: 377196, t1SyncCompactB: 151299 },
			mcp: { passed: 35, total: 35, medianBatteryS: 11.934, minBatteryS: 11.8, maxBatteryS: 12.9, taskMedianS: tt(0.19, 0.76, 1.14, 0.47, 5.53, 2.96, 0.91), nativeTaskRepliesB: 13760, compactTaskRepliesB: 13760, t1SyncCompactB: 554 },
			medianPairedCliMinusMcpS: 0.914,
			pairedRange: null
		},
		{
			browser: 'brave',
			browserVersion: '1.100.59',
			cli: { passed: 35, total: 35, medianBatteryS: 14.459, minBatteryS: 13.53, maxBatteryS: 14.61, taskMedianS: tt(0.23, 1.13, 1.2, 0.54, 5.63, 4.67, 1.02), nativeTaskRepliesB: 392463, compactTaskRepliesB: 388484, t1SyncCompactB: 155996 },
			mcp: { passed: 35, total: 35, medianBatteryS: 14.164, minBatteryS: 13.47, maxBatteryS: 14.56, taskMedianS: tt(0.22, 1.11, 1.19, 0.51, 5.64, 4.56, 0.95), nativeTaskRepliesB: 13883, compactTaskRepliesB: 13883, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: 0.157,
			pairedRange: '0.298 s in CLI\'s favour to 0.907 s in MCP\'s favour'
		},
		{
			browser: 'helium',
			browserVersion: '0.22.5.1',
			cli: { passed: 35, total: 35, medianBatteryS: 13.49, minBatteryS: 13.36, maxBatteryS: 13.52, taskMedianS: tt(0.22, 0.94, 1.17, 0.49, 5.61, 4.12, 0.94), nativeTaskRepliesB: 390313, compactTaskRepliesB: 386375, t1SyncCompactB: 155995 },
			mcp: { passed: 35, total: 35, medianBatteryS: 13.249, minBatteryS: 13.2, maxBatteryS: 13.85, taskMedianS: tt(0.2, 0.93, 1.14, 0.47, 5.55, 4.08, 0.89), nativeTaskRepliesB: 13738, compactTaskRepliesB: 13738, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: 0.24,
			pairedRange: '0.483 s in CLI\'s favour to 0.330 s in MCP\'s favour'
		},
		{
			browser: 'comet',
			browserVersion: '157.0.8103.366',
			cli: { passed: 35, total: 35, medianBatteryS: 14.256, minBatteryS: 13.87, maxBatteryS: 15.14, taskMedianS: tt(0.38, 1.35, 1.34, 0.63, 5.77, 3.67, 1.16), nativeTaskRepliesB: 392236, compactTaskRepliesB: 388298, t1SyncCompactB: 155996 },
			mcp: { passed: 35, total: 35, medianBatteryS: 13.865, minBatteryS: 13.7, maxBatteryS: 14.96, taskMedianS: tt(0.35, 1.38, 1.32, 0.59, 5.74, 3.39, 1.09), nativeTaskRepliesB: 13740, compactTaskRepliesB: 13740, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: 0.212,
			pairedRange: '0.404 s in CLI\'s favour to 1.274 s in MCP\'s favour'
		},
		{
			browser: 'ego-lite',
			browserVersion: '0.6.4.22',
			cli: { passed: 35, total: 35, medianBatteryS: 13.108, minBatteryS: 12.85, maxBatteryS: 13.4, taskMedianS: tt(0.25, 0.93, 1.21, 0.52, 5.62, 3.69, 1.0), nativeTaskRepliesB: 388508, compactTaskRepliesB: 384570, t1SyncCompactB: 155997 },
			mcp: { passed: 35, total: 35, medianBatteryS: 12.928, minBatteryS: 12.82, maxBatteryS: 13.69, taskMedianS: tt(0.23, 0.91, 1.17, 0.49, 5.56, 3.67, 0.91), nativeTaskRepliesB: 13792, compactTaskRepliesB: 13792, t1SyncCompactB: 556 },
			medianPairedCliMinusMcpS: 0.039,
			pairedRange: '0.824 s in CLI\'s favour to 0.496 s in MCP\'s favour'
		},
		{
			browser: 'edge',
			browserVersion: '158.0.4370.45',
			cli: { passed: 35, total: 35, medianBatteryS: 13.054, minBatteryS: 12.24, maxBatteryS: 13.33, taskMedianS: tt(0.22, 0.95, 1.19, 0.49, 6.34, 2.79, 1.03), nativeTaskRepliesB: 332059, compactTaskRepliesB: 328121, t1SyncCompactB: 156229 },
			mcp: { passed: 35, total: 35, medianBatteryS: 12.836, minBatteryS: 11.9, maxBatteryS: 14.0, taskMedianS: tt(0.19, 0.88, 1.17, 0.47, 6.33, 2.74, 0.94), nativeTaskRepliesB: 13681, compactTaskRepliesB: 13681, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: -0.199,
			pairedRange: '0.915 s in CLI\'s favour to 1.010 s in MCP\'s favour'
		},
		{
			browser: 'opera',
			browserVersion: '141.0.6089.33',
			cli: { passed: 31, total: 35, medianBatteryS: 12.996, minBatteryS: 12.93, maxBatteryS: 14.39, taskMedianS: { T0: 0.25, T1: 0.96, T2a: 1.25, T2b: 0.52, T2c: 6.32, T3: 2.62, T4: 1.0 }, nativeTaskRepliesB: 179238, compactTaskRepliesB: 175880, t1SyncCompactB: 156230 },
			mcp: { passed: 30, total: 35, medianBatteryS: 12.838, minBatteryS: 12.21, maxBatteryS: 14.15, taskMedianS: { T0: 0.21, T1: 0.94, T2a: 1.24, T2b: 0.48, T2c: 6.42, T3: null, T4: 1.01 }, nativeTaskRepliesB: 11567, compactTaskRepliesB: 11567, t1SyncCompactB: 557 },
			medianPairedCliMinusMcpS: 0.159,
			pairedRange: '1.215 s in CLI\'s favour to 1.613 s in MCP\'s favour',
			note: 'Opera missed T3 (Daily Mail) in 4/5 CLI runs and 5/5 MCP runs.'
		},
		{
			browser: 'chromium',
			browserVersion: '160.0.8194.0',
			cli: { passed: 30, total: 35, medianBatteryS: 29.458, minBatteryS: 29.15, maxBatteryS: 46.98, taskMedianS: { T0: 0.21, T1: 0.92, T2a: 6.34, T2b: 0.49, T2c: 11.29, T3: 4.7, T4: null }, nativeTaskRepliesB: 349169, compactTaskRepliesB: 345383, t1SyncCompactB: 175878 },
			mcp: { passed: 30, total: 35, medianBatteryS: 28.797, minBatteryS: 27.79, maxBatteryS: 34.93, taskMedianS: { T0: 0.17, T1: 0.89, T2a: 6.34, T2b: 0.46, T2c: 11.18, T3: 4.36, T4: null }, nativeTaskRepliesB: 13609, compactTaskRepliesB: 13609, t1SyncCompactB: 556 },
			medianPairedCliMinusMcpS: 0.948,
			pairedRange: '5.778 s in CLI\'s favour to 17.806 s in MCP\'s favour',
			note: 'Chromium missed T4 (TodoMVC) in 5/5 runs on both CLI and MCP.'
		},
		{
			browser: 'ardia',
			browserVersion: '0.2.51-nightly.3',
			cli: { passed: 35, total: 35, medianBatteryS: 11.701, minBatteryS: 11.584, maxBatteryS: 12.928, taskMedianS: tt(0.177, 0.925, 1.112, 0.44, 5.534, 2.551, 0.912), nativeTaskRepliesB: 363208, compactTaskRepliesB: 359114, t1SyncCompactB: null },
			mcp: { passed: 35, total: 35, medianBatteryS: 11.391, minBatteryS: 11.326, maxBatteryS: 12.217, taskMedianS: tt(0.141, 0.946, 1.083, 0.418, 5.498, 2.523, 0.818), nativeTaskRepliesB: 382835, compactTaskRepliesB: 15862, t1SyncCompactB: null },
			medianPairedCliMinusMcpS: 0.258,
			pairedRange: '0.516 s in CLI\'s favour to 1.308 s in MCP\'s favour',
			note: 'Ardia 0.2.51-nightly.3 ran in temporary BrowserSkill 0.6.0 Local mode via ARDIA_DATA_DIR on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing), resolving the 0.2.49 Remote navigation permission errors.'
		},
		{
			browser: 'aside',
			browserVersion: '2.0.2649.138',
			cli: { passed: 35, total: 35, medianBatteryS: 13.393, minBatteryS: 12.852, maxBatteryS: 14.209, taskMedianS: tt(0.325, 1.088, 1.283, 0.557, 5.629, 3.435, 1.101), nativeTaskRepliesB: 362497, compactTaskRepliesB: 358530, t1SyncCompactB: null },
			mcp: { passed: 35, total: 35, medianBatteryS: 12.788, minBatteryS: 12.342, maxBatteryS: 14.735, taskMedianS: tt(0.249, 1.115, 1.215, 0.486, 5.627, 3.086, 0.966), nativeTaskRepliesB: 344501, compactTaskRepliesB: 14084, t1SyncCompactB: null },
			medianPairedCliMinusMcpS: 0.73,
			pairedRange: '1.883 s in CLI\'s favour to 1.051 s in MCP\'s favour',
			note: 'Aside 2.0.2649.138 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing).'
		},
		{
			browser: 'cra',
			browserVersion: '0.1.67',
			cli: { passed: 35, total: 35, medianBatteryS: 11.107, minBatteryS: 11.058, maxBatteryS: 11.507, taskMedianS: tt(0.164, 0.709, 1.117, 0.422, 5.496, 2.203, 0.924), nativeTaskRepliesB: 370484, compactTaskRepliesB: 366515, t1SyncCompactB: null },
			mcp: { passed: 35, total: 35, medianBatteryS: 10.841, minBatteryS: 10.402, maxBatteryS: 11.336, taskMedianS: tt(0.139, 0.68, 1.059, 0.401, 5.485, 2.185, 0.876), nativeTaskRepliesB: 371378, compactTaskRepliesB: 14105, t1SyncCompactB: null },
			medianPairedCliMinusMcpS: 0.231,
			pairedRange: '0.229 s in CLI\'s favour to 0.732 s in MCP\'s favour',
			note: 'Cra 0.1.67 ran in temporary BrowserSkill 0.6.0 Local mode via CRA_DATA_DIR/Extensions/browserskill on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing), recording the fastest paired CLI (11.11 s) and MCP (10.84 s) batteries.'
		}
	],
	supersededCohorts: [
		{
			browser: 'chrome',
			title: 'Earlier Chrome three-driver run',
			rows: [
				{ driver: 'playwright-cdp', passed: 35, total: 35, medianBatteryS: 14.77 },
				{ driver: 'playwright-mcp', passed: 35, total: 35, medianBatteryS: 20.43 },
				{ driver: 'agent-browser', passed: 34, total: 35, medianBatteryS: 16.06 }
			],
			note: "Replaced by the matched four-driver Chrome run. The agent-browser miss was a headline snapshot error at 512,002 bytes, right at the test runner's 512,000-byte output limit; later runs raised that limit to 8 MiB."
		}
	],
	capabilityPilot: {
		label: 'Unscored feature check, C01-C07, one run per browser and driver',
		drivers: ['playwright-cdp', 'playwright-mcp', 'chrome-devtools-mcp', 'agent-browser'],
		rows: [
			{ browser: 'chrome', cells: { 'playwright-cdp': { passed: 7, total: 7 }, 'playwright-mcp': { passed: 7, total: 7 }, 'chrome-devtools-mcp': { passed: 7, total: 7 }, 'agent-browser': { passed: 7, total: 7 } } },
			{ browser: 'chromium', cells: { 'playwright-cdp': { passed: 6, total: 7 }, 'playwright-mcp': { passed: 7, total: 7 }, 'chrome-devtools-mcp': { passed: 7, total: 7 }, 'agent-browser': { passed: 7, total: 7 } } },
			{ browser: 'brave', cells: { 'playwright-cdp': { passed: 7, total: 7 }, 'playwright-mcp': { passed: 7, total: 7 }, 'chrome-devtools-mcp': { passed: 7, total: 7 }, 'agent-browser': { passed: 7, total: 7 } } },
			{ browser: 'helium', cells: { 'playwright-cdp': { passed: 6, total: 7 }, 'playwright-mcp': { passed: 7, total: 7 }, 'chrome-devtools-mcp': { passed: 7, total: 7 }, 'agent-browser': { passed: 7, total: 7 } } },
			{ browser: 'opera', cells: { 'playwright-cdp': { passed: 6, total: 7 }, 'playwright-mcp': { passed: 7, total: 7 }, 'chrome-devtools-mcp': { passed: 7, total: 7 }, 'agent-browser': { passed: 7, total: 7 } } },
			{ browser: 'edge', cells: { 'playwright-cdp': { passed: 7, total: 7 }, 'playwright-mcp': { passed: 7, total: 7 }, 'chrome-devtools-mcp': { passed: 7, total: 7 }, 'agent-browser': { passed: 7, total: 7 } } }
		],
		notes: [
			'All three Playwright CDP misses happened on the first read of the C02 editor frame; all eight follow-up C02 checks passed once the editor was ready.',
			'Playwright CDP checked two open shadow DOM slots in C03; the MCP drivers checked the two exposed text values.'
		]
	},
	capabilityFindings: [
		{ task: 'C08 upload', driver: 'playwright-mcp', result: '6 of 6 browsers passed with the file stored on the driver PC.' },
		{ task: 'C08 upload', driver: 'chrome-devtools-mcp', result: '6 of 6 browsers passed with the file copied to the Mac first.' },
		{ task: 'C08 upload', driver: 'agent-browser', result: '0 of 6 confirmed; a file kept only on the driver PC arrived at the browser as zero bytes.' },
		{ task: 'C10 infinite scroll', driver: 'playwright-mcp', result: '6 of 6 browsers reached ten blocks using mouse-wheel scrolling.' },
		{ task: 'C10 infinite scroll', driver: 'agent-browser', result: '6 of 6 browsers reached ten blocks using mouse-wheel scrolling.' },
		{ task: 'C10 infinite scroll', driver: 'chrome-devtools-mcp', result: 'Not tried: its 31-tool catalogue has no mouse-wheel or scroll tool.' },
		{ task: 'C01-C08 and C10', driver: 'playwright-cdp', result: '51 passes in 54 checks across six browsers; the three misses were the first C02 read.' },
		{ task: 'C09 download', driver: 'playwright-cdp', result: 'All 6 browsers saved the 31-byte file on the Mac, yet all 6 saves to the driver PC came back unreadable.' },
		{ task: 'C11 permission', driver: 'playwright-cdp', result: 'All 6 browsers reported the default location permission prompt.' },
		{ task: 'C12 PDF', driver: 'playwright-cdp', result: 'All 6 browsers took a screenshot of the visible window; none returned readable PDF text.' },
		{ task: 'C13 ad-heavy page', driver: 'playwright-cdp', result: 'All 6 browsers matched the heading.' },
		{ task: 'C14 observation modes', driver: 'playwright-cdp', result: 'In all 6 browsers the full-page screenshot exceeded the 24-million-pixel limit, so only the visible window was captured.' }
	],
	caveats: [
		'Unverified, not-eligible and not-run cells have no score; the reason is shown instead.',
		'Playwright over CDP returns library objects rather than raw text, so its response sizes are unavailable. Other drivers return responses in different formats.',
		'BrowserSkill MCP responses were about 27 times smaller than CLI responses on Chrome, mostly because of the page sync step.',
		'Browser and driver memory figures are medians of the peak memory recorded across runs.',
		'Safari\'s Remote Automation status was unconfirmed during Stage 3 (later recorded off in the S0 to S3 v1 probe before passing 35/35 in Stage 3b once enabled), while Zen lacked geckodriver (later passing 31/35 over native WebDriver BiDi).'
	]
};

export const stage4: Stage4 = {
	id: 'stage-4',
	title: 'Driver and browser on the same Mac',
	status: 'partial',
	question: 'Once the driver runs on the same machine as the browser, which combination gives an agent the most capability, speed and reliability?',
	browsers: [
		{ id: 'playwright-chromium', name: 'Bundled Chromium' },
		{ id: 'playwright-firefox', name: 'Firefox (Playwright build)' },
		{ id: 'playwright-webkit', name: 'WebKit' },
		{ id: 'chrome', name: 'Chrome' },
		{ id: 'brave', name: 'Brave' },
		{ id: 'opera', name: 'Opera' },
		{ id: 'helium', name: 'Helium' },
		{ id: 'comet', name: 'Comet' },
		{ id: 'vivaldi', name: 'Vivaldi' },
		{ id: 'edge', name: 'Edge' }
	],
	drivers: [
		{ id: 'playwright', name: 'Playwright' },
		{ id: 'playwright-mcp', name: 'Playwright MCP' },
		{ id: 'devtools-mcp', name: 'Chrome DevTools MCP' },
		{ id: 'agent-browser', name: 'agent-browser' }
	],
	scored: [
		{ browser: 'playwright-chromium', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.39, p90TaskS: 7.5, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 841 },
		{ browser: 'opera', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.43, p90TaskS: 7.52, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 1896 },
		{ browser: 'comet', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.5, p90TaskS: 7.67, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 2263 },
		{ browser: 'brave', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.51, p90TaskS: 7.6, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 796 },
		{ browser: 'chrome', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.71, p90TaskS: 8.01, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 1130 },
		{ browser: 'helium', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.73, p90TaskS: 7.93, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 1107 },
		{ browser: 'playwright-webkit', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.89, p90TaskS: 7.98, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 621 },
		{ browser: 'playwright-webkit', driver: 'playwright-mcp', core: { passed: 20, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 3.95, p90TaskS: 15.96, medianOutputTokens: 7042, toolDefinitionTokens: 6072, medianCombinedRssMiB: 815 },
		{ browser: 'playwright-firefox', driver: 'playwright-mcp', core: { passed: 18, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 3.85, p90TaskS: 20.56, medianOutputTokens: 7054, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1621 },
		{ browser: 'brave', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 36, total: 42 }, medianTaskS: 3.08, p90TaskS: 13.83, medianOutputTokens: 2094, toolDefinitionTokens: null, medianCombinedRssMiB: 813 },
		{ browser: 'brave', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 3.71, p90TaskS: 20.37, medianOutputTokens: 7078, toolDefinitionTokens: 6072, medianCombinedRssMiB: 984 },
		{ browser: 'opera', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 3.75, p90TaskS: 22.44, medianOutputTokens: 7078, toolDefinitionTokens: 6072, medianCombinedRssMiB: 2622 },
		{ browser: 'helium', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 36, total: 42 }, medianTaskS: 3.85, p90TaskS: 12.51, medianOutputTokens: 2094, toolDefinitionTokens: null, medianCombinedRssMiB: 1100 },
		{ browser: 'chrome', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 3.93, p90TaskS: 21.74, medianOutputTokens: 7078, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1327 },
		{ browser: 'helium', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 4.47, p90TaskS: 21.11, medianOutputTokens: 7079, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1230 },
		{ browser: 'playwright-firefox', driver: 'playwright', core: { passed: 16, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 2.72, p90TaskS: 17.68, medianOutputTokens: 12, toolDefinitionTokens: null, medianCombinedRssMiB: 1403 },
		{ browser: 'chrome', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 32, total: 42 }, capability: { passed: 35, total: 42 }, medianTaskS: 3.15, p90TaskS: 14.91, medianOutputTokens: 2003, toolDefinitionTokens: null, medianCombinedRssMiB: 1184 },
		{ browser: 'opera', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.15, p90TaskS: 17.99, medianOutputTokens: 1994, toolDefinitionTokens: null, medianCombinedRssMiB: 1947 },
		{ browser: 'opera', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.03, p90TaskS: 14.4, medianOutputTokens: 9293, toolDefinitionTokens: 8102, medianCombinedRssMiB: 2094 },
		{ browser: 'brave', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.14, p90TaskS: 16.03, medianOutputTokens: 9293, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1004 },
		{ browser: 'helium', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.7, p90TaskS: 12.22, medianOutputTokens: 9294, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1263 },
		{ browser: 'chrome', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 28, total: 42 }, capability: { passed: 31, total: 42 }, medianTaskS: 3.15, p90TaskS: 18.81, medianOutputTokens: 9191, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1337 },
		{ browser: 'vivaldi', driver: 'devtools-mcp', core: { passed: 12, total: 24 }, strict: { passed: 23, total: 42 }, capability: { passed: 26, total: 42 }, medianTaskS: 6.01, p90TaskS: 27.28, medianOutputTokens: 9171, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1910 }
	],
	held: [
		{ browser: 'edge', driver: 'playwright', reason: 'Stage 4 supervisor held on post-run helper drain - Edge passed 35/35 locally in Stage 3b (11.64 s) and 105/105 across the other three drivers in Stage 3.' },
		{ browser: 'edge', driver: 'playwright-mcp', reason: 'Stage 4 supervisor held on post-run helper drain - Edge passed 35/35 locally in Stage 3b (11.64 s) and 105/105 across the other three drivers in Stage 3.' },
		{ browser: 'edge', driver: 'devtools-mcp', reason: 'Stage 4 supervisor held on post-run helper drain - Edge passed 35/35 locally in Stage 3b (11.64 s) and 105/105 across the other three drivers in Stage 3.' },
		{ browser: 'edge', driver: 'agent-browser', reason: 'Stage 4 supervisor held on post-run helper drain - Edge passed 35/35 locally in Stage 3b (11.64 s) and 105/105 across the other three drivers in Stage 3.' }
	],
	coldStart: [
		{ browser: 'playwright-chromium', build: '159.0.8154.6', readyMedianMs: 383, readyP90Ms: 1550, medianIdleRssMiB: 714.8 },
		{ browser: 'chrome', build: '158.0.8127.107', readyMedianMs: 419, readyP90Ms: 3034, medianIdleRssMiB: 1167.2 },
		{ browser: 'brave', build: '158.1.100.59', readyMedianMs: 435, readyP90Ms: 748, medianIdleRssMiB: 717.5 },
		{ browser: 'opera', build: '141.0', readyMedianMs: 455, readyP90Ms: 697, medianIdleRssMiB: 2310.9 },
		{ browser: 'helium', build: '0.22.5.1', readyMedianMs: 479, readyP90Ms: 727, medianIdleRssMiB: 906.7 },
		{ browser: 'comet', build: '157.0.8103.366', readyMedianMs: 485, readyP90Ms: 697, medianIdleRssMiB: 1532.9 },
		{ browser: 'edge', build: '158.0.4370.45', readyMedianMs: 508, readyP90Ms: 819, medianIdleRssMiB: 962.6 },
		{ browser: 'vivaldi', build: '8.3.4191.47', readyMedianMs: 570, readyP90Ms: 790, medianIdleRssMiB: 1517.0 },
		{ browser: 'playwright-firefox', build: '159.0', readyMedianMs: 897, readyP90Ms: 2308, medianIdleRssMiB: 1183.1 },
		{ browser: 'playwright-webkit', build: '27.2', readyMedianMs: 487, readyP90Ms: 610, medianIdleRssMiB: 459.1 }
	],
	diagnostics: [
		{ browser: 'brave', driver: 'agent-browser', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 1, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'strong', fingerprint: 'randomized' } },
		{ browser: 'brave', driver: 'devtools-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 1, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'strong', fingerprint: 'randomized' } },
		{ browser: 'brave', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 38, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'brave', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 1, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'chrome', driver: 'agent-browser', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'nearly-unique' } },
		{ browser: 'chrome', driver: 'devtools-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'nearly-unique' } },
		{ browser: 'chrome', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'chrome', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'unique' } },
		{ browser: 'comet', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'edge', driver: 'agent-browser', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'unique' } },
		{ browser: 'edge', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'helium', driver: 'agent-browser', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 2, total: 130 }, eff: { summary: 'strong', fingerprint: 'unique' } },
		{ browser: 'helium', driver: 'devtools-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 2, total: 130 }, eff: { summary: 'strong', fingerprint: 'randomized' } },
		{ browser: 'helium', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 2, total: 130 }, eff: 'not-found' },
		{ browser: 'helium', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 2, total: 130 }, eff: 'not-found' },
		{ browser: 'opera', driver: 'agent-browser', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'nearly-unique' } },
		{ browser: 'opera', driver: 'devtools-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'nearly-unique' } },
		{ browser: 'opera', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'opera', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'no', fingerprint: 'unique' } },
		{ browser: 'playwright-chromium', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 38, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 7, total: 130 }, eff: 'not-found' },
		{ browser: 'playwright-firefox', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 4, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 13, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 9, total: 130 }, eff: { summary: 'no', fingerprint: 'unique' } },
		{ browser: 'playwright-firefox', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 4, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 13, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 9, total: 130 }, eff: { summary: 'no', fingerprint: 'nearly-unique' } },
		{ browser: 'playwright-webkit', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 2, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 19, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: false, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'some', fingerprint: 'unique' } },
		{ browser: 'playwright-webkit', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 2, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 6, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: false, adBlock: { blocked: 7, total: 130 }, eff: { summary: 'some', fingerprint: 'unique' } },
		{ browser: 'vivaldi', driver: 'devtools-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: 'not-found', eff: { summary: 'strong', fingerprint: 'unique' } }
	],
	caveats: [
		'23 of 126 browser-and-driver combinations are scored; on-hold and unscored rows have no score.',
		'Each scored pair had one warm-up and three measured runs.',
		'Stage 4.3 bot and tracking checks are unscored and ran once per pair in a visible window.'
	]
};

export const candidates: readonly Candidate[] = [
	{ browser: 'vivaldi', version: '8.3.4191.47', reason: 'macOS extension pop-up rejected paste during BrowserSkill Remote pairing, and Vivaldi\'s extension-hosted window.html shell exposes unattached guest targets that stall Playwright connectOverCDP newPage() - tested locally via BrowserSkill trust-local, Vivaldi scored 28/35 core (18.28 s, 10 fallbacks) and 27/42 features (23/42 on Chrome DevTools MCP, 20/20 on S0 to S3 via lazy CDP).' },
	{ browser: 'safari', version: '27.2', reason: 'BrowserSkill has no Safari WebExtension build - once Allow remote automation was enabled in Safari Settings, safaridriver passed 35/35 in 12.85 s (Stage 3b), 30/42 across C01 to C14, and 15/20 on S0 to S3 (fresh safaridriver sessions redirected S1 to /login across 5/5 restarts).' },
	{ browser: 'atlas', version: null, reason: 'Retired by OpenAI on 2026-08-09 before benchmarking began.' },
	{ browser: 'aside', version: '2.0.2649.138', reason: 'Excluded from the original two-host BrowserSkill Remote screen after inheriting an active Aside Daemon session - re-tested on 2.0.2649.138, Aside passed 35/35 signed out on Playwright CDP (12.40 s), 35/35 on Aside MCP (13.43 s) and Aside REPL CLI (14.42 s), 21/21 on Aside exec (34.30 s), 40/40 core and 33/42 coverage in temporary BrowserSkill Local (35/35 CLI vs MCP), and 20/20 across S0 to S3.' },
	{ browser: 'cra', version: '0.1.67', reason: 'Added after the frozen 1 to 2 December two-host Remote screen - tested locally on 0.1.67 (Chromium 159.0.8154.74, isolated via CRA_DATA_DIR), Cra idled at 627 MiB in Stage 0 (105.9 MiB phys_footprint, 76.2 Speedometer 3.1), swept 35/35 on Playwright CDP (11.86 s), 35/35 on native Cra MCP (16.47 s) and Cra CLI (16.80 s) with allowsScripts=false, 40/40 core and 33/42 coverage in temporary BrowserSkill Local (35/35 CLI in 11.11 s vs MCP in 10.84 s), 21/21 across B1 to B7 (58% AdBlockTest), and 20/20 across S0 to S3 (104.2 ms S1 warm auth).' },
	{ browser: 'crest', version: '0.12.0', reason: 'Added in Wave 2 - open-source macOS Swift + Chromium 158.0.8127.108 + WebKit browser idled at 648 MiB in Stage 0 (181.9 MiB 60 s phys_footprint, 75.1 Speedometer 3.1, 0 Crest telemetry hosts), rejected BrowserSkill session start (chrome.windows.create: Browser windows not allowed), swept 35/35 on Playwright CDP (13.18 s median sum / 13.59 s series, 32/42 features, 1,118.2 MiB lowest CDP peak RSS), 21/21 across B1 to B7, and 20/20 across S0 to S3 (97.2 ms S1 warm auth), while Crest MCP (29 tools, 4,598 schema tokens, runs_scripts=false, form-value stripping) fails closed behind interactive per-Space consent (*).' },
	{ browser: 'dia', version: '1.60.1', reason: 'Previously held on 1.58.2 when unauthenticated tabs opened at 0x0 (scoring 9/42 in BrowserSkill Local without a window viewport) - upgraded to 1.60.1 (Chromium 158.0.8127.108, 0 missing CVEs, 70.4 Speedometer 3.1) with explicit 1280x820 viewport sizing and clean Browser.close profile flushes, Dia swept 35/35 on Playwright CDP (12.17 s median sum / 12.26 s series), 36/42 across C01 to C14, 21/21 across B1 to B7, and 20/20 across S0 to S3 (96.3 ms fastest S1 warm auth).' },
	{ browser: 'yab', version: '0.58.0', reason: 'Added in Wave 2 - Apache-2.0 open-source macOS browser (44/100 security, 63/100 privacy, 73.6 Speedometer 3.1) sweeping 35/35 on zero-schema Yab Exec CLI (18.35 s median sum / 18.37 s series, 347 stdout tokens, 21/42 features including 3/3 PDF text) and 79-tool Yab MCP (18.92 s) plus 20/20 across S0 to S3 without leaking personal tabs, but yetanotherbrowser.com/yab.dmg and Stable/Beta appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48, missing 737+ fixes and wild KEV CVE-2026-125350), even tested 0.58.0 (CEF 158.0.8127.89, UA .36) misses 229 to 230 fixes (21 to 22 Critical) with no CEF patch schedule (#341) and no Safe Browsing, and GUI launches send a non-opt-out POST /api/invites/stamp with your Mac account first name.' },
	{ browser: 'ace', version: '150.0.7928.0', reason: 'Added in Wave 2 - swept 35/35 in BrowserSkill Local (12.79 s) and 36/42 features, 35/35 on Playwright CDP (12.36 s), 21/21 across B1 to B7, and 20/20 across S0 to S3 (105.5 ms S1 warm auth), but ships on Chromium 150.0.7928.0 (eight major milestones behind Chrome 158 Stable, 2,274 missing security fixes including 103 Critical fixes and 3 active CISA KEV wild 0-days, 47.2 Speedometer 3.1).' },
	{ browser: 'zen', version: '1.25b', reason: 'Gecko engine has no BrowserSkill 0.6.0 build - isolated local runs over native W3C WebDriver BiDi passed 31/35 core (12.45 s median sum / 12.42 s series, 4 T2a demo-login redirect misses) and tied 36/42 across C01 to C14 (including 3/3 in-browser PDF text via pdf.js).' }
];

export const stages = [stage0, stage1, stage1b, security, stage2a, stage2b, stage3, stage3b, stage4, stage4b] as const;
