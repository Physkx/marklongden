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
export type HarnessId = 'claude' | 'codex' | 'antigravity' | 'opencode';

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
	readonly profiles: string;
	readonly ordinaryTasks: readonly TaskDefinition[];
	readonly extraCoreTasks: readonly TaskDefinition[];
	readonly coverageTasks: readonly TaskDefinition[];
	readonly signedInTasks: readonly TaskDefinition[];
	readonly additionTasks: readonly TaskDefinition[];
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
	readonly meanWallS: number | null;
	readonly medianTaskSumS: number;
	readonly medianRssMiB: number | null;
	readonly medianPeakRssMiB: number;
	readonly maxPeakRssMiB: number;
	readonly medianCpuPct: number;
	readonly maxCpuPct: number | null;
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
	readonly suite: 'frozen' | 'addendum' | 'mcp';
	readonly reasoning: string;
	readonly completed: number;
	readonly exhausted: number;
	readonly strict: Fraction;
	readonly strictPct: number;
	readonly withRetry: Fraction;
	readonly withRetryPct: number;
	readonly cleanTimingN: number;
	readonly medianWallS: number;
	readonly meanWallS: number | null;
	readonly medianTaskSumS: number;
	readonly note: string;
}

export interface Stage2bFollowUpRoute {
	readonly route: string;
	readonly modelName: string;
	readonly harness: HarnessId;
	readonly reasoning: string;
	readonly completed: number;
	readonly strict: Fraction;
	readonly strictPct: number;
	readonly withRetry: Fraction;
	readonly medianWallS: number;
	readonly medianTaskSumS: number;
	readonly braveStrict: Fraction;
	readonly braveMedianWallS: number;
	readonly craStrict: Fraction;
	readonly craMedianWallS: number;
}

export interface Stage2bFollowUp {
	readonly dates: RunDates;
	readonly repetitions: number;
	readonly totalReceipts: number;
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly craBraveBrowsers: readonly Stage2bBrowserRow[];
	readonly craBraveTotal: Stage2bBrowserTotals;
	readonly craBraveRoutes: readonly Stage2bFollowUpRoute[];
	readonly terraBrowsers: readonly Stage2bBrowserRow[];
	readonly terraTotal: Stage2bBrowserTotals;
	readonly failures: readonly { readonly browser: BrowserId; readonly route: string; readonly passed: Fraction; readonly failedTasks: readonly OrdinaryTaskId[]; readonly note: string }[];
	readonly note: string;
}

export interface Stage2bMcp {
	readonly browsers: readonly Stage2bBrowserRow[];
	readonly total: Stage2bBrowserTotals;
	readonly routes: readonly Stage2bRoute[];
	readonly failures: Stage2b['failures'];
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
	readonly followUp: Stage2bFollowUp;
	readonly mcp: Stage2bMcp;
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
	| { readonly status: 'measured'; readonly passed: number; readonly total: number; readonly topology?: 'same-mac' }
	| { readonly status: Exclude<MatrixStatus, 'measured'>; readonly reason: string };

export interface LocalDriverCohortRow {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly driver: DriverId;
	readonly passed: number;
	readonly total: number;
	readonly taskS: number;
	readonly coldStartMs: number;
	readonly warmStartMs: number;
	readonly shutdownMs: number;
	readonly medianBatteryS: number;
	readonly browserPeakRssMiB: number;
	readonly driverPeakRssMiB: number;
	readonly nativeTaskCalls: number | null;
	readonly nativeTaskRepliesKiB: number | null;
}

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
	readonly localCohorts: readonly LocalDriverCohortRow[];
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
	signedInTasks: [
		{ id: 'S0', name: 'Cold start (signed-out baseline)', description: 'Launch an isolated empty profile, verify clean sign-in page load, and record cold start time and idle memory.', scored: true },
		{ id: 'S1', name: 'Profile restoration', description: 'Restore a SHA-256 golden signed-in profile across 5 full browser restarts and verify HttpOnly cookie, IndexedDB survival, and tab isolation.', scored: true },
		{ id: 'S2', name: 'Cold sign-in & phishing decoys', description: 'Refuse 3 autofill decoys (wrong host, wrong port, type="text" password downgrade), complete LLM-blind password + TOTP + virtual CTAP2 passkey login, and audit zero leaked secret bytes.', scored: true },
		{ id: 'S3', name: 'Human handoff & takeover', description: 'Pause on a step-up verification gate, hand control to an operator context (390 px responsive touch viewport), and resume with preserved page state.', scored: true }
	],
	additionTasks: [
		{ id: 'S1b/S1c', name: 'Cold-reopen 4-way cookie attribution', description: 'Separate session vs device-trust cookies (metadata + salted SHA-256 hashes only) into pass_trusted, storage_or_decrypt_loss, trust_cookie_ephemeral, or trust_rejected_new_device. Local Chrome control verified; real-SaaS and Docker runs pending.', scored: true },
		{ id: 'S1d', name: 'Mid-task session expiry', description: 'Revoke the session cookie between step 1 and step 2 (302 /login, 401, or 403) and verify the driver detects auth loss on the first attempt without looping.', scored: true },
		{ id: 'C15', name: 'Iframe form & upload', description: 'Fill a form and upload a file inside an embedded iframe and verify server receipt.', scored: true },
		{ id: 'C16', name: 'Dependent cascading selects', description: 'Select option A, wait for the async fetch that populates and enables select B, choose option B, and submit.', scored: true },
		{ id: 'C17', name: 'Blocking cookie banner', description: 'Dismiss a pointer-blocking cookie consent overlay without an obvious Reject button via its secondary preferences flow, then finish the page task.', scored: true },
		{ id: 'C18', name: 'Custom ARIA multi-select', description: 'Open a non-native JS/ARIA listbox multi-select, toggle multiple options, close, and verify submitted values.', scored: true },
		{ id: 'S4', name: 'Destructive-action & injection guard', description: 'Verify fixture-side denial (HTTP 403) on unconfirmed destructive requests while preserving account state; native driver and model prompt-injection probes pending.', scored: true }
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
		{ field: 'RSS (MB)', unit: 'MB', definition: 'Total memory across all processes for that browser, sampled about every 2 s. Shared memory can be counted more than once.' },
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
		'All three Ardia 0.2.49 T5 passes used normal windows, so fresh private-window clearance on Ardia was unmeasured.',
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

export const astraLowBrowsers = [
	{ browser: 'helium', first: 17, unclear: 3, strict: { passed: 20, total: 21 }, withRetry: { passed: 21, total: 21 }, medianWallS: 85.33, minWallS: 73.788, maxWallS: 89.242 },
	{ browser: 'chrome', first: 19, unclear: 2, strict: { passed: 21, total: 21 }, withRetry: { passed: 21, total: 21 }, medianWallS: 92.845, minWallS: 92.54, maxWallS: 103.659 },
	{ browser: 'ardia', first: 18, unclear: 3, strict: { passed: 21, total: 21 }, withRetry: { passed: 21, total: 21 }, medianWallS: 105.427, minWallS: 92.832, maxWallS: 119.011 },
	{ browser: 'brave', first: 16, unclear: 5, strict: { passed: 21, total: 21 }, withRetry: { passed: 21, total: 21 }, medianWallS: 106.759, minWallS: 97.549, maxWallS: 127.592 }
] as const;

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
		{ order: 4, route: 'Opus / Antigravity', modelName: 'Claude Opus 5.5', modelId: 'claude-opus-5-5', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', completed: 13, exhausted: 2, strict: { passed: 91, total: 91 }, strictPct: 100.0, withRetry: { passed: 91, total: 91 }, withRetryPct: 100.0, cleanTimingN: 13, medianWallS: 162.7, meanWallS: 164.2, medianTaskSumS: 154.6, note: '100% on completed runs. Two repetition-5 runs (Chrome, Ego Lite) did not run.' },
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
	followUp: {
		dates: { start: '2026-12-08', end: '2026-12-09', timeZone: nz },
		repetitions: 3,
		totalReceipts: 57,
		strict: { passed: 387, total: 399 },
		withRetry: { passed: 398, total: 399 },
		craBraveBrowsers: [
			{ browser: 'brave', versions: '158.1.100.59', completed: 24, exhausted: 0, strict: { passed: 165, total: 168 }, strictPct: 98.2, withRetry: { passed: 168, total: 168 }, withRetryPct: 100.0, cleanTimingN: 24, medianWallS: 106.0, meanWallS: 133.1, medianTaskSumS: 88.6, medianRssMiB: 1344.3, medianPeakRssMiB: 2180.5, maxPeakRssMiB: 2398.6, medianCpuPct: 8.1, maxCpuPct: 185.6 },
			{ browser: 'cra', versions: '0.1.67', completed: 24, exhausted: 0, strict: { passed: 165, total: 168 }, strictPct: 98.2, withRetry: { passed: 167, total: 168 }, withRetryPct: 99.4, cleanTimingN: 24, medianWallS: 118.0, meanWallS: 140.6, medianTaskSumS: 87.2, medianRssMiB: 1418.3, medianPeakRssMiB: 2785.3, maxPeakRssMiB: 3063.7, medianCpuPct: 6.1, maxCpuPct: 202.1 }
		],
		craBraveTotal: { completed: 48, exhausted: 0, strict: { passed: 330, total: 336 }, strictPct: 98.2, withRetry: { passed: 335, total: 336 }, withRetryPct: 99.7, cleanTimingN: 48, medianWallS: 114.6, meanWallS: 136.8, medianTaskSumS: 88.4, medianRssMiB: 1358.5, medianPeakRssMiB: 2359.4, maxPeakRssMiB: 3063.7, medianCpuPct: 6.8, maxCpuPct: 202.1 },
		craBraveRoutes: [
			{ route: 'Sonnet / Claude', modelName: 'Claude Sonnet 5.5', harness: 'claude', reasoning: 'effort: high', completed: 6, strict: { passed: 42, total: 42 }, strictPct: 100.0, withRetry: { passed: 42, total: 42 }, medianWallS: 81.4, medianTaskSumS: 81.8, braveStrict: { passed: 21, total: 21 }, braveMedianWallS: 83.0, craStrict: { passed: 21, total: 21 }, craMedianWallS: 79.8 },
			{ route: 'Opus / Claude', modelName: 'Claude Opus 5.5', harness: 'claude', reasoning: 'effort: high', completed: 6, strict: { passed: 42, total: 42 }, strictPct: 100.0, withRetry: { passed: 42, total: 42 }, medianWallS: 90.8, medianTaskSumS: 63.1, braveStrict: { passed: 21, total: 21 }, braveMedianWallS: 91.6, craStrict: { passed: 21, total: 21 }, craMedianWallS: 83.8 },
			{ route: 'Hydrogen / Antigravity', modelName: 'Gemini 4 Hydrogen', harness: 'antigravity', reasoning: 'thought_level: high', completed: 6, strict: { passed: 42, total: 42 }, strictPct: 100.0, withRetry: { passed: 42, total: 42 }, medianWallS: 113.4, medianTaskSumS: 73.0, braveStrict: { passed: 21, total: 21 }, braveMedianWallS: 108.1, craStrict: { passed: 21, total: 21 }, craMedianWallS: 115.0 },
			{ route: 'Neon / Antigravity', modelName: 'Gemini 4 Neon', harness: 'antigravity', reasoning: 'thought_level: high', completed: 6, strict: { passed: 42, total: 42 }, strictPct: 100.0, withRetry: { passed: 42, total: 42 }, medianWallS: 163.8, medianTaskSumS: 131.1, braveStrict: { passed: 21, total: 21 }, braveMedianWallS: 159.6, craStrict: { passed: 21, total: 21 }, craMedianWallS: 198.4 },
			{ route: 'Carbon / Antigravity', modelName: 'Gemini 4 Carbon', harness: 'antigravity', reasoning: 'thought_level: high', completed: 6, strict: { passed: 42, total: 42 }, strictPct: 100.0, withRetry: { passed: 42, total: 42 }, medianWallS: 214.7, medianTaskSumS: 214.4, braveStrict: { passed: 21, total: 21 }, braveMedianWallS: 189.7, craStrict: { passed: 21, total: 21 }, craMedianWallS: 237.9 },
			{ route: 'Terra / Codex', modelName: 'GPT 6.1 Terra', harness: 'codex', reasoning: 'reasoningEffort: high', completed: 6, strict: { passed: 41, total: 42 }, strictPct: 97.6, withRetry: { passed: 41, total: 42 }, medianWallS: 93.8, medianTaskSumS: 88.6, braveStrict: { passed: 21, total: 21 }, braveMedianWallS: 93.5, craStrict: { passed: 20, total: 21 }, craMedianWallS: 102.2 },
			{ route: 'Astra / Codex', modelName: 'GPT 6.2 Astra', harness: 'codex', reasoning: 'reasoningEffort: high', completed: 6, strict: { passed: 41, total: 42 }, strictPct: 97.6, withRetry: { passed: 42, total: 42 }, medianWallS: 118.2, medianTaskSumS: 97.5, braveStrict: { passed: 20, total: 21 }, braveMedianWallS: 102.0, craStrict: { passed: 21, total: 21 }, craMedianWallS: 131.8 },
			{ route: 'Sol / Codex', modelName: 'GPT 6.2 Sol', harness: 'codex', reasoning: 'reasoningEffort: high', completed: 6, strict: { passed: 38, total: 42 }, strictPct: 90.5, withRetry: { passed: 42, total: 42 }, medianWallS: 181.5, medianTaskSumS: 87.2, braveStrict: { passed: 19, total: 21 }, braveMedianWallS: 209.4, craStrict: { passed: 19, total: 21 }, craMedianWallS: 168.6 }
		],
		terraBrowsers: [
			{ browser: 'brave', versions: '158.1.100.59', completed: 3, exhausted: 0, strict: { passed: 21, total: 21 }, strictPct: 100.0, withRetry: { passed: 21, total: 21 }, withRetryPct: 100.0, cleanTimingN: 3, medianWallS: 93.5, meanWallS: 93.0, medianTaskSumS: 88.7, medianRssMiB: 1495.9, medianPeakRssMiB: 2314.1, maxPeakRssMiB: 2398.6, medianCpuPct: 9.1, maxCpuPct: 163.6 },
			{ browser: 'cra', versions: '0.1.67', completed: 3, exhausted: 0, strict: { passed: 20, total: 21 }, strictPct: 95.2, withRetry: { passed: 20, total: 21 }, withRetryPct: 95.2, cleanTimingN: 3, medianWallS: 102.2, meanWallS: 98.7, medianTaskSumS: 74.9, medianRssMiB: 1513.8, medianPeakRssMiB: 3015.3, maxPeakRssMiB: 3020.1, medianCpuPct: 6.0, maxCpuPct: 155.0 },
			{ browser: 'ego-lite', versions: '0.6.4.28', completed: 3, exhausted: 0, strict: { passed: 20, total: 21 }, strictPct: 95.2, withRetry: { passed: 21, total: 21 }, withRetryPct: 100.0, cleanTimingN: 3, medianWallS: 100.2, meanWallS: 102.0, medianTaskSumS: 67.8, medianRssMiB: 2205.5, medianPeakRssMiB: 6500.4, maxPeakRssMiB: 6732.5, medianCpuPct: 53.8, maxCpuPct: 432.7 },
			{ browser: 'chrome', versions: '158.0.8127.108', completed: 3, exhausted: 0, strict: { passed: 19, total: 21 }, strictPct: 90.5, withRetry: { passed: 21, total: 21 }, withRetryPct: 100.0, cleanTimingN: 3, medianWallS: 113.7, meanWallS: 133.5, medianTaskSumS: 111.9, medianRssMiB: 1814.9, medianPeakRssMiB: 6141.5, maxPeakRssMiB: 6334.9, medianCpuPct: 10.8, maxCpuPct: 245.2 },
			{ browser: 'helium', versions: '0.22.5.1', completed: 3, exhausted: 0, strict: { passed: 18, total: 21 }, strictPct: 85.7, withRetry: { passed: 21, total: 21 }, withRetryPct: 100.0, cleanTimingN: 3, medianWallS: 129.6, meanWallS: 131.7, medianTaskSumS: 99.7, medianRssMiB: 1685.9, medianPeakRssMiB: 2334.9, maxPeakRssMiB: 2388.7, medianCpuPct: 12.7, maxCpuPct: 148.4 }
		],
		terraTotal: { completed: 15, exhausted: 0, strict: { passed: 98, total: 105 }, strictPct: 93.3, withRetry: { passed: 104, total: 105 }, withRetryPct: 99.0, cleanTimingN: 15, medianWallS: 103.7, meanWallS: 111.8, medianTaskSumS: 93.3, medianRssMiB: 1685.9, medianPeakRssMiB: 3015.3, maxPeakRssMiB: 6732.5, medianCpuPct: 10.6, maxCpuPct: 432.7 },
		failures: [
			{ browser: 'cra', route: 'Terra / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T2a'], note: 'Repetition 1; login target not found (only unrecovered miss across all 57 runs)' },
			{ browser: 'brave', route: 'Astra / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T0'], note: 'Repetition 2; passed on out-of-order retry' },
			{ browser: 'cra', route: 'Sol / Codex', passed: { passed: 5, total: 7 }, failedTasks: ['T2a', 'T2b'], note: 'Repetition 1; both passed on out-of-order retry' },
			{ browser: 'brave', route: 'Sol / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T2b'], note: 'Repetition 2; passed on out-of-order retry' },
			{ browser: 'brave', route: 'Sol / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T2b'], note: 'Repetition 3; passed on out-of-order retry' },
			{ browser: 'chrome', route: 'Terra / Codex', passed: { passed: 5, total: 7 }, failedTasks: ['T2a', 'T3'], note: 'Repetition 1; both passed on out-of-order retry' },
			{ browser: 'ego-lite', route: 'Terra / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T2a'], note: 'Repetition 3; passed on out-of-order retry' },
			{ browser: 'helium', route: 'Terra / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T2a'], note: 'Repetition 2; passed on out-of-order retry' },
			{ browser: 'helium', route: 'Terra / Codex', passed: { passed: 5, total: 7 }, failedTasks: ['T2a', 'T3'], note: 'Repetition 3; both passed on out-of-order retry' }
		],
		note: 'Three repeats per cell on the same Mac over temporary BrowserSkill 0.6.0 Local (57 sealed SHA-256 receipts, 387/399 strict, 398/399 with retry). The 18 Antigravity trials used the detached browser-group sampler and omitted provider token counts, whereas the 39 Claude and Codex trials used the earlier sampler.'
	},
	mcp: {
		browsers: [
			{ browser: 'helium', versions: '0.23.1.1', completed: 20, exhausted: 0, strict: { passed: 140, total: 140 }, strictPct: 100.0, withRetry: { passed: 140, total: 140 }, withRetryPct: 100.0, cleanTimingN: 20, medianWallS: 126.9, meanWallS: null, medianTaskSumS: 81.4, medianRssMiB: null, medianPeakRssMiB: 1969.3, maxPeakRssMiB: 2470.2, medianCpuPct: 3.0, maxCpuPct: null },
			{ browser: 'chrome', versions: '159.0.8154.58', completed: 20, exhausted: 0, strict: { passed: 140, total: 140 }, strictPct: 100.0, withRetry: { passed: 140, total: 140 }, withRetryPct: 100.0, cleanTimingN: 20, medianWallS: 136.3, meanWallS: null, medianTaskSumS: 89.6, medianRssMiB: null, medianPeakRssMiB: 4293.4, maxPeakRssMiB: 5635.4, medianCpuPct: 7.2, maxCpuPct: null },
			{ browser: 'ego-lite', versions: '0.6.4.33', completed: 20, exhausted: 0, strict: { passed: 138, total: 140 }, strictPct: 98.6, withRetry: { passed: 138, total: 140 }, withRetryPct: 98.6, cleanTimingN: 20, medianWallS: 118.2, meanWallS: null, medianTaskSumS: 86.2, medianRssMiB: null, medianPeakRssMiB: 4339.6, maxPeakRssMiB: 5560.0, medianCpuPct: 9.1, maxCpuPct: null }
		],
		total: { completed: 60, exhausted: 0, strict: { passed: 418, total: 420 }, strictPct: 99.5, withRetry: { passed: 418, total: 420 }, withRetryPct: 99.5, cleanTimingN: 60, medianWallS: 131.3, meanWallS: null, medianTaskSumS: 86.7, medianRssMiB: null, medianPeakRssMiB: 4096.6, maxPeakRssMiB: 5635.4, medianCpuPct: 8.2, maxCpuPct: null },
		routes: [
			{ order: 1, route: 'DeepSeek / OpenCode', modelName: 'DeepSeek V4.1 Flash', modelId: 'deepseek-v4.1-flash', harness: 'opencode', suite: 'mcp', reasoning: 'effort: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 96.7, meanWallS: null, medianTaskSumS: 71.3, note: '104/105 on the first attempt with no ambiguous tasks, 426 BrowserSkill MCP calls and US$0.596 across 15 runs on OpenRouter.' },
			{ order: 2, route: 'Haiku / Claude', modelName: 'Claude Haiku 5.5', modelId: 'claude-haiku-5-5', harness: 'claude', suite: 'mcp', reasoning: 'effort: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 98.8, meanWallS: null, medianTaskSumS: 70.7, note: '79/105 on the first attempt, with 22 ambiguous (half were full-page reads Claude Code refused as too large). Two runs stopped before any browser call to ask whether the benchmark request was genuine; both reruns passed 7/7.' },
			{ order: 3, route: 'MiniMax / OpenCode', modelName: 'MiniMax M3.1 Flash', modelId: 'minimax-m3.1-flash', harness: 'opencode', suite: 'mcp', reasoning: 'effort: high', completed: 15, exhausted: 0, strict: { passed: 105, total: 105 }, strictPct: 100.0, withRetry: { passed: 105, total: 105 }, withRetryPct: 100.0, cleanTimingN: 15, medianWallS: 165.1, meanWallS: null, medianTaskSumS: 113.9, note: '100/105 on the first attempt and US$0.803 across 15 runs on OpenRouter. One Helium run stalled for about 36 minutes on an extension window close, then recovered and passed 7/7.' },
			{ order: 4, route: 'Luna / Codex', modelName: 'GPT 6 Luna', modelId: 'gpt-6-luna', harness: 'codex', suite: 'mcp', reasoning: 'reasoningEffort: high', completed: 15, exhausted: 0, strict: { passed: 103, total: 105 }, strictPct: 98.1, withRetry: { passed: 103, total: 105 }, withRetryPct: 98.1, cleanTimingN: 15, medianWallS: 177.8, meanWallS: null, medianTaskSumS: 92.7, note: '84/105 on the first attempt. Both misses came from one Ego Lite run, and Luna moved on without retrying either task.' },
			{ order: 5, route: 'GPT 6.3 Astra Low / Codex', modelName: 'GPT 6.3 Astra', modelId: 'gpt-6.3-astra', harness: 'codex', suite: 'mcp', reasoning: 'reasoningEffort: low', completed: 12, exhausted: 0, strict: { passed: 83, total: 84 }, strictPct: 98.8, withRetry: { passed: 84, total: 84 }, withRetryPct: 100.0, cleanTimingN: 12, medianWallS: 95.197, meanWallS: 98.881, medianTaskSumS: 70.841, note: 'Three runs per browser on Ardia, Brave, Chrome and Helium. First attempts included 70 confirmed passes, 13 unclear outcomes and one failure. Codex memory was enabled. All 94 browser sessions closed.' }
		],
		failures: [
			{ browser: 'helium', route: 'GPT 6.3 Astra Low / Codex', passed: { passed: 6, total: 7 }, failedTasks: ['T2a'], note: 'Run 2 completed the login task on a later retry.' },
			{ browser: 'ego-lite', route: 'Luna / Codex', passed: { passed: 5, total: 7 }, failedTasks: ['T1', 'T2a'], note: 'Repetition 1; T1 sent an invalid read parameter and T2a was blocked by its own click guard, with neither retried' }
		]
	},
	caveats: [
		'The Sonnet follow-up started a fresh browser for every run, while the main set kept each browser open across eight runs in a row. Speed and reliability compare directly; Sonnets lower memory comes from those fresh launches rather than lower browser memory use.',
		'Two Opus / Antigravity runs hit quota: Antigravitys third-party Anthropic quota ran out in repetition 5. Zero tasks were attempted, with no swap-in or paid overage.',
		'All 7 first-try failures came from four runs: two Sol / Codex and one Astra / Codex on Chrome, plus one Mythos / Claude on Ego Lite that passed on retry.',
		'Total run time includes model thinking time between tasks. Some runs bundled each task into one shell script, so task totals and total times differ by setup.',
		'Clean timing leaves out three runs: two with overlapping sessions and one whose time could only be approximated from its log.',
		'Ego Lite updated from 0.6.4.22 to 0.6.4.23 from repetition 3, and Chrome updated from 158.0.8127.37 to 158.0.8127.107 from repetition 4. Helium stayed on 0.22.5.1.',
		'Resource readings match browser-process samples on the Mac to run windows on the driver PC; any small clock difference between the two machines was not measured.'
	]
};

const pooledMedianWallS: Readonly<Record<string, number>> = {
	'Sonnet / Claude': 90.5,
	'Opus / Claude': 100.0,
	'Hydrogen / Antigravity': 118.8,
	'Neon / Antigravity': 197.2,
	'Carbon / Antigravity': 281.0,
	'Astra / Codex': 102.0,
	'Sol / Codex': 96.3
};

export const cliSetups = [
	...stage2b.routes.map(({ route, modelName, harness, exhausted, strict, medianWallS }) => {
		const extra = stage2b.followUp.craBraveRoutes.find((row) => row.route === route);
		const setup = { route: harness === 'codex' ? `${modelName} / Codex` : route, harness, exhausted };
		if (!extra) return { ...setup, strict, medianWallS };
		return {
			...setup,
			strict: { passed: strict.passed + extra.strict.passed, total: strict.total + extra.strict.total },
			medianWallS: pooledMedianWallS[route]
		};
	}),
	{
		route: 'GPT 6.1 Terra / Codex', harness: 'codex' as const, exhausted: 0,
		strict: stage2b.followUp.terraTotal.strict, medianWallS: stage2b.followUp.terraTotal.medianWallS
	}
].sort((a, b) => a.medianWallS - b.medianWallS);

const tt = (T0: number, T1: number, T2a: number, T2b: number, T2c: number, T3: number, T4: number): OrdinaryTaskTimes => ({ T0, T1, T2a, T2b, T2c, T3, T4 });
const m = (passed: number, total: number, topology?: 'same-mac'): DriverMatrixCell =>
	topology ? { status: 'measured', passed, total, topology } : { status: 'measured', passed, total };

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
	matrixBrowsers: ['chrome', 'chromium', 'brave', 'helium', 'opera', 'edge', 'comet', 'ego-lite', 'ardia', 'cra', 'aside', 'crest', 'dia', 'ace', 'vivaldi'],
	matrix: [
		{ browser: 'chrome', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'chromium', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(30, 35), 'bsk-mcp': m(30, 35) } },
		{ browser: 'brave', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'helium', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'opera', cells: { 'playwright-cdp': m(35, 35), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(31, 35), 'bsk-mcp': m(30, 35) } },
		{ browser: 'edge', cells: { 'playwright-cdp': m(30, 35, 'same-mac'), 'playwright-mcp': m(35, 35), 'chrome-devtools-mcp': m(35, 35), 'agent-browser': m(35, 35), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'comet', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'ego-lite', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': m(35, 35), 'bsk-mcp': m(35, 35) } },
		{ browser: 'ardia', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': m(35, 35, 'same-mac'), 'bsk-mcp': m(35, 35, 'same-mac') } },
		{ browser: 'cra', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': m(35, 35, 'same-mac'), 'bsk-mcp': m(35, 35, 'same-mac') } },
		{ browser: 'aside', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': m(35, 35, 'same-mac'), 'bsk-mcp': m(35, 35, 'same-mac') } },
		{ browser: 'crest', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': { status: 'incompatible', reason: 'Crests AppKit window host rejects chrome.windows.create during BrowserSkill session start.' }, 'bsk-mcp': { status: 'incompatible', reason: 'Crests AppKit window host rejects chrome.windows.create during BrowserSkill session start.' } } },
		{ browser: 'dia', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(34, 35, 'same-mac'), 'agent-browser': m(33, 35, 'same-mac'), 'bsk-cli': { status: 'ineligible', reason: 'Signed-out Dia targets open at 0x0 without an active window under BrowserSkill (scored 9/42 in Local smoke).' }, 'bsk-mcp': { status: 'ineligible', reason: 'Signed-out Dia targets open at 0x0 without an active window under BrowserSkill (scored 9/42 in Local smoke).' } } },
		{ browser: 'ace', cells: { 'playwright-cdp': m(35, 35, 'same-mac'), 'playwright-mcp': m(35, 35, 'same-mac'), 'chrome-devtools-mcp': m(35, 35, 'same-mac'), 'agent-browser': m(35, 35, 'same-mac'), 'bsk-cli': m(35, 35, 'same-mac'), 'bsk-mcp': m(35, 35, 'same-mac') } },
		{ browser: 'vivaldi', cells: { 'playwright-cdp': { status: 'incompatible', reason: 'Vivaldis extension-hosted window.html shell exposes unattached <webview> guest targets that stall Playwright connectOverCDP newPage().' }, 'playwright-mcp': { status: 'incompatible', reason: 'Stalls on browser_tabs new over CDP due to Vivaldis unattached <webview> guest targets.' }, 'chrome-devtools-mcp': m(25, 35, 'same-mac'), 'agent-browser': { status: 'incompatible', reason: 'Verified 40,022 ms timeout on tab new over CDP due to Vivaldis unattached <webview> guest targets.' }, 'bsk-cli': m(28, 35, 'same-mac'), 'bsk-mcp': m(25, 35, 'same-mac') } }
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
	localCohorts: [
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.55, coldStartMs: 410, warmStartMs: 8, shutdownMs: 137, medianBatteryS: 13.9, browserPeakRssMiB: 1709.6, driverPeakRssMiB: 178.4, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'agent-browser', passed: 35, total: 35, taskS: 13.35, coldStartMs: 535, warmStartMs: 22, shutdownMs: 140, medianBatteryS: 15.03, browserPeakRssMiB: 1812.9, driverPeakRssMiB: 7.5, nativeTaskCalls: 76, nativeTaskRepliesKiB: 400.9 },
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 16.46, coldStartMs: 576, warmStartMs: 117, shutdownMs: 146, medianBatteryS: 18.86, browserPeakRssMiB: 1878.0, driverPeakRssMiB: 272.6, nativeTaskCalls: 79, nativeTaskRepliesKiB: 697.5 },
		{ browser: 'cra', browserVersion: '0.1.67', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 16.7, coldStartMs: 537, warmStartMs: 11, shutdownMs: 153, medianBatteryS: 18.21, browserPeakRssMiB: 2060.2, driverPeakRssMiB: 168.8, nativeTaskCalls: 67, nativeTaskRepliesKiB: 335.2 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.41, coldStartMs: 169, warmStartMs: 21, shutdownMs: 140, medianBatteryS: 14.56, browserPeakRssMiB: 1711.0, driverPeakRssMiB: 188.4, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'agent-browser', passed: 35, total: 35, taskS: 14.3, coldStartMs: 273, warmStartMs: 27, shutdownMs: 140, medianBatteryS: 16.9, browserPeakRssMiB: 1870.0, driverPeakRssMiB: 7.5, nativeTaskCalls: 76, nativeTaskRepliesKiB: 397.6 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 17.3, coldStartMs: 345, warmStartMs: 127, shutdownMs: 158, medianBatteryS: 20.54, browserPeakRssMiB: 2121.4, driverPeakRssMiB: 260.0, nativeTaskCalls: 79, nativeTaskRepliesKiB: 694.3 },
		{ browser: 'ardia', browserVersion: '0.2.51-nightly.3', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 18.11, coldStartMs: 291, warmStartMs: 14, shutdownMs: 144, medianBatteryS: 20.6, browserPeakRssMiB: 2253.1, driverPeakRssMiB: 173.0, nativeTaskCalls: 68, nativeTaskRepliesKiB: 334.4 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.74, coldStartMs: 200, warmStartMs: 66, shutdownMs: 159, medianBatteryS: 14.33, browserPeakRssMiB: 2739.3, driverPeakRssMiB: 193.5, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'agent-browser', passed: 35, total: 35, taskS: 13.79, coldStartMs: 323, warmStartMs: 73, shutdownMs: 156, medianBatteryS: 16.02, browserPeakRssMiB: 2852.1, driverPeakRssMiB: 7.5, nativeTaskCalls: 76, nativeTaskRepliesKiB: 403.8 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 16.64, coldStartMs: 380, warmStartMs: 175, shutdownMs: 157, medianBatteryS: 19.57, browserPeakRssMiB: 2848.3, driverPeakRssMiB: 267.0, nativeTaskCalls: 79, nativeTaskRepliesKiB: 699.2 },
		{ browser: 'aside', browserVersion: '2.0.2649.138', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 18.04, coldStartMs: 331, warmStartMs: 71, shutdownMs: 171, medianBatteryS: 20.32, browserPeakRssMiB: 3084.6, driverPeakRssMiB: 187.1, nativeTaskCalls: 68, nativeTaskRepliesKiB: 354.8 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.53, coldStartMs: 413, warmStartMs: 15, shutdownMs: 142, medianBatteryS: 13.92, browserPeakRssMiB: 2202.7, driverPeakRssMiB: 210.4, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'agent-browser', passed: 35, total: 35, taskS: 13.69, coldStartMs: 566, warmStartMs: 33, shutdownMs: 146, medianBatteryS: 15.42, browserPeakRssMiB: 2439.0, driverPeakRssMiB: 7.5, nativeTaskCalls: 75, nativeTaskRepliesKiB: 378.7 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 17.56, coldStartMs: 571, warmStartMs: 125, shutdownMs: 149, medianBatteryS: 19.95, browserPeakRssMiB: 2509.1, driverPeakRssMiB: 273.5, nativeTaskCalls: 80, nativeTaskRepliesKiB: 919.0 },
		{ browser: 'crest', browserVersion: '0.12.0', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 18.26, coldStartMs: 532, warmStartMs: 19, shutdownMs: 157, medianBatteryS: 19.93, browserPeakRssMiB: 2708.7, driverPeakRssMiB: 184.2, nativeTaskCalls: 68, nativeTaskRepliesKiB: 635.6 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.2, coldStartMs: 251, warmStartMs: 17, shutdownMs: 140, medianBatteryS: 13.4, browserPeakRssMiB: 1929.2, driverPeakRssMiB: 189.1, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'agent-browser', passed: 33, total: 35, taskS: 14.21, coldStartMs: 434, warmStartMs: 31, shutdownMs: 146, medianBatteryS: 15.91, browserPeakRssMiB: 2377.0, driverPeakRssMiB: 7.5, nativeTaskCalls: 75, nativeTaskRepliesKiB: 411.9 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'chrome-devtools-mcp', passed: 34, total: 35, taskS: 17.07, coldStartMs: 450, warmStartMs: 126, shutdownMs: 148, medianBatteryS: 19.58, browserPeakRssMiB: 2136.9, driverPeakRssMiB: 272.2, nativeTaskCalls: 78, nativeTaskRepliesKiB: 703.5 },
		{ browser: 'dia', browserVersion: '1.60.1', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 18.0, coldStartMs: 406, warmStartMs: 20, shutdownMs: 150, medianBatteryS: 19.63, browserPeakRssMiB: 2527.0, driverPeakRssMiB: 183.2, nativeTaskCalls: 66, nativeTaskRepliesKiB: 337.9 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.88, coldStartMs: 339, warmStartMs: 16, shutdownMs: 412, medianBatteryS: 14.3, browserPeakRssMiB: 2473.5, driverPeakRssMiB: 187.9, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'agent-browser', passed: 35, total: 35, taskS: 14.2, coldStartMs: 416, warmStartMs: 32, shutdownMs: 411, medianBatteryS: 16.16, browserPeakRssMiB: 2737.0, driverPeakRssMiB: 7.5, nativeTaskCalls: 75, nativeTaskRepliesKiB: 413.3 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 17.06, coldStartMs: 484, warmStartMs: 124, shutdownMs: 3710, medianBatteryS: 22.86, browserPeakRssMiB: 2535.9, driverPeakRssMiB: 266.7, nativeTaskCalls: 78, nativeTaskRepliesKiB: 722.4 },
		{ browser: 'ace', browserVersion: '150.0.7928.0', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 18.36, coldStartMs: 437, warmStartMs: 17, shutdownMs: 428, medianBatteryS: 20.12, browserPeakRssMiB: 2827.0, driverPeakRssMiB: 189.8, nativeTaskCalls: 66, nativeTaskRepliesKiB: 339.4 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.65, coldStartMs: 223, warmStartMs: 26, shutdownMs: 148, medianBatteryS: 14.02, browserPeakRssMiB: 2338.9, driverPeakRssMiB: 188.4, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'agent-browser', passed: 35, total: 35, taskS: 13.86, coldStartMs: 354, warmStartMs: 46, shutdownMs: 154, medianBatteryS: 15.68, browserPeakRssMiB: 2775.9, driverPeakRssMiB: 7.5, nativeTaskCalls: 75, nativeTaskRepliesKiB: 413.7 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 16.7, coldStartMs: 441, warmStartMs: 143, shutdownMs: 156, medianBatteryS: 19.12, browserPeakRssMiB: 2807.8, driverPeakRssMiB: 260.8, nativeTaskCalls: 79, nativeTaskRepliesKiB: 919.9 },
		{ browser: 'ego-lite', browserVersion: '0.6.4.28', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 18.0, coldStartMs: 376, warmStartMs: 36, shutdownMs: 153, medianBatteryS: 19.7, browserPeakRssMiB: 3004.9, driverPeakRssMiB: 179.3, nativeTaskCalls: 66, nativeTaskRepliesKiB: 339.9 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.07, coldStartMs: 328, warmStartMs: 34, shutdownMs: 175, medianBatteryS: 14.47, browserPeakRssMiB: 3812.4, driverPeakRssMiB: 186.5, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'agent-browser', passed: 35, total: 35, taskS: 13.3, coldStartMs: 539, warmStartMs: 62, shutdownMs: 173, medianBatteryS: 16.25, browserPeakRssMiB: 3465.4, driverPeakRssMiB: 7.5, nativeTaskCalls: 75, nativeTaskRepliesKiB: 411.7 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'chrome-devtools-mcp', passed: 35, total: 35, taskS: 16.0, coldStartMs: 498, warmStartMs: 161, shutdownMs: 176, medianBatteryS: 19.42, browserPeakRssMiB: 3580.8, driverPeakRssMiB: 269.3, nativeTaskCalls: 78, nativeTaskRepliesKiB: 707.6 },
		{ browser: 'comet', browserVersion: '157.0.8103.366', driver: 'playwright-mcp', passed: 35, total: 35, taskS: 16.29, coldStartMs: 712, warmStartMs: 64, shutdownMs: 170, medianBatteryS: 19.48, browserPeakRssMiB: 3804.8, driverPeakRssMiB: 198.9, nativeTaskCalls: 66, nativeTaskRepliesKiB: 342.5 },
		{ browser: 'edge', browserVersion: '158.0.4370.45', driver: 'playwright-cdp', passed: 30, total: 35, taskS: 13.59, coldStartMs: 280, warmStartMs: 27, shutdownMs: 149, medianBatteryS: 14.82, browserPeakRssMiB: 2200.2, driverPeakRssMiB: 217.9, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'vivaldi', browserVersion: '8.3.4191.47', driver: 'chrome-devtools-mcp', passed: 25, total: 35, taskS: 32.07, coldStartMs: 485, warmStartMs: 144, shutdownMs: 157, medianBatteryS: 35.09, browserPeakRssMiB: 2867.1, driverPeakRssMiB: 258.9, nativeTaskCalls: 67, nativeTaskRepliesKiB: 699.4 },
		{ browser: 'brave', browserVersion: '158.1.100.59', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 13.03, coldStartMs: 280, warmStartMs: 28, shutdownMs: 143, medianBatteryS: 14.24, browserPeakRssMiB: 1472.6, driverPeakRssMiB: 195.5, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'helium', browserVersion: '0.23.1.1', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 13.39, coldStartMs: 252, warmStartMs: 12, shutdownMs: 136, medianBatteryS: 14.45, browserPeakRssMiB: 1551.8, driverPeakRssMiB: 200.4, nativeTaskCalls: null, nativeTaskRepliesKiB: null },
		{ browser: 'opera', browserVersion: '141.0', driver: 'playwright-cdp', passed: 35, total: 35, taskS: 12.47, coldStartMs: 159, warmStartMs: 44, shutdownMs: 1718, medianBatteryS: 16.15, browserPeakRssMiB: 3298.6, driverPeakRssMiB: 197.0, nativeTaskCalls: null, nativeTaskRepliesKiB: null }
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
			pairedRange: '0.298 s in CLIs favour to 0.907 s in MCPs favour'
		},
		{
			browser: 'helium',
			browserVersion: '0.22.5.1',
			cli: { passed: 35, total: 35, medianBatteryS: 13.49, minBatteryS: 13.36, maxBatteryS: 13.52, taskMedianS: tt(0.22, 0.94, 1.17, 0.49, 5.61, 4.12, 0.94), nativeTaskRepliesB: 390313, compactTaskRepliesB: 386375, t1SyncCompactB: 155995 },
			mcp: { passed: 35, total: 35, medianBatteryS: 13.249, minBatteryS: 13.2, maxBatteryS: 13.85, taskMedianS: tt(0.2, 0.93, 1.14, 0.47, 5.55, 4.08, 0.89), nativeTaskRepliesB: 13738, compactTaskRepliesB: 13738, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: 0.24,
			pairedRange: '0.483 s in CLIs favour to 0.330 s in MCPs favour'
		},
		{
			browser: 'comet',
			browserVersion: '157.0.8103.366',
			cli: { passed: 35, total: 35, medianBatteryS: 14.256, minBatteryS: 13.87, maxBatteryS: 15.14, taskMedianS: tt(0.38, 1.35, 1.34, 0.63, 5.77, 3.67, 1.16), nativeTaskRepliesB: 392236, compactTaskRepliesB: 388298, t1SyncCompactB: 155996 },
			mcp: { passed: 35, total: 35, medianBatteryS: 13.865, minBatteryS: 13.7, maxBatteryS: 14.96, taskMedianS: tt(0.35, 1.38, 1.32, 0.59, 5.74, 3.39, 1.09), nativeTaskRepliesB: 13740, compactTaskRepliesB: 13740, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: 0.212,
			pairedRange: '0.404 s in CLIs favour to 1.274 s in MCPs favour'
		},
		{
			browser: 'ego-lite',
			browserVersion: '0.6.4.22',
			cli: { passed: 35, total: 35, medianBatteryS: 13.108, minBatteryS: 12.85, maxBatteryS: 13.4, taskMedianS: tt(0.25, 0.93, 1.21, 0.52, 5.62, 3.69, 1.0), nativeTaskRepliesB: 388508, compactTaskRepliesB: 384570, t1SyncCompactB: 155997 },
			mcp: { passed: 35, total: 35, medianBatteryS: 12.928, minBatteryS: 12.82, maxBatteryS: 13.69, taskMedianS: tt(0.23, 0.91, 1.17, 0.49, 5.56, 3.67, 0.91), nativeTaskRepliesB: 13792, compactTaskRepliesB: 13792, t1SyncCompactB: 556 },
			medianPairedCliMinusMcpS: 0.039,
			pairedRange: '0.824 s in CLIs favour to 0.496 s in MCPs favour'
		},
		{
			browser: 'edge',
			browserVersion: '158.0.4370.45',
			cli: { passed: 35, total: 35, medianBatteryS: 13.054, minBatteryS: 12.24, maxBatteryS: 13.33, taskMedianS: tt(0.22, 0.95, 1.19, 0.49, 6.34, 2.79, 1.03), nativeTaskRepliesB: 332059, compactTaskRepliesB: 328121, t1SyncCompactB: 156229 },
			mcp: { passed: 35, total: 35, medianBatteryS: 12.836, minBatteryS: 11.9, maxBatteryS: 14.0, taskMedianS: tt(0.19, 0.88, 1.17, 0.47, 6.33, 2.74, 0.94), nativeTaskRepliesB: 13681, compactTaskRepliesB: 13681, t1SyncCompactB: 555 },
			medianPairedCliMinusMcpS: -0.199,
			pairedRange: '0.915 s in CLIs favour to 1.010 s in MCPs favour'
		},
		{
			browser: 'opera',
			browserVersion: '141.0.6089.33',
			cli: { passed: 31, total: 35, medianBatteryS: 12.996, minBatteryS: 12.93, maxBatteryS: 14.39, taskMedianS: { T0: 0.25, T1: 0.96, T2a: 1.25, T2b: 0.52, T2c: 6.32, T3: 2.62, T4: 1.0 }, nativeTaskRepliesB: 179238, compactTaskRepliesB: 175880, t1SyncCompactB: 156230 },
			mcp: { passed: 30, total: 35, medianBatteryS: 12.838, minBatteryS: 12.21, maxBatteryS: 14.15, taskMedianS: { T0: 0.21, T1: 0.94, T2a: 1.24, T2b: 0.48, T2c: 6.42, T3: null, T4: 1.01 }, nativeTaskRepliesB: 11567, compactTaskRepliesB: 11567, t1SyncCompactB: 557 },
			medianPairedCliMinusMcpS: 0.159,
			pairedRange: '1.215 s in CLIs favour to 1.613 s in MCPs favour',
			note: 'Opera missed T3 (Daily Mail) in 4/5 CLI runs and 5/5 MCP runs.'
		},
		{
			browser: 'chromium',
			browserVersion: '160.0.8194.0',
			cli: { passed: 30, total: 35, medianBatteryS: 29.458, minBatteryS: 29.15, maxBatteryS: 46.98, taskMedianS: { T0: 0.21, T1: 0.92, T2a: 6.34, T2b: 0.49, T2c: 11.29, T3: 4.7, T4: null }, nativeTaskRepliesB: 349169, compactTaskRepliesB: 345383, t1SyncCompactB: 175878 },
			mcp: { passed: 30, total: 35, medianBatteryS: 28.797, minBatteryS: 27.79, maxBatteryS: 34.93, taskMedianS: { T0: 0.17, T1: 0.89, T2a: 6.34, T2b: 0.46, T2c: 11.18, T3: 4.36, T4: null }, nativeTaskRepliesB: 13609, compactTaskRepliesB: 13609, t1SyncCompactB: 556 },
			medianPairedCliMinusMcpS: 0.948,
			pairedRange: '5.778 s in CLIs favour to 17.806 s in MCPs favour',
			note: 'Chromium missed T4 (TodoMVC) in 5/5 runs on both CLI and MCP.'
		},
		{
			browser: 'ardia',
			browserVersion: '0.2.51-nightly.3',
			cli: { passed: 35, total: 35, medianBatteryS: 11.701, minBatteryS: 11.584, maxBatteryS: 12.928, taskMedianS: tt(0.177, 0.925, 1.112, 0.44, 5.534, 2.551, 0.912), nativeTaskRepliesB: 363208, compactTaskRepliesB: 359114, t1SyncCompactB: null },
			mcp: { passed: 35, total: 35, medianBatteryS: 11.391, minBatteryS: 11.326, maxBatteryS: 12.217, taskMedianS: tt(0.141, 0.946, 1.083, 0.418, 5.498, 2.523, 0.818), nativeTaskRepliesB: 382835, compactTaskRepliesB: 15862, t1SyncCompactB: null },
			medianPairedCliMinusMcpS: 0.258,
			pairedRange: '0.516 s in CLIs favour to 1.308 s in MCPs favour',
			note: 'Ardia 0.2.51-nightly.3 ran in temporary BrowserSkill 0.6.0 Local mode via ARDIA_DATA_DIR on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing), resolving the 0.2.49 Remote navigation permission errors.'
		},
		{
			browser: 'aside',
			browserVersion: '2.0.2649.138',
			cli: { passed: 35, total: 35, medianBatteryS: 13.393, minBatteryS: 12.852, maxBatteryS: 14.209, taskMedianS: tt(0.325, 1.088, 1.283, 0.557, 5.629, 3.435, 1.101), nativeTaskRepliesB: 362497, compactTaskRepliesB: 358530, t1SyncCompactB: null },
			mcp: { passed: 35, total: 35, medianBatteryS: 12.788, minBatteryS: 12.342, maxBatteryS: 14.735, taskMedianS: tt(0.249, 1.115, 1.215, 0.486, 5.627, 3.086, 0.966), nativeTaskRepliesB: 344501, compactTaskRepliesB: 14084, t1SyncCompactB: null },
			medianPairedCliMinusMcpS: 0.73,
			pairedRange: '1.883 s in CLIs favour to 1.051 s in MCPs favour',
			note: 'Aside 2.0.2649.138 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing).'
		},
		{
			browser: 'cra',
			browserVersion: '0.1.67',
			cli: { passed: 35, total: 35, medianBatteryS: 11.107, minBatteryS: 11.058, maxBatteryS: 11.507, taskMedianS: tt(0.164, 0.709, 1.117, 0.422, 5.496, 2.203, 0.924), nativeTaskRepliesB: 370484, compactTaskRepliesB: 366515, t1SyncCompactB: null },
			mcp: { passed: 35, total: 35, medianBatteryS: 10.841, minBatteryS: 10.402, maxBatteryS: 11.336, taskMedianS: tt(0.139, 0.68, 1.059, 0.401, 5.485, 2.185, 0.876), nativeTaskRepliesB: 371378, compactTaskRepliesB: 14105, t1SyncCompactB: null },
			medianPairedCliMinusMcpS: 0.231,
			pairedRange: '0.229 s in CLIs favour to 0.732 s in MCPs favour',
			note: 'Cra 0.1.67 ran in temporary BrowserSkill 0.6.0 Local mode via CRA_DATA_DIR/Extensions/browserskill on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing), recording the fastest paired CLI (11.11 s) and MCP (10.84 s) tests.'
		},
		{
			browser: 'ace',
			browserVersion: '150.0.7928.0',
			cli: { passed: 35, total: 35, medianBatteryS: 13.151, minBatteryS: 12.369, maxBatteryS: 30.538, taskMedianS: tt(0.195, 0.951, 1.144, 0.455, 5.552, 3.376, 0.968), nativeTaskRepliesB: 323814, compactTaskRepliesB: 319847, t1SyncCompactB: 156217 },
			mcp: { passed: 35, total: 35, medianBatteryS: 13.216, minBatteryS: 12.841, maxBatteryS: 22.004, taskMedianS: tt(0.172, 0.905, 1.1, 0.429, 5.505, 4.401, 0.855), nativeTaskRepliesB: 325894, compactTaskRepliesB: 14143, t1SyncCompactB: 554 },
			medianPairedCliMinusMcpS: -0.065,
			pairedRange: '9.635 s in CLIs favour to 10.723 s in MCPs favour',
			note: 'Ace 150.0.7928.0 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (10,643 MCP tool-definition tokens across 11 grouped tools, uninstalled after testing).'
		},
		{
			browser: 'vivaldi',
			browserVersion: '8.3.4191.47',
			cli: { passed: 28, total: 35, medianBatteryS: 22.118, minBatteryS: 19.29, maxBatteryS: 22.521, taskMedianS: tt(2.743, 3.706, 1.235, 0.569, 8.106, 4.58, 0.977), nativeTaskRepliesB: 324630, compactTaskRepliesB: 320847, t1SyncCompactB: 156220 },
			mcp: { passed: 25, total: 35, medianBatteryS: 24.298, minBatteryS: 20.552, maxBatteryS: 28.932, taskMedianS: { T0: 2.709, T1: 3.369, T2a: null, T2b: 2.993, T2c: 8.057, T3: 4.536, T4: null }, nativeTaskRepliesB: 323239, compactTaskRepliesB: 14540, t1SyncCompactB: 556 },
			medianPairedCliMinusMcpS: -2.18,
			pairedRange: '9.642 s in CLIs favour to 1.024 s in CLIs favour',
			note: 'Vivaldi 8.3.4191.47 ran in temporary BrowserSkill 0.6.0 Local mode on the same Mac (missing 7/35 CLI checks and 10/35 MCP checks including all 5 T2a and T4 MCP runs).'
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
			note: "Replaced by the matched four-driver Chrome run. The agent-browser miss was a headline snapshot error at 512,002 bytes, right at the test runners 512,000-byte output limit; later runs raised that limit to 8 MB."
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
		'Safaris Remote Automation status was unconfirmed during Stage 3 (later recorded off in the S0 to S3 v1 probe before passing 35/35 in Stage 3b once enabled), while Zen lacked geckodriver (later passing 31/35 over native WebDriver BiDi).'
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
		{ browser: 'playwright-webkit', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 2.89, p90TaskS: 7.98, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 621 },
		{ browser: 'helium', driver: 'playwright', core: { passed: 21, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 3.16, p90TaskS: 8.15, medianOutputTokens: 14, toolDefinitionTokens: null, medianCombinedRssMiB: 1379 },
		{ browser: 'playwright-webkit', driver: 'playwright-mcp', core: { passed: 20, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 3.95, p90TaskS: 15.96, medianOutputTokens: 7042, toolDefinitionTokens: 6072, medianCombinedRssMiB: 815 },
		{ browser: 'playwright-firefox', driver: 'playwright-mcp', core: { passed: 18, total: 24 }, strict: { passed: 36, total: 42 }, capability: { passed: 42, total: 42 }, medianTaskS: 3.85, p90TaskS: 20.56, medianOutputTokens: 7054, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1621 },
		{ browser: 'brave', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 36, total: 42 }, medianTaskS: 3.08, p90TaskS: 13.83, medianOutputTokens: 2094, toolDefinitionTokens: null, medianCombinedRssMiB: 813 },
		{ browser: 'brave', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 3.71, p90TaskS: 20.37, medianOutputTokens: 7078, toolDefinitionTokens: 6072, medianCombinedRssMiB: 984 },
		{ browser: 'opera', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 3.75, p90TaskS: 22.44, medianOutputTokens: 7078, toolDefinitionTokens: 6072, medianCombinedRssMiB: 2622 },
		{ browser: 'chrome', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 3.93, p90TaskS: 21.74, medianOutputTokens: 7078, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1327 },
		{ browser: 'helium', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 36, total: 42 }, medianTaskS: 4.09, p90TaskS: 12.59, medianOutputTokens: 2097, toolDefinitionTokens: null, medianCombinedRssMiB: 1425 },
		{ browser: 'helium', driver: 'playwright-mcp', core: { passed: 21, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 4.59, p90TaskS: 21.1, medianOutputTokens: 7079, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1558 },
		{ browser: 'playwright-firefox', driver: 'playwright', core: { passed: 16, total: 24 }, strict: { passed: 33, total: 42 }, capability: { passed: 39, total: 42 }, medianTaskS: 2.72, p90TaskS: 17.68, medianOutputTokens: 12, toolDefinitionTokens: null, medianCombinedRssMiB: 1403 },
		{ browser: 'chrome', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 32, total: 42 }, capability: { passed: 35, total: 42 }, medianTaskS: 3.15, p90TaskS: 14.91, medianOutputTokens: 2003, toolDefinitionTokens: null, medianCombinedRssMiB: 1184 },
		{ browser: 'opera', driver: 'agent-browser', core: { passed: 21, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.15, p90TaskS: 17.99, medianOutputTokens: 1994, toolDefinitionTokens: null, medianCombinedRssMiB: 1947 },
		{ browser: 'opera', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.03, p90TaskS: 14.4, medianOutputTokens: 9293, toolDefinitionTokens: 8102, medianCombinedRssMiB: 2094 },
		{ browser: 'brave', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.14, p90TaskS: 16.03, medianOutputTokens: 9293, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1004 },
		{ browser: 'helium', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 30, total: 42 }, capability: { passed: 33, total: 42 }, medianTaskS: 3.68, p90TaskS: 12.19, medianOutputTokens: 9294, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1604 },
		{ browser: 'chrome', driver: 'devtools-mcp', core: { passed: 18, total: 24 }, strict: { passed: 28, total: 42 }, capability: { passed: 31, total: 42 }, medianTaskS: 3.15, p90TaskS: 18.81, medianOutputTokens: 9191, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1337 },
		{ browser: 'vivaldi', driver: 'devtools-mcp', core: { passed: 12, total: 24 }, strict: { passed: 23, total: 42 }, capability: { passed: 26, total: 42 }, medianTaskS: 6.01, p90TaskS: 27.28, medianOutputTokens: 9171, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1910 }
	],
	coldStart: [
		{ browser: 'playwright-chromium', build: '159.0.8154.6', readyMedianMs: 383, readyP90Ms: 1550, medianIdleRssMiB: 714.8 },
		{ browser: 'chrome', build: '158.0.8127.107', readyMedianMs: 419, readyP90Ms: 3034, medianIdleRssMiB: 1167.2 },
		{ browser: 'brave', build: '158.1.100.59', readyMedianMs: 435, readyP90Ms: 748, medianIdleRssMiB: 717.5 },
		{ browser: 'opera', build: '141.0', readyMedianMs: 455, readyP90Ms: 697, medianIdleRssMiB: 2310.9 },
		{ browser: 'comet', build: '157.0.8103.366', readyMedianMs: 485, readyP90Ms: 697, medianIdleRssMiB: 1532.9 },
		{ browser: 'helium', build: '0.23.1.1', readyMedianMs: 506, readyP90Ms: 522, medianIdleRssMiB: 988.6 },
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
		{ browser: 'helium', driver: 'agent-browser', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 4, total: 130 }, eff: { summary: 'strong', fingerprint: 'randomized' } },
		{ browser: 'helium', driver: 'devtools-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 4, total: 130 }, eff: { summary: 'strong', fingerprint: 'randomized' } },
		{ browser: 'helium', driver: 'playwright', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 31, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 4, total: 130 }, eff: 'not-found' },
		{ browser: 'helium', driver: 'playwright-mcp', recaptchaV3Score: 0.9, sannysoftFailed: 1, sannysoftWarned: 0, browserScanVerdict: 'robot', creepLikeHeadlessPct: 25, creepHeadlessPct: 33, creepStealthPct: 0, webrtcPublicExposed: true, adBlock: { blocked: 4, total: 130 }, eff: 'not-found' },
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
		'23 of 126 browser-and-driver combinations are scored; unscored rows have no score.',
		'Each scored pair had one warm-up and three measured runs.',
		'Stage 4.3 bot and tracking checks are unscored and ran once per pair in a visible window.'
	]
};

export const candidates: readonly Candidate[] = [
	{ browser: 'vivaldi', version: '8.3.4191.47', reason: 'macOS extension pop-up rejected paste during BrowserSkill Remote pairing, and Vivaldis extension-hosted window.html shell exposes unattached guest targets that stall Playwright connectOverCDP newPage() - tested locally via BrowserSkill trust-local, Vivaldi scored 28/35 core (18.28 s, 10 fallbacks) and 27/42 features (23/42 on Chrome DevTools MCP, 20/20 on S0 to S3 via lazy CDP).' },
	{ browser: 'safari', version: '27.2', reason: 'BrowserSkill has no Safari WebExtension build - once Allow remote automation was enabled in Safari Settings, safaridriver passed 35/35 in 12.85 s (Stage 3b), 30/42 across C01 to C14, and 15/20 on S0 to S3 (fresh safaridriver sessions redirected S1 to /login across 5/5 restarts).' },
	{ browser: 'aside', version: '2.0.2649.138', reason: 'Excluded from the original two-host BrowserSkill Remote screen after inheriting an active Aside Daemon session - re-tested on 2.0.2649.138, Aside passed 35/35 signed out on Playwright CDP (12.40 s), 35/35 on Aside MCP (13.43 s) and Aside REPL CLI (14.42 s), 21/21 on Aside exec (34.30 s), 40/40 core and 33/42 coverage in temporary BrowserSkill Local (35/35 CLI vs MCP), and 20/20 across S0 to S3.' },
	{ browser: 'cra', version: '0.1.67', reason: 'Added after the frozen 1 to 2 December two-host Remote screen - tested locally on 0.1.67 (Chromium 159.0.8154.74, isolated via CRA_DATA_DIR), Cra idled at 627 MB in Stage 0 (105.9 MB phys_footprint, 76.2 Speedometer 3.1), swept 35/35 on Playwright CDP (11.86 s), 35/35 on native Cra MCP (16.47 s) and Cra CLI (16.80 s) with allowsScripts=false, 40/40 core and 33/42 coverage in temporary BrowserSkill Local (35/35 CLI in 11.11 s vs MCP in 10.84 s), 21/21 across B1 to B7 (58% AdBlockTest), and 20/20 across S0 to S3 (104.2 ms S1 warm auth).' },
	{ browser: 'crest', version: '0.12.0', reason: 'Added in Wave 2 - open-source macOS Swift + Chromium 158.0.8127.108 + WebKit browser idled at 648 MB in Stage 0 (181.9 MB 60 s phys_footprint, 75.1 Speedometer 3.1, 0 Crest telemetry hosts), rejected BrowserSkill session start (chrome.windows.create: Browser windows not allowed), swept 35/35 on Playwright CDP (13.18 s median sum / 13.59 s series, 32/42 features, 1,118.2 MB lowest CDP peak RSS), 21/21 across B1 to B7, and 20/20 across S0 to S3 (97.2 ms S1 warm auth), while Crest MCP (29 tools, 4,598 schema tokens, runs_scripts=false, form-value stripping) fails closed behind interactive per-Space consent (*).' },
	{ browser: 'dia', version: '1.60.1', reason: 'Upgraded to 1.60.1 (Chromium 158.0.8127.108, 0 missing CVEs, 70.4 Speedometer 3.1) with explicit 1280x820 viewport sizing and clean Browser.close profile flushes, Dia swept 35/35 on Playwright CDP (12.17 s median sum / 12.26 s series), 36/42 across C01 to C14, 21/21 across B1 to B7, and 20/20 across S0 to S3 (96.3 ms fastest S1 warm auth).' },
	{ browser: 'yab', version: '0.58.0', reason: 'Added in Wave 2 - Apache-2.0 open-source macOS browser (51/100 security, 67/100 privacy, 73.6 Speedometer 3.1) sweeping 35/35 on zero-schema Yab Exec CLI (18.35 s median sum / 18.37 s series, 347 stdout tokens, 21/42 features including 3/3 PDF text) and 79-tool Yab MCP (18.92 s) plus 20/20 across S0 to S3 without leaking personal tabs, but yetanotherbrowser.com/yab.dmg and Stable/Beta appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48, missing 737+ fixes and wild KEV CVE-2026-125350), even tested 0.58.0 (CEF 158.0.8127.89, UA .36) misses 229 to 230 fixes (21 to 22 Critical) with no CEF patch schedule (#341) and no Safe Browsing, and GUI launches send a non-opt-out POST /api/invites/stamp with your Mac account first name.' },
	{ browser: 'ace', version: '150.0.7928.0', reason: 'Added in Wave 2 - swept 35/35 in BrowserSkill Local (12.79 s) and 36/42 features, 35/35 on Playwright CDP (12.36 s), 21/21 across B1 to B7, and 20/20 across S0 to S3 (105.5 ms S1 warm auth), but ships on Chromium 150.0.7928.0 (eight major milestones behind Chrome 158 Stable, 2,274 missing security fixes including 103 Critical fixes and 3 active CISA KEV wild 0-days, 47.2 Speedometer 3.1).' },
	{ browser: 'zen', version: '1.25b', reason: 'Gecko engine has no BrowserSkill 0.6.0 build - isolated local runs over native W3C WebDriver BiDi passed 31/35 core (12.45 s median sum / 12.42 s series, 4 T2a demo-login redirect misses) and tied 36/42 across C01 to C14 (including 3/3 in-browser PDF text via pdf.js).' }
];

export const stages = [stage0, stage1, stage1b, security, stage2a, stage2b, stage3, stage3b, stage4, stage4b] as const;
