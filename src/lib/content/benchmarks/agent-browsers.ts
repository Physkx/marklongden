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

export type OrdinaryTaskId = 'T1' | 'T2a' | 'T2b' | 'T3' | 'T4';
export type CoreTaskId = OrdinaryTaskId | 'T5' | 'T2x';
export type CoverageTaskId =
	| 'C01'
	| 'C02'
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
		{ id: 'T1', name: 'Release year', description: 'Read the Release row of the Chromium Wikipedia infobox and find 2008.', scored: true },
		{ id: 'T2a', name: 'Demo login', description: 'Log in to the-internet demo site and confirm the logged-in banner appears.', scored: true },
		{ id: 'T2b', name: 'Dropdown', description: 'Choose Option 2 in the demo dropdown and confirm the selected value is 2.', scored: true },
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
		strict: 'BrowserSkill counts passes in the scheduled order. Same-Mac model runs require a first attempt without retries.',
		withRetry: 'Retry totals include later successes in the same run.'
	},
	metrics: [
		{ field: 'passed / total', unit: 'count', definition: 'Scored checks passed out of checks attempted. Warm-ups are left out.' },
		{ field: 'medianTaskSumS', unit: 's', definition: 'Median of the combined individual task times in a run.' },
		{ field: 'medianS / medianPassS', unit: 's', definition: 'Median time per task; feature tests and Stage 3 task cells count passing runs only.' },
		{ field: 'RSS (MB)', unit: 'MB', definition: 'Total memory across all processes for that browser, sampled about every 2 s. Shared memory can be counted more than once.' },
		{ field: 'CPU (%)', unit: '%', definition: 'CPU use across all processes for that browser. Can go above 100% on multi-core machines.' },
		{ field: 'tokens', unit: 'tokens', definition: 'BrowserSkill estimates output tokens from response bytes. Other drivers report tool output separately from tool definitions.' },
		{ field: 'launchToConnected', unit: 'ms', definition: 'Upper limit on start-up time, checked every 0.5 s after launching the browser.' },
		{ field: 'attach', unit: 'ms', definition: 'Time from when the driver connects until the browser is ready to use.' }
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
		{ browser: 'playwright-chromium', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.396, p90TaskS: 10.622, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 841.5 },
		{ browser: 'opera', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.431, p90TaskS: 10.813, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 1895.0 },
		{ browser: 'comet', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.501, p90TaskS: 10.679, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 2256.6 },
		{ browser: 'brave', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.515, p90TaskS: 10.714, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 795.4 },
		{ browser: 'chrome', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.726, p90TaskS: 11.098, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 1129.6 },
		{ browser: 'helium', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.754, p90TaskS: 10.988, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 1108.1 },
		{ browser: 'playwright-firefox', driver: 'playwright', core: { passed: 10, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 36, total: 39 }, medianTaskS: 2.763, p90TaskS: 18.777, medianOutputTokens: 13, toolDefinitionTokens: null, medianCombinedRssMiB: 1402.5 },
		{ browser: 'playwright-webkit', driver: 'playwright', core: { passed: 15, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 2.889, p90TaskS: 11.006, medianOutputTokens: 15, toolDefinitionTokens: null, medianCombinedRssMiB: 622.8 },
		{ browser: 'opera', driver: 'devtools-mcp', core: { passed: 12, total: 18 }, strict: { passed: 27, total: 39 }, capability: { passed: 30, total: 39 }, medianTaskS: 3.141, p90TaskS: 16.468, medianOutputTokens: 9395, toolDefinitionTokens: 8102, medianCombinedRssMiB: 2093.8 },
		{ browser: 'opera', driver: 'agent-browser', core: { passed: 15, total: 18 }, strict: { passed: 27, total: 39 }, capability: { passed: 30, total: 39 }, medianTaskS: 3.153, p90TaskS: 21.020, medianOutputTokens: 2195, toolDefinitionTokens: null, medianCombinedRssMiB: 1946.8 },
		{ browser: 'brave', driver: 'agent-browser', core: { passed: 15, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 33, total: 39 }, medianTaskS: 3.170, p90TaskS: 15.595, medianOutputTokens: 2362, toolDefinitionTokens: null, medianCombinedRssMiB: 812.7 },
		{ browser: 'brave', driver: 'devtools-mcp', core: { passed: 12, total: 18 }, strict: { passed: 27, total: 39 }, capability: { passed: 30, total: 39 }, medianTaskS: 3.179, p90TaskS: 18.844, medianOutputTokens: 9395, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1004.1 },
		{ browser: 'chrome', driver: 'devtools-mcp', core: { passed: 12, total: 18 }, strict: { passed: 25, total: 39 }, capability: { passed: 28, total: 39 }, medianTaskS: 3.215, p90TaskS: 18.873, medianOutputTokens: 9191, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1336.8 },
		{ browser: 'chrome', driver: 'agent-browser', core: { passed: 15, total: 18 }, strict: { passed: 29, total: 39 }, capability: { passed: 32, total: 39 }, medianTaskS: 3.245, p90TaskS: 18.127, medianOutputTokens: 2362, toolDefinitionTokens: null, medianCombinedRssMiB: 1183.7 },
		{ browser: 'helium', driver: 'devtools-mcp', core: { passed: 12, total: 18 }, strict: { passed: 27, total: 39 }, capability: { passed: 30, total: 39 }, medianTaskS: 3.720, p90TaskS: 15.149, medianOutputTokens: 9396, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1266.4 },
		{ browser: 'opera', driver: 'playwright-mcp', core: { passed: 15, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 36, total: 39 }, medianTaskS: 3.751, p90TaskS: 39.334, medianOutputTokens: 7219, toolDefinitionTokens: 6072, medianCombinedRssMiB: 2621.9 },
		{ browser: 'brave', driver: 'playwright-mcp', core: { passed: 15, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 36, total: 39 }, medianTaskS: 3.771, p90TaskS: 37.811, medianOutputTokens: 7138, toolDefinitionTokens: 6072, medianCombinedRssMiB: 983.7 },
		{ browser: 'playwright-firefox', driver: 'playwright-mcp', core: { passed: 12, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 3.860, p90TaskS: 20.561, medianOutputTokens: 7092, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1622.2 },
		{ browser: 'helium', driver: 'agent-browser', core: { passed: 15, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 33, total: 39 }, medianTaskS: 3.878, p90TaskS: 14.968, medianOutputTokens: 2362, toolDefinitionTokens: null, medianCombinedRssMiB: 1100.5 },
		{ browser: 'chrome', driver: 'playwright-mcp', core: { passed: 15, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 36, total: 39 }, medianTaskS: 3.951, p90TaskS: 38.726, medianOutputTokens: 7138, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1326.7 },
		{ browser: 'playwright-webkit', driver: 'playwright-mcp', core: { passed: 14, total: 18 }, strict: { passed: 33, total: 39 }, capability: { passed: 39, total: 39 }, medianTaskS: 3.984, p90TaskS: 20.428, medianOutputTokens: 7089, toolDefinitionTokens: 6072, medianCombinedRssMiB: 816.0 },
		{ browser: 'helium', driver: 'playwright-mcp', core: { passed: 15, total: 18 }, strict: { passed: 30, total: 39 }, capability: { passed: 36, total: 39 }, medianTaskS: 4.536, p90TaskS: 38.602, medianOutputTokens: 7230, toolDefinitionTokens: 6072, medianCombinedRssMiB: 1231.7 },
		{ browser: 'vivaldi', driver: 'devtools-mcp', core: { passed: 6, total: 18 }, strict: { passed: 20, total: 39 }, capability: { passed: 23, total: 39 }, medianTaskS: 6.048, p90TaskS: 29.238, medianOutputTokens: 9395, toolDefinitionTokens: 8102, medianCombinedRssMiB: 1910.0 }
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
	{ browser: 'vivaldi', version: '8.3.4191.47', reason: 'The extension window blocked remote pairing. Local tests used a trusted BrowserSkill profile.' },
	{ browser: 'safari', version: '27.2', reason: 'Safari used safaridriver. All five fresh sessions returned to the login page on restart.' },
	{ browser: 'aside', version: '2.0.2649.138', reason: 'An existing daemon session ruled Aside out of the initial remote screen. Local tests used a dedicated profile.' },
	{ browser: 'cra', version: '0.1.67', reason: 'Local tests used a separate Cra data directory and the Chromium engine.' },
	{ browser: 'crest', version: '0.12.0', reason: 'BrowserSkill could not open a session. Local runs used the native automation interfaces.' },
	{ browser: 'dia', version: '1.60.1', reason: 'Local runs used a fixed 1280 by 820 viewport and a clean profile shutdown.' },
	{ browser: 'yab', version: '0.58.0', reason: 'Yab Exec read the PDF in the browser but missed nested frames and native dialogs.' },
	{ browser: 'ace', version: '150.0.7928.0', reason: 'BrowserSkill ran locally. Ace used Chromium 150, eight major versions behind Chrome 158.' },
	{ browser: 'zen', version: '1.25b', reason: 'Zen used WebDriver BiDi. Four login attempts missed the confirmation page.' }
];
