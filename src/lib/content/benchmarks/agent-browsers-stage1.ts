import type { BrowserId, CoreTaskId, CoverageTaskId, Fraction, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;

export interface Stage1Overview {
	readonly browser: BrowserId;
	readonly route: string;
	readonly identity: string;
	readonly scored: Fraction;
	readonly sumOfTaskMediansS: number;
	readonly t5Cleared: Fraction | null;
	readonly t5NotIncognito: number | null;
	readonly t3PageKB: number | null;
	readonly t2xProbe: Fraction | null;
	readonly rttMs: number | null;
}

export interface Stage1TaskCell {
	readonly passed: number;
	readonly total: number;
	readonly medianS: number;
}

export interface Stage1Failure {
	readonly browser: BrowserId;
	readonly task: CoreTaskId;
	readonly run: number;
	readonly phase: string | null;
	readonly code: string | null;
	readonly reason: string;
	readonly wallS: number;
}

export interface Stage1 extends StageBase {
	readonly run: {
		readonly dates: RunDates;
		readonly bskVersion: string;
		readonly harness: string;
		readonly browsers: number;
		readonly warmupsPerTask: number;
		readonly measuredPerTask: number;
		readonly scoredTrials: number;
		readonly scoredPassed: number;
		readonly unscoredT2xTrials: number;
		readonly tokenMethod: string;
		readonly t5LimitS: number;
	};
	readonly overview: readonly Stage1Overview[];
	readonly tasks: readonly { readonly browser: BrowserId; readonly cells: Readonly<Record<CoreTaskId, Stage1TaskCell | null>> }[];
	readonly medianTokens: readonly { readonly browser: BrowserId; readonly tokens: Readonly<Record<CoreTaskId, number | null>> }[];
	readonly failures: readonly Stage1Failure[];
}

export type CoverageNonPass = 'fail' | 'unsupported' | 'needs-human';

export interface CoverageCell {
	readonly passed: number;
	readonly total: number;
	readonly medianPassS: number | null;
	readonly nonPass?: CoverageNonPass;
}

export interface Stage1b extends StageBase {
	readonly run: {
		readonly dates: RunDates;
		readonly bskVersion: string;
		readonly mode: string;
		readonly harness: string;
		readonly seed: number;
		readonly browserOrder: readonly BrowserId[];
		readonly warmupsPerTask: number;
		readonly measuredPerTask: number;
		readonly taskLimitS: number;
		readonly totalTrials: number;
		readonly measuredTrials: number;
		readonly measuredCoverageTrials: number;
		readonly coveragePassed: number;
	};
	readonly summary: readonly {
		readonly browser: BrowserId;
		readonly passed: number;
		readonly total: number;
		readonly unsupported: number;
		readonly approvalRequired: number;
		readonly otherFailure: number;
	}[];
	readonly matrix: readonly { readonly browser: BrowserId; readonly cells: Readonly<Record<CoverageTaskId, CoverageCell>> }[];
	readonly observationModes: readonly {
		readonly browser: BrowserId;
		readonly snapshotKB: number | null;
		readonly snapshotMs: number | null;
		readonly observeKB: number | null;
		readonly observeMs: number | null;
		readonly getHtmlKB: number | null;
		readonly getHtmlMs: number | null;
		readonly readInfoboxKB: number | null;
		readonly readInfoboxMs: number | null;
		readonly fullScreenshotMB: number | null;
		readonly fullScreenshotS: number | null;
	}[];
	readonly adHeavyPage: readonly {
		readonly browser: BrowserId;
		readonly snapshotKB: number | null;
		readonly observeKB: number | null;
		readonly getHtmlKB: number | null;
		readonly readH1KB: number | null;
		readonly networkResponses: number | null;
	}[];
	readonly findings: readonly string[];
}

const t = (passed: number, medianS: number, total = 5): Stage1TaskCell => ({ passed, total, medianS });
const f = (passed: number, total = 5): Fraction => ({ passed, total });

export const stage1: Stage1 = {
	id: 'stage-1',
	title: 'Core tasks, scripted',
	status: 'complete',
	question: 'Without a model involved, how fast and reliably do all 18 local browsers finish the five core tasks?',
	run: {
		dates: { start: '2026-12-01', end: '2026-12-08', timeZone: nz },
		bskVersion: '0.6.0',
		harness: 'stage1-1.5.2 + native-fallbacks-v1',
		browsers: 18,
		warmupsPerTask: 1,
		measuredPerTask: 5,
		scoredTrials: 450,
		scoredPassed: 438,
		unscoredT2xTrials: 70,
		tokenMethod: 'Raw UTF-8 driver output characters divided by four (estimate)',
		t5LimitS: 90
	},
	overview: [
		{ browser: 'cra', route: 'BrowserSkill Local', identity: 'Chromium', scored: f(25, 25), sumOfTaskMediansS: 5.107, t5Cleared: f(5, 5), t5NotIncognito: 5, t3PageKB: 185, t2xProbe: null, rttMs: 0 },
		{ browser: 'ardia', route: 'BrowserSkill Local', identity: 'Google Chrome', scored: f(25, 25), sumOfTaskMediansS: 5.982, t5Cleared: f(5, 5), t5NotIncognito: 5, t3PageKB: 176, t2xProbe: null, rttMs: 0 },
		{ browser: 'dia', route: 'Playwright CDP*', identity: 'Chrome/158.0.8127.108', scored: f(25, 25), sumOfTaskMediansS: 6.419, t5Cleared: null, t5NotIncognito: null, t3PageKB: 1958, t2xProbe: f(5, 5), rttMs: null },
		{ browser: 'safari', route: 'safaridriver*', identity: 'Safari 27.2 (WebKit)', scored: f(25, 25), sumOfTaskMediansS: 6.989, t5Cleared: null, t5NotIncognito: null, t3PageKB: null, t2xProbe: null, rttMs: null },
		{ browser: 'helium', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(25, 25), sumOfTaskMediansS: 6.612, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 170, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'zen', route: 'WebDriver BiDi*', identity: 'Zen 1.25b (Gecko 161)', scored: f(21, 25), sumOfTaskMediansS: 6.869, t5Cleared: null, t5NotIncognito: null, t3PageKB: 2181, t2xProbe: f(5, 5), rttMs: null },
		{ browser: 'brave', route: 'BrowserSkill Remote', identity: 'Brave', scored: f(25, 25), sumOfTaskMediansS: 6.703, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 173, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'ace', route: 'BrowserSkill Local', identity: 'Ace', scored: f(25, 25), sumOfTaskMediansS: 7.068, t5Cleared: null, t5NotIncognito: null, t3PageKB: 168, t2xProbe: f(5, 5), rttMs: 0 },
		{ browser: 'chrome', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(25, 25), sumOfTaskMediansS: 7.068, t5Cleared: f(4, 5), t5NotIncognito: 0, t3PageKB: 160, t2xProbe: f(3, 5), rttMs: 1 },
		{ browser: 'comet', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(25, 25), sumOfTaskMediansS: 6.994, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 173, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'ego-lite', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(25, 25), sumOfTaskMediansS: 7.148, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 163, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'crest', route: 'Playwright CDP*', identity: 'Chrome/158.0.8127.108', scored: f(25, 25), sumOfTaskMediansS: 6.931, t5Cleared: null, t5NotIncognito: null, t3PageKB: 1956, t2xProbe: f(5, 5), rttMs: null },
		{ browser: 'aside', route: 'BrowserSkill Local', identity: 'Chromium', scored: f(25, 25), sumOfTaskMediansS: 7.422, t5Cleared: f(5, 5), t5NotIncognito: 5, t3PageKB: 157, t2xProbe: null, rttMs: 0 },
		{ browser: 'opera', route: 'BrowserSkill Remote', identity: 'Opera', scored: f(24, 25), sumOfTaskMediansS: 7.292, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 167, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'edge', route: 'BrowserSkill Remote', identity: 'Microsoft Edge', scored: f(25, 25), sumOfTaskMediansS: 8.82, t5Cleared: f(4, 5), t5NotIncognito: 0, t3PageKB: 160, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'chromium', route: 'BrowserSkill Remote', identity: 'Chromium', scored: f(25, 25), sumOfTaskMediansS: 9.865, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 162, t2xProbe: f(5, 5), rttMs: 1 },
		{ browser: 'vivaldi', route: 'BrowserSkill Local', identity: 'Google Chrome', scored: f(18, 25), sumOfTaskMediansS: 9.91, t5Cleared: null, t5NotIncognito: null, t3PageKB: 167, t2xProbe: f(2, 5), rttMs: 0 },
		{ browser: 'yab', route: 'Yab Exec CLI*', identity: 'CEF 158.0.8127.36', scored: f(25, 25), sumOfTaskMediansS: 11.88, t5Cleared: null, t5NotIncognito: null, t3PageKB: 20, t2xProbe: f(5, 5), rttMs: null }
	],
	tasks: [
		{ browser: 'ace', cells: { T1: t(5, 1), T2a: t(5, 1.15), T2b: t(5, 0.447), T3: t(5, 3.54), T4: t(5, 0.931), T5: null, T2x: t(5, 6.57) } },
		{ browser: 'ardia', cells: { T1: t(5, 0.938), T2a: t(5, 1.13), T2b: t(5, 0.428), T3: t(5, 2.59), T4: t(5, 0.896), T5: t(5, 0.396), T2x: null } },
		{ browser: 'aside', cells: { T1: t(5, 0.949), T2a: t(5, 1.25), T2b: t(5, 0.533), T3: t(5, 3.62), T4: t(5, 1.07), T5: t(5, 0.536), T2x: null } },
		{ browser: 'brave', cells: { T1: t(5, 1.05), T2a: t(5, 1.25), T2b: t(5, 0.513), T3: t(5, 2.81), T4: t(5, 1.08), T5: t(5, 2.26), T2x: t(5, 6.73) } },
		{ browser: 'chrome', cells: { T1: t(5, 0.835), T2a: t(5, 1.17), T2b: t(5, 0.479), T3: t(5, 3.59), T4: t(5, 0.994), T5: t(4, 4.54), T2x: t(3, 6.66) } },
		{ browser: 'chromium', cells: { T1: t(5, 1.03), T2a: t(5, 1.27), T2b: t(5, 0.495), T3: t(5, 6.01), T4: t(5, 1.06), T5: t(5, 2.26), T2x: t(5, 6.75) } },
		{ browser: 'comet', cells: { T1: t(5, 1.21), T2a: t(5, 1.2), T2b: t(5, 0.504), T3: t(5, 3.04), T4: t(5, 1.04), T5: t(5, 2.28), T2x: t(5, 6.72) } },
		{ browser: 'cra', cells: { T1: t(5, 0.765), T2a: t(5, 1.12), T2b: t(5, 0.432), T3: t(5, 1.84), T4: t(5, 0.95), T5: t(5, 0.389), T2x: null } },
		{ browser: 'crest', cells: { T1: t(5, 0.966), T2a: t(5, 2.9), T2b: t(5, 0.782), T3: t(5, 2.09), T4: t(5, 0.193), T5: null, T2x: t(5, 6.5) } },
		{ browser: 'dia', cells: { T1: t(5, 0.953), T2a: t(5, 2.81), T2b: t(5, 0.303), T3: t(5, 2.19), T4: t(5, 0.163), T5: null, T2x: t(5, 6.52) } },
		{ browser: 'edge', cells: { T1: t(5, 0.972), T2a: t(5, 1.23), T2b: t(5, 0.488), T3: t(5, 5.06), T4: t(5, 1.07), T5: t(4, 4.38), T2x: t(5, 6.71) } },
		{ browser: 'ego-lite', cells: { T1: t(5, 0.934), T2a: t(5, 1.23), T2b: t(5, 0.504), T3: t(5, 3.41), T4: t(5, 1.07), T5: t(5, 2.25), T2x: t(5, 6.69) } },
		{ browser: 'helium', cells: { T1: t(5, 1.35), T2a: t(5, 1.21), T2b: t(5, 0.483), T3: t(5, 2.59), T4: t(5, 0.979), T5: t(5, 4.28), T2x: t(5, 6.68) } },
		{ browser: 'opera', cells: { T1: t(5, 1.03), T2a: t(5, 1.23), T2b: t(5, 0.502), T3: t(4, 3.48), T4: t(5, 1.05), T5: t(5, 4.36), T2x: t(5, 6.84) } },
		{ browser: 'safari', cells: { T1: t(5, 1.73), T2a: t(5, 3.02), T2b: t(5, 0.276), T3: t(5, 1.49), T4: t(5, 0.473), T5: null, T2x: null } },
		{ browser: 'vivaldi', cells: { T1: t(5, 0.948), T2a: t(2, 1.24), T2b: t(5, 0.542), T3: t(5, 5.95), T4: t(1, 1.23), T5: null, T2x: t(2, 6.72) } },
		{ browser: 'yab', cells: { T1: t(5, 2.08), T2a: t(5, 4.21), T2b: t(5, 1), T3: t(5, 2.79), T4: t(5, 1.8), T5: null, T2x: t(5, 7.91) } },
		{ browser: 'zen', cells: { T1: t(5, 0.967), T2a: t(1, 3.3), T2b: t(5, 0.311), T3: t(5, 2.19), T4: t(5, 0.101), T5: null, T2x: t(5, 6.25) } }
	],
	medianTokens: [
		{ browser: 'ace', tokens: { T1: 39725, T2a: 1381, T2b: 624, T3: 44220, T4: 2678, T5: null, T2x: 2157 } },
		{ browser: 'ardia', tokens: { T1: 44218, T2a: 1381, T2b: 624, T3: 46522, T4: 2678, T5: 351, T2x: null } },
		{ browser: 'aside', tokens: { T1: 44279, T2a: 1381, T2b: 624, T3: 41599, T4: 2678, T5: 351, T2x: null } },
		{ browser: 'brave', tokens: { T1: 39668, T2a: 1379, T2b: 623, T3: 45674, T4: 2676, T5: 376, T2x: 2154 } },
		{ browser: 'chrome', tokens: { T1: 38495, T2a: 1379, T2b: 623, T3: 42198, T4: 2676, T5: 518, T2x: 2154 } },
		{ browser: 'chromium', tokens: { T1: 39707, T2a: 1461, T2b: 662, T3: 42838, T4: 2758, T5: 377, T2x: 2313 } },
		{ browser: 'comet', tokens: { T1: 39668, T2a: 1379, T2b: 623, T3: 45516, T4: 2676, T5: 376, T2x: 2154 } },
		{ browser: 'cra', tokens: { T1: 39724, T2a: 1379, T2b: 623, T3: 48580, T4: 2676, T5: 350, T2x: null } },
		{ browser: 'edge', tokens: { T1: 39668, T2a: 1379, T2b: 623, T3: 42260, T4: 2676, T5: 518, T2x: 2154 } },
		{ browser: 'ego-lite', tokens: { T1: 39669, T2a: 1381, T2b: 624, T3: 43136, T4: 2679, T5: 377, T2x: 2158 } },
		{ browser: 'helium', tokens: { T1: 40245, T2a: 1379, T2b: 623, T3: 44879, T4: 2675, T5: 540, T2x: 2153 } },
		{ browser: 'opera', tokens: { T1: 44459, T2a: 1381, T2b: 624, T3: 43896, T4: 2678, T5: 542, T2x: 2396 } },
		{ browser: 'vivaldi', tokens: { T1: 39723, T2a: 1525, T2b: 860, T3: 44070, T4: 5275, T5: null, T2x: 1525 } }
	],
	failures: [
		{ browser: 'chrome', task: 'T2x', run: 3, phase: null, code: null, reason: 'Login passed, but the follow-up Start click never triggered loading', wallS: 31.7 },
		{ browser: 'chrome', task: 'T2x', run: 5, phase: null, code: null, reason: 'Login passed, but the follow-up Start click never triggered loading', wallS: 31.69 },
		{ browser: 'chrome', task: 'T5', run: 3, phase: 'check', code: 'challenge_not_cleared', reason: 'Cloudflare check did not clear within the time limit', wallS: 89 },
		{ browser: 'edge', task: 'T5', run: 2, phase: 'check', code: 'challenge_not_cleared', reason: 'Cloudflare check did not clear within the time limit', wallS: 89.09 },
		{ browser: 'opera', task: 'T3', run: 4, phase: 'sync', code: 'cdp_failed', reason: 'Page changed during reading or could not be verified', wallS: 3.16 },
		{ browser: 'vivaldi', task: 'T2a', run: 1, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero before login submit completed', wallS: 3.1 },
		{ browser: 'vivaldi', task: 'T4', run: 1, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during TodoMVC entry sequence', wallS: 1.36 },
		{ browser: 'vivaldi', task: 'T2a', run: 2, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero before login submit completed', wallS: 0.56 },
		{ browser: 'vivaldi', task: 'T2x', run: 2, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during chained login and Start click', wallS: 3.09 },
		{ browser: 'vivaldi', task: 'T4', run: 2, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during TodoMVC entry sequence', wallS: 3.74 },
		{ browser: 'vivaldi', task: 'T2x', run: 3, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during chained login and Start click', wallS: 3.08 },
		{ browser: 'vivaldi', task: 'T2a', run: 4, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero before login submit completed', wallS: 3.09 },
		{ browser: 'vivaldi', task: 'T2x', run: 4, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during chained login and Start click', wallS: 3.25 },
		{ browser: 'vivaldi', task: 'T4', run: 4, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during TodoMVC entry sequence', wallS: 1.26 },
		{ browser: 'vivaldi', task: 'T4', run: 5, phase: 'plan', code: null, reason: 'BrowserSkill plan command exited non-zero during TodoMVC entry sequence', wallS: 3.7 },
		{ browser: 'zen', task: 'T2a', run: 1, phase: 'action', code: null, reason: 'Form submit click over WebDriver BiDi did not reach /secure confirmation flash', wallS: 3.5 },
		{ browser: 'zen', task: 'T2a', run: 2, phase: 'action', code: null, reason: 'Form submit click over WebDriver BiDi did not reach /secure confirmation flash', wallS: 3.16 },
		{ browser: 'zen', task: 'T2a', run: 3, phase: 'action', code: null, reason: 'Form submit click over WebDriver BiDi did not reach /secure confirmation flash', wallS: 2.96 },
		{ browser: 'zen', task: 'T2a', run: 4, phase: 'action', code: null, reason: 'Form submit click over WebDriver BiDi did not reach /secure confirmation flash', wallS: 2.96 }
	],
	caveats: [
		'BrowserSkill 0.6.0 drove 13 browsers (eight Remote plus Cra, Ardia 0.2.51-nightly.3, Aside 2.0.2649.138, Ace 150.0.7928.0, and Vivaldi 8.3.4191.47 via trust-local), while Crest 0.12.0, Dia 1.60.1, Safari 27.2, Zen 1.25b, and Yab 0.58.0 ran over their native protocols (*).',
		'Scripted times sum the five retained task medians from passing trials. Cloudflare and the chained login probe are separate.',
		'Ardia 0.2.51-nightly.3, Cra 0.1.67, and Aside 2.0.2649.138 with BrowserSkill Local cleared 5/5 passive Cloudflare demo checks in normal sessions because the unpacked extension starts without incognito access, so fresh incognito was unmeasured; on Ardia 0.2.49, an Ardia and BrowserSkill Remote session-control interaction lost the controlled private tab, which gave no Cloudflare verdict.',
		'Five runs per task on one machine, plus normal changes in live websites, limit how much these timings say about fine speed differences.'
	]
};

const c = (passed: number, medianPassS: number | null, nonPass?: CoverageNonPass): CoverageCell =>
	nonPass ? { passed, total: 3, medianPassS, nonPass } : { passed, total: 3, medianPassS };
const unsupported = c(0, null, 'unsupported');
const needsHuman = c(0, null, 'needs-human');
const failed = c(0, null, 'fail');

export const stage1b: Stage1b = {
	id: 'stage-1b',
	title: 'Feature tests, scripted',
	status: 'complete',
	question: 'What breaks across all 18 local browsers on popups, nested frames, dialogs, drag-and-drop, files, PDFs, and ad-heavy pages?',
	run: {
		dates: { start: '2026-12-01', end: '2026-12-08', timeZone: nz },
		bskVersion: '0.6.0',
		mode: 'BrowserSkill 0.6.0 (8 Remote, 5 Local) + 5 native protocol drivers',
		harness: 'stage1b-1.0.5 + native-coverage-v1',
		seed: 2026120103,
		browserOrder: ['ace', 'ardia', 'aside', 'brave', 'chrome', 'chromium', 'comet', 'cra', 'crest', 'dia', 'edge', 'ego-lite', 'helium', 'opera', 'safari', 'vivaldi', 'yab', 'zen'],
		warmupsPerTask: 1,
		measuredPerTask: 3,
		taskLimitS: 180,
		totalTrials: 936,
		measuredTrials: 702,
		measuredCoverageTrials: 702,
		coveragePassed: 495
	},
	summary: [
		{ browser: 'ace', passed: 33, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'ardia', passed: 29, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 7 },
		{ browser: 'aside', passed: 30, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 6 },
		{ browser: 'brave', passed: 27, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'chrome', passed: 27, total: 39, unsupported: 6, approvalRequired: 1, otherFailure: 5 },
		{ browser: 'chromium', passed: 27, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'comet', passed: 27, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'cra', passed: 30, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 6 },
		{ browser: 'crest', passed: 29, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 7 },
		{ browser: 'dia', passed: 33, total: 39, unsupported: 0, approvalRequired: 1, otherFailure: 5 },
		{ browser: 'edge', passed: 27, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'ego-lite', passed: 27, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'helium', passed: 27, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'opera', passed: 20, total: 39, unsupported: 6, approvalRequired: 3, otherFailure: 10 },
		{ browser: 'safari', passed: 27, total: 39, unsupported: 3, approvalRequired: 3, otherFailure: 6 },
		{ browser: 'vivaldi', passed: 24, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 12 },
		{ browser: 'yab', passed: 18, total: 39, unsupported: 0, approvalRequired: 3, otherFailure: 18 },
		{ browser: 'zen', passed: 33, total: 39, unsupported: 3, approvalRequired: 0, otherFailure: 3 }
	],
	matrix: [
		{ browser: 'ace', cells: { C01: c(3, 1.68), C02: c(3, 1.35), C04: c(3, 0.763), C05: c(3, 0.703), C06: c(3, 1.01), C07: c(3, 0.574), C08: c(3, 0.872), C09: c(3, 0.611), C10: c(3, 4.8), C11: needsHuman, C12: failed, C13: c(3, 6.3), C14: c(3, 18.39) } },
		{ browser: 'ardia', cells: { C01: c(3, 1.69), C02: c(2, 1.38), C04: c(3, 0.774), C05: c(3, 0.873), C06: c(3, 0.978), C07: c(3, 0.558), C08: c(3, 0.974), C09: failed, C10: c(3, 6.32), C11: needsHuman, C12: failed, C13: c(3, 5.55), C14: c(3, 41.92) } },
		{ browser: 'aside', cells: { C01: c(3, 1.73), C02: c(3, 1.42), C04: c(3, 1.36), C05: c(3, 0.754), C06: c(3, 1.09), C07: c(3, 0.653), C08: c(3, 0.995), C09: c(3, 1.51), C10: c(3, 32.22), C11: needsHuman, C12: failed, C13: c(3, 5.99), C14: failed } },
		{ browser: 'brave', cells: { C01: c(3, 1.78), C02: c(3, 1.48), C04: c(3, 0.848), C05: c(3, 0.769), C06: c(3, 1.09), C07: c(3, 0.633), C08: unsupported, C09: unsupported, C10: c(3, 4.5), C11: needsHuman, C12: failed, C13: c(3, 5.66), C14: c(3, 14.65) } },
		{ browser: 'chrome', cells: { C01: c(3, 1.71), C02: c(3, 1.38), C04: c(3, 0.842), C05: c(3, 0.732), C06: c(3, 1.04), C07: c(3, 0.599), C08: unsupported, C09: unsupported, C10: c(3, 5.58), C11: failed, C12: failed, C13: c(3, 6.08), C14: c(3, 21.93) } },
		{ browser: 'chromium', cells: { C01: c(3, 1.74), C02: c(3, 1.41), C04: c(3, 0.885), C05: c(3, 0.743), C06: c(3, 1.06), C07: c(3, 0.617), C08: unsupported, C09: unsupported, C10: c(3, 5.68), C11: needsHuman, C12: failed, C13: c(3, 6.09), C14: c(3, 15.66) } },
		{ browser: 'comet', cells: { C01: c(3, 1.79), C02: c(3, 1.39), C04: c(3, 0.897), C05: c(3, 0.769), C06: c(3, 1.08), C07: c(3, 0.635), C08: unsupported, C09: unsupported, C10: c(3, 4.49), C11: needsHuman, C12: failed, C13: c(3, 5.74), C14: c(3, 13.46) } },
		{ browser: 'cra', cells: { C01: c(3, 1.66), C02: c(3, 1.31), C04: c(3, 0.745), C05: c(3, 0.664), C06: c(3, 0.99), C07: c(3, 0.533), C08: c(3, 0.843), C09: failed, C10: c(3, 5.38), C11: needsHuman, C12: failed, C13: c(3, 5.67), C14: c(3, 12.62) } },
		{ browser: 'crest', cells: { C01: c(3, 0.648), C02: c(3, 1.09), C04: c(3, 0.415), C05: c(3, 0.346), C06: c(3, 0.413), C07: c(2, 0.296), C08: c(3, 0.624), C09: failed, C10: c(3, 4), C11: needsHuman, C12: failed, C13: c(3, 5.22), C14: c(3, 0.747) } },
		{ browser: 'dia', cells: { C01: c(3, 0.615), C02: c(3, 1.08), C04: c(3, 0.358), C05: c(3, 0.332), C06: c(3, 0.401), C07: c(3, 0.303), C08: c(3, 0.606), C09: c(3, 0.325), C10: c(3, 4.02), C11: needsHuman, C12: failed, C13: c(3, 5.2), C14: c(3, 0.716) } },
		{ browser: 'edge', cells: { C01: c(3, 1.74), C02: c(3, 1.43), C04: c(3, 0.803), C05: c(3, 0.764), C06: c(3, 1.07), C07: c(3, 0.594), C08: unsupported, C09: unsupported, C10: c(3, 5.6), C11: needsHuman, C12: failed, C13: c(3, 6.48), C14: c(3, 14.37) } },
		{ browser: 'ego-lite', cells: { C01: c(3, 1.74), C02: c(3, 1.42), C04: c(3, 0.864), C05: c(3, 0.777), C06: c(3, 1.1), C07: c(3, 0.617), C08: unsupported, C09: unsupported, C10: c(3, 4.52), C11: needsHuman, C12: failed, C13: c(3, 6.23), C14: c(3, 16.05) } },
		{ browser: 'helium', cells: { C01: c(3, 1.75), C02: c(3, 1.41), C04: c(3, 0.872), C05: c(3, 0.725), C06: c(3, 1.03), C07: c(3, 0.581), C08: unsupported, C09: unsupported, C10: c(3, 6.34), C11: needsHuman, C12: failed, C13: c(3, 5.65), C14: c(3, 33.08) } },
		{ browser: 'opera', cells: { C01: c(3, 1.77), C02: c(3, 1.5), C04: c(3, 0.88), C05: c(3, 0.761), C06: c(3, 1.1), C07: c(3, 0.626), C08: unsupported, C09: unsupported, C10: failed, C11: needsHuman, C12: failed, C13: failed, C14: c(2, 23.54) } },
		{ browser: 'safari', cells: { C01: c(3, 3.58), C02: c(3, 4.41), C04: c(3, 3.62), C05: c(3, 3.24), C06: c(3, 4.01), C07: c(3, 3.16), C08: failed, C09: unsupported, C10: c(3, 6.29), C11: needsHuman, C12: failed, C13: c(3, 1.32), C14: c(3, 2.49) } },
		{ browser: 'vivaldi', cells: { C01: c(3, 1.77), C02: c(2, 2.61), C04: c(3, 3.29), C05: c(3, 0.809), C06: c(3, 1.05), C07: failed, C08: c(3, 1.38), C09: failed, C10: c(3, 8.83), C11: needsHuman, C12: failed, C13: c(3, 5.68), C14: c(1, 37.52) } },
		{ browser: 'yab', cells: { C01: c(3, 1.41), C02: failed, C04: failed, C05: c(3, 1.16), C06: failed, C07: c(3, 1), C08: failed, C09: failed, C10: c(3, 3.25), C11: needsHuman, C12: c(3, 0.56), C13: c(3, 0.715), C14: failed } },
		{ browser: 'zen', cells: { C01: c(3, 1.34), C02: c(3, 1.06), C04: c(3, 1.49), C05: c(3, 0.703), C06: c(3, 0.308), C07: c(3, 0.549), C08: c(3, 0.567), C09: unsupported, C10: c(3, 3.87), C11: failed, C12: c(3, 1.58), C13: c(3, 5.17), C14: c(3, 0.37) } }
	],
	observationModes: [
		{ browser: 'ace', snapshotKB: 152, snapshotMs: 517, observeKB: 152, observeMs: 501, getHtmlKB: 532, getHtmlMs: 22, readInfoboxKB: 3, readInfoboxMs: 8, fullScreenshotMB: 6.8, fullScreenshotS: 15.56 },
		{ browser: 'ardia', snapshotKB: 152, snapshotMs: 496, observeKB: 152, observeMs: 490, getHtmlKB: 535, getHtmlMs: 36, readInfoboxKB: 3, readInfoboxMs: 8, fullScreenshotMB: 44.3, fullScreenshotS: 39.59 },
		{ browser: 'aside', snapshotKB: 171, snapshotMs: 428, observeKB: 171, observeMs: 409, getHtmlKB: 532, getHtmlMs: 29, readInfoboxKB: 3, readInfoboxMs: 8, fullScreenshotMB: null, fullScreenshotS: 0.46 },
		{ browser: 'brave', snapshotKB: 152, snapshotMs: 458, observeKB: 152, observeMs: 472, getHtmlKB: 531, getHtmlMs: 52, readInfoboxKB: 3, readInfoboxMs: 21, fullScreenshotMB: 6.9, fullScreenshotS: 11.81 },
		{ browser: 'chrome', snapshotKB: 147, snapshotMs: 410, observeKB: 149, observeMs: 432, getHtmlKB: 535, getHtmlMs: 57, readInfoboxKB: 3, readInfoboxMs: 20, fullScreenshotMB: 6.4, fullScreenshotS: 18.97 },
		{ browser: 'chromium', snapshotKB: 152, snapshotMs: 517, observeKB: 152, observeMs: 506, getHtmlKB: 532, getHtmlMs: 41, readInfoboxKB: 3, readInfoboxMs: 21, fullScreenshotMB: 6.9, fullScreenshotS: 12.02 },
		{ browser: 'comet', snapshotKB: 152, snapshotMs: 526, observeKB: 152, observeMs: 491, getHtmlKB: 531, getHtmlMs: 56, readInfoboxKB: 3, readInfoboxMs: 21, fullScreenshotMB: 7.1, fullScreenshotS: 10.72 },
		{ browser: 'cra', snapshotKB: 152, snapshotMs: 400, observeKB: 152, observeMs: 417, getHtmlKB: 532, getHtmlMs: 29, readInfoboxKB: 3, readInfoboxMs: 7, fullScreenshotMB: 6.9, fullScreenshotS: 10.87 },
		{ browser: 'crest', snapshotKB: 150, snapshotMs: 104, observeKB: 26, observeMs: 9, getHtmlKB: 851, getHtmlMs: 50, readInfoboxKB: 1, readInfoboxMs: 2, fullScreenshotMB: 2.7, fullScreenshotS: 0.44 },
		{ browser: 'dia', snapshotKB: 152, snapshotMs: 98, observeKB: 26, observeMs: 10, getHtmlKB: 850, getHtmlMs: 28, readInfoboxKB: 1, readInfoboxMs: 1, fullScreenshotMB: 2.7, fullScreenshotS: 0.41 },
		{ browser: 'edge', snapshotKB: 152, snapshotMs: 468, observeKB: 152, observeMs: 493, getHtmlKB: 531, getHtmlMs: 53, readInfoboxKB: 3, readInfoboxMs: 20, fullScreenshotMB: 7.1, fullScreenshotS: 11.74 },
		{ browser: 'ego-lite', snapshotKB: 152, snapshotMs: 464, observeKB: 152, observeMs: 492, getHtmlKB: 531, getHtmlMs: 53, readInfoboxKB: 3, readInfoboxMs: 19, fullScreenshotMB: 6.9, fullScreenshotS: 13.37 },
		{ browser: 'helium', snapshotKB: 152, snapshotMs: 478, observeKB: 152, observeMs: 502, getHtmlKB: 535, getHtmlMs: 57, readInfoboxKB: 3, readInfoboxMs: 20, fullScreenshotMB: 20.3, fullScreenshotS: 29.8 },
		{ browser: 'opera', snapshotKB: 152, snapshotMs: 463, observeKB: 152, observeMs: 481, getHtmlKB: 531, getHtmlMs: 49, readInfoboxKB: 3, readInfoboxMs: 21, fullScreenshotMB: 6.8, fullScreenshotS: 20.42 },
		{ browser: 'safari', snapshotKB: null, snapshotMs: null, observeKB: null, observeMs: null, getHtmlKB: null, getHtmlMs: null, readInfoboxKB: null, readInfoboxMs: null, fullScreenshotMB: 0.7, fullScreenshotS: 2.49 },
		{ browser: 'vivaldi', snapshotKB: 0, snapshotMs: 60, observeKB: 0, observeMs: 40, getHtmlKB: 0, getHtmlMs: 6, readInfoboxKB: 1, readInfoboxMs: 8, fullScreenshotMB: 7.1, fullScreenshotS: 0.5 },
		{ browser: 'yab', snapshotKB: null, snapshotMs: null, observeKB: null, observeMs: null, getHtmlKB: null, getHtmlMs: null, readInfoboxKB: null, readInfoboxMs: null, fullScreenshotMB: null, fullScreenshotS: null },
		{ browser: 'zen', snapshotKB: 27, snapshotMs: 5, observeKB: 27, observeMs: 5, getHtmlKB: 682, getHtmlMs: 2, readInfoboxKB: 1, readInfoboxMs: 9, fullScreenshotMB: 3, fullScreenshotS: 0.13 }
	],
	adHeavyPage: [
		{ browser: 'ace', snapshotKB: 20, observeKB: 20, getHtmlKB: 69, readH1KB: 1, networkResponses: 200 },
		{ browser: 'ardia', snapshotKB: 18, observeKB: 18, getHtmlKB: 58, readH1KB: 1, networkResponses: 10 },
		{ browser: 'aside', snapshotKB: 19, observeKB: 20, getHtmlKB: 63, readH1KB: 1, networkResponses: 155 },
		{ browser: 'brave', snapshotKB: 19, observeKB: 19, getHtmlKB: 58, readH1KB: 1, networkResponses: 42 },
		{ browser: 'chrome', snapshotKB: 20, observeKB: 20, getHtmlKB: 67, readH1KB: 1, networkResponses: 200 },
		{ browser: 'chromium', snapshotKB: 20, observeKB: 20, getHtmlKB: 68, readH1KB: 1, networkResponses: 131 },
		{ browser: 'comet', snapshotKB: 19, observeKB: 19, getHtmlKB: 59, readH1KB: 1, networkResponses: 43 },
		{ browser: 'cra', snapshotKB: 19, observeKB: 19, getHtmlKB: 64, readH1KB: 1, networkResponses: 72 },
		{ browser: 'crest', snapshotKB: 18, observeKB: 3, getHtmlKB: 61, readH1KB: 1, networkResponses: 269 },
		{ browser: 'dia', snapshotKB: 18, observeKB: 3, getHtmlKB: 61, readH1KB: 1, networkResponses: 379 },
		{ browser: 'edge', snapshotKB: 20, observeKB: 20, getHtmlKB: 73, readH1KB: 1, networkResponses: 192 },
		{ browser: 'ego-lite', snapshotKB: 20, observeKB: 20, getHtmlKB: 68, readH1KB: 1, networkResponses: 200 },
		{ browser: 'helium', snapshotKB: 19, observeKB: 19, getHtmlKB: 59, readH1KB: 1, networkResponses: 41 },
		{ browser: 'opera', snapshotKB: 0, observeKB: 0, getHtmlKB: 0, readH1KB: 1, networkResponses: null },
		{ browser: 'safari', snapshotKB: null, observeKB: null, getHtmlKB: 54, readH1KB: null, networkResponses: null },
		{ browser: 'vivaldi', snapshotKB: 19, observeKB: 19, getHtmlKB: 61, readH1KB: 1, networkResponses: 95 },
		{ browser: 'yab', snapshotKB: 13, observeKB: 3, getHtmlKB: 53, readH1KB: 1, networkResponses: 51 },
		{ browser: 'zen', snapshotKB: 3, observeKB: 3, getHtmlKB: 56, readH1KB: 1, networkResponses: 115 }
	],
	findings: [
		'Ace 150.0.7928.0, Dia 1.60.1, and Zen 1.25b tied at 33/39 feature passes, ahead of Aside 2.0.2649.138 and Cra 0.1.67 (30/39) and GPUI Ardia 0.2.51-nightly.3 and Crest 0.12.0 (29/39).',
		'Only Zen 1.25b (1.58 s via Gecko pdf.js) and Yab 0.58.0 (0.56 s via yab-exec) extracted readable text from the in-browser PDF check (3/3).',
		'BrowserSkill Local unlocked file upload and isolated download on Ace and Aside, lifting Remote modes 27/39 ceiling.',
		'Built-in ad blockers cut weather-page responses from BrowserSkills 200-entry cap (and 379 uncapped on Dia) down to 41 on Helium and 10 on GPUI Ardia 0.2.51-nightly.3.',
		'Ardia 0.2.51-nightly.3 keeps its historical 29/39 BrowserSkill Local strict score, though its C09, C11, and C12 misses came from the route or fixture: the original Local trial selected a zero-byte file link that returned 404 on follow-up (nightly.4 saved a different file in 3/3), the BrowserSkill route had no geolocation grant command so C11 required approval, and BrowserSkill text modes missed the rendered PDF while Ardia\'s own CLI read --nav read it in 3/3.',
		'BrowserSkill intermittently missed the Ardia C02 nested frame after opening a replacement tab (1/3 on 0.2.51-nightly.4, 2/3 on nightly.5), and nightly.5 cut the C14 full-page capture to 18.4 s and 17.1 MB from 41.9 s and 46.5 MB on nightly.3.'
	],
	caveats: [
		'One macOS machine, shipped browser defaults, and three measured runs per check after one warm-up.',
		'BrowserSkill caps its C13 response log at 200 entries and omits byte totals, Playwright CDP records uncapped response counts, and safaridriver W3C Classic exposes no response counter.'
	]
};

export type DomFrictionAdapter =
	| 'playwright'
	| 'raw-cdp'
	| 'webdriver-bidi'
	| 'playwright-mcp'
	| 'playwright-cdp'
	| 'playwright-headful'
	| 'safaridriver'
	| 'yab-exec';

export interface DomFrictionTaskResult {
	readonly passed: number;
	readonly total: number;
	readonly medianMs: number | null;
}

export interface DomFrictionRow {
	readonly adapter: DomFrictionAdapter;
	readonly browser: BrowserId | 'firefox';
	readonly version: string;
	readonly passed: number;
	readonly total: number;
	readonly c15: DomFrictionTaskResult;
	readonly c16: DomFrictionTaskResult;
	readonly c17: DomFrictionTaskResult;
}

const d = (passed: number, medianMs: number | null, total = 3): DomFrictionTaskResult => ({ passed, total, medianMs });

export const domFriction = {
	dates: { start: '2026-12-09', end: '2026-12-11', timeZone: nz },
	playwrightTotal: { passed: 87, total: 90 },
	rawCdpTotal: { passed: 93, total: 99 },
	webDriverBidiTotal: { passed: 18, total: 18 },
	playwrightMcpTotal: { passed: 18, total: 18 },
	rows: [
		{ adapter: 'playwright', browser: 'ace', version: '150.0.7928.0', passed: 9, total: 9, c15: d(3, 125), c16: d(3, 332), c17: d(3, 172) },
		{ adapter: 'playwright', browser: 'ardia', version: '0.2.51-nightly.3', passed: 9, total: 9, c15: d(3, 200), c16: d(3, 891), c17: d(3, 180) },
		{ adapter: 'playwright', browser: 'brave', version: '158.1.100.59', passed: 9, total: 9, c15: d(3, 126), c16: d(3, 311), c17: d(3, 151) },
		{ adapter: 'playwright', browser: 'chrome', version: '158.0.8127.108', passed: 9, total: 9, c15: d(3, 112), c16: d(3, 319), c17: d(3, 178) },
		{ adapter: 'playwright', browser: 'chromium', version: '160.0.8194.0', passed: 9, total: 9, c15: d(3, 129), c16: d(3, 314), c17: d(3, 177) },
		{ adapter: 'playwright', browser: 'comet', version: '157.0.8103.366', passed: 9, total: 9, c15: d(3, 98), c16: d(3, 328), c17: d(3, 179) },
		{ adapter: 'playwright', browser: 'edge', version: '158.0.4370.45', passed: 9, total: 9, c15: d(3, 131), c16: d(3, 306), c17: d(3, 150) },
		{ adapter: 'playwright', browser: 'ego-lite', version: '0.6.4.28', passed: 9, total: 9, c15: d(3, 125), c16: d(3, 316), c17: d(3, 177) },
		{ adapter: 'playwright', browser: 'helium', version: '0.23.1.1', passed: 6, total: 9, c15: d(3, 142), c16: d(0, null), c17: d(3, 180) },
		{ adapter: 'playwright', browser: 'opera', version: '141.0', passed: 9, total: 9, c15: d(3, 135), c16: d(3, 296), c17: d(3, 150) },
		{ adapter: 'raw-cdp', browser: 'ace', version: '150.0.7928.0', passed: 9, total: 9, c15: d(3, 110), c16: d(3, 224), c17: d(3, 103) },
		{ adapter: 'raw-cdp', browser: 'ardia', version: '0.2.51-nightly.3', passed: 9, total: 9, c15: d(3, 141), c16: d(3, 538), c17: d(3, 574) },
		{ adapter: 'raw-cdp', browser: 'brave', version: '158.1.100.59', passed: 9, total: 9, c15: d(3, 110), c16: d(3, 220), c17: d(3, 102) },
		{ adapter: 'raw-cdp', browser: 'chrome', version: '158.0.8127.108', passed: 9, total: 9, c15: d(3, 109), c16: d(3, 220), c17: d(3, 100) },
		{ adapter: 'raw-cdp', browser: 'chromium', version: '160.0.8194.0', passed: 9, total: 9, c15: d(3, 116), c16: d(3, 221), c17: d(3, 100) },
		{ adapter: 'raw-cdp', browser: 'comet', version: '157.0.8103.366', passed: 9, total: 9, c15: d(3, 98), c16: d(3, 265), c17: d(3, 145) },
		{ adapter: 'raw-cdp', browser: 'edge', version: '158.0.4370.45', passed: 9, total: 9, c15: d(3, 114), c16: d(3, 223), c17: d(3, 99) },
		{ adapter: 'raw-cdp', browser: 'ego-lite', version: '0.6.4.28', passed: 9, total: 9, c15: d(3, 105), c16: d(3, 221), c17: d(3, 100) },
		{ adapter: 'raw-cdp', browser: 'helium', version: '0.23.1.1', passed: 6, total: 9, c15: d(3, 127), c16: d(0, null), c17: d(3, 122) },
		{ adapter: 'raw-cdp', browser: 'opera', version: '141.0', passed: 9, total: 9, c15: d(3, 113), c16: d(3, 232), c17: d(3, 94) },
		{ adapter: 'raw-cdp', browser: 'vivaldi', version: '8.3.4191.47', passed: 6, total: 9, c15: d(0, null), c16: d(3, 247), c17: d(3, 107) },
		{ adapter: 'webdriver-bidi', browser: 'zen', version: '1.25b', passed: 9, total: 9, c15: d(3, 58), c16: d(3, 217), c17: d(3, 92) },
		{ adapter: 'webdriver-bidi', browser: 'firefox', version: '161.0.1', passed: 9, total: 9, c15: d(3, 59), c16: d(3, 216), c17: d(3, 91) },
		{ adapter: 'playwright-mcp', browser: 'chrome', version: '158.0.8127.108', passed: 9, total: 9, c15: d(3, 1650), c16: d(3, 1339), c17: d(3, 2658) },
		{ adapter: 'playwright-mcp', browser: 'brave', version: '158.1.100.59', passed: 9, total: 9, c15: d(3, 1656), c16: d(3, 1349), c17: d(3, 2653) },
		{ adapter: 'playwright-cdp', browser: 'cra', version: '0.1.67', passed: 9, total: 9, c15: d(3, 143), c16: d(3, 302), c17: d(3, 153) },
		{ adapter: 'playwright-cdp', browser: 'crest', version: '0.12.0', passed: 9, total: 9, c15: d(3, 119), c16: d(3, 324), c17: d(3, 180) },
		{ adapter: 'playwright-cdp', browser: 'dia', version: '1.60.1', passed: 9, total: 9, c15: d(3, 120), c16: d(3, 325), c17: d(3, 176) },
		{ adapter: 'playwright-cdp', browser: 'aside', version: '2.0.2649.138', passed: 9, total: 9, c15: d(3, 170), c16: d(3, 346), c17: d(3, 167) },
		{ adapter: 'safaridriver', browser: 'safari', version: '27.2', passed: 9, total: 9, c15: d(3, 161), c16: d(3, 263), c17: d(3, 105) },
		{ adapter: 'yab-exec', browser: 'yab', version: '0.58.0', passed: 9, total: 9, c15: d(3, 1587), c16: d(3, 711), c17: d(3, 567) },
		{ adapter: 'playwright-headful', browser: 'helium', version: '0.23.1.1', passed: 9, total: 9, c15: d(3, 153), c16: d(3, 893), c17: d(3, 152) }
	] as readonly DomFrictionRow[],
	note: 'Local test page, 1 warm-up and 3 measured runs per browser and route. Helium 0.22.5.1 and 0.23.1.1 failed C16 in --headless mode because Helium cancels top-level formSubmissionPost navigations (net::ERR_ABORTED, canceled: true) regardless of proxy or HTTPS-upgrade flags; the same check passed with a visible window. Vivaldi 8.3.4191.47 passed C16 and C17 over Raw CDP direct page targets while missing C15 iframe upload.'
} as const;
