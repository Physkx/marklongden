import type { BrowserId, CoreTaskId, CoverageTaskId, Fraction, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;

export interface Stage1Overview {
	readonly browser: BrowserId;
	readonly route: string;
	readonly identity: string;
	readonly scored: Fraction;
	readonly sumOfTaskMediansS: number;
	readonly tokensPerBattery: number;
	readonly t5Cleared: Fraction | null;
	readonly t5NotIncognito: number | null;
	readonly t3PageKB: number | null;
	readonly t2xProbe: Fraction | null;
	readonly navigateFallbacks: number;
	readonly peakRamMB: number | null;
	readonly peakCpuPct: number | null;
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

export type Stage1Command = 'start' | 'navigate' | 'sync' | 'plan' | 'click' | 'read' | 'wait' | 'stop' | 'tabCreate';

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
		readonly warmups: number;
		readonly tokenMethod: string;
		readonly t5LimitS: number;
	};
	readonly overview: readonly Stage1Overview[];
	readonly tasks: readonly { readonly browser: BrowserId; readonly cells: Readonly<Record<CoreTaskId, Stage1TaskCell | null>> }[];
	readonly medianTokens: readonly { readonly browser: BrowserId; readonly tokens: Readonly<Record<CoreTaskId, number | null>> }[];
	readonly tokenColumnsDroppedByProtocol: readonly CoreTaskId[];
	readonly commandMedianMs: readonly { readonly browser: BrowserId; readonly ms: Readonly<Record<Stage1Command, number>> }[];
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
	question: 'Without a model involved, how fast and reliably do all 18 local browsers finish the seven core tasks?',
	run: {
		dates: { start: '2026-12-01', end: '2026-12-08', timeZone: nz },
		bskVersion: '0.6.0',
		harness: 'stage1-1.5.2 + native-fallbacks-v1',
		browsers: 18,
		warmupsPerTask: 1,
		measuredPerTask: 5,
		scoredTrials: 630,
		scoredPassed: 618,
		unscoredT2xTrials: 70,
		warmups: 151,
		tokenMethod: 'Raw UTF-8 driver output characters divided by four (estimate)',
		t5LimitS: 90
	},
	overview: [
		{ browser: 'cra', route: 'BrowserSkill Local', identity: 'Chromium', scored: f(35, 35), sumOfTaskMediansS: 10.77, tokensPerBattery: 94344, t5Cleared: f(5, 5), t5NotIncognito: 5, t3PageKB: 185, t2xProbe: null, navigateFallbacks: 0, peakRamMB: 3491, peakCpuPct: null, rttMs: 0 },
		{ browser: 'ardia', route: 'BrowserSkill Local', identity: 'Google Chrome', scored: f(35, 35), sumOfTaskMediansS: 11.67, tokensPerBattery: 96788, t5Cleared: f(5, 5), t5NotIncognito: 5, t3PageKB: 176, t2xProbe: null, navigateFallbacks: 6, peakRamMB: 3352, peakCpuPct: null, rttMs: 0 },
		{ browser: 'dia', route: 'Playwright CDP*', identity: 'Chrome/158.0.8127.108', scored: f(35, 35), sumOfTaskMediansS: 12.17, tokensPerBattery: 238, t5Cleared: null, t5NotIncognito: null, t3PageKB: 1958, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 1581, peakCpuPct: null, rttMs: null },
		{ browser: 'safari', route: 'safaridriver*', identity: 'Safari 27.2 (WebKit)', scored: f(35, 35), sumOfTaskMediansS: 12.36, tokensPerBattery: 862, t5Cleared: null, t5NotIncognito: null, t3PageKB: null, t2xProbe: null, navigateFallbacks: 0, peakRamMB: 1184, peakCpuPct: null, rttMs: null },
		{ browser: 'helium', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(35, 35), sumOfTaskMediansS: 12.45, tokensPerBattery: 91162, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 170, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 2447, peakCpuPct: 168, rttMs: 1 },
		{ browser: 'zen', route: 'WebDriver BiDi*', identity: 'Zen 1.25b (Gecko 161)', scored: f(31, 35), sumOfTaskMediansS: 12.45, tokensPerBattery: 11814, t5Cleared: null, t5NotIncognito: null, t3PageKB: 2181, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 3516, peakCpuPct: null, rttMs: null },
		{ browser: 'brave', route: 'BrowserSkill Remote', identity: 'Brave', scored: f(35, 35), sumOfTaskMediansS: 12.5, tokensPerBattery: 91382, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 173, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 2298, peakCpuPct: 166, rttMs: 1 },
		{ browser: 'ace', route: 'BrowserSkill Local', identity: 'Ace', scored: f(35, 35), sumOfTaskMediansS: 12.79, tokensPerBattery: 89993, t5Cleared: null, t5NotIncognito: null, t3PageKB: 168, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 6583, peakCpuPct: 266, rttMs: 0 },
		{ browser: 'chrome', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(35, 35), sumOfTaskMediansS: 12.85, tokensPerBattery: 86733, t5Cleared: f(4, 5), t5NotIncognito: 0, t3PageKB: 160, t2xProbe: f(3, 5), navigateFallbacks: 0, peakRamMB: 4210, peakCpuPct: 247, rttMs: 1 },
		{ browser: 'comet', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(35, 35), sumOfTaskMediansS: 12.94, tokensPerBattery: 91224, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 173, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 4526, peakCpuPct: 474, rttMs: 1 },
		{ browser: 'ego-lite', route: 'BrowserSkill Remote', identity: 'Google Chrome', scored: f(35, 35), sumOfTaskMediansS: 12.95, tokensPerBattery: 88854, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 163, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 4068, peakCpuPct: 242, rttMs: 1 },
		{ browser: 'crest', route: 'Playwright CDP*', identity: 'Chrome/158.0.8127.108', scored: f(35, 35), sumOfTaskMediansS: 13.18, tokensPerBattery: 238, t5Cleared: null, t5NotIncognito: null, t3PageKB: 1956, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 1118, peakCpuPct: null, rttMs: null },
		{ browser: 'aside', route: 'BrowserSkill Local', identity: 'Chromium', scored: f(35, 35), sumOfTaskMediansS: 13.28, tokensPerBattery: 91926, t5Cleared: f(5, 5), t5NotIncognito: 5, t3PageKB: 157, t2xProbe: null, navigateFallbacks: 0, peakRamMB: null, peakCpuPct: null, rttMs: 0 },
		{ browser: 'opera', route: 'BrowserSkill Remote', identity: 'Opera', scored: f(34, 35), sumOfTaskMediansS: 13.83, tokensPerBattery: 94403, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 167, t2xProbe: f(5, 5), navigateFallbacks: 14, peakRamMB: 5475, peakCpuPct: 222, rttMs: 1 },
		{ browser: 'edge', route: 'BrowserSkill Remote', identity: 'Microsoft Edge', scored: f(35, 35), sumOfTaskMediansS: 14.64, tokensPerBattery: 87968, t5Cleared: f(4, 5), t5NotIncognito: 0, t3PageKB: 160, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 4580, peakCpuPct: 257, rttMs: 1 },
		{ browser: 'chromium', route: 'BrowserSkill Remote', identity: 'Chromium', scored: f(35, 35), sumOfTaskMediansS: 15.64, tokensPerBattery: 88829, t5Cleared: f(5, 5), t5NotIncognito: 0, t3PageKB: 162, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 5357, peakCpuPct: 304, rttMs: 1 },
		{ browser: 'vivaldi', route: 'BrowserSkill Local', identity: 'Google Chrome', scored: f(28, 35), sumOfTaskMediansS: 18.28, tokensPerBattery: 92814, t5Cleared: null, t5NotIncognito: null, t3PageKB: 167, t2xProbe: f(2, 5), navigateFallbacks: 10, peakRamMB: 5268, peakCpuPct: 188, rttMs: 0 },
		{ browser: 'yab', route: 'Yab Exec CLI*', identity: 'CEF 158.0.8127.36', scored: f(35, 35), sumOfTaskMediansS: 18.35, tokensPerBattery: 347, t5Cleared: null, t5NotIncognito: null, t3PageKB: 20, t2xProbe: f(5, 5), navigateFallbacks: 0, peakRamMB: 2499, peakCpuPct: null, rttMs: null }
	],
	tasks: [
		{ browser: 'ace', cells: { T0: t(5, 0.19), T1: t(5, 1), T2a: t(5, 1.15), T2b: t(5, 0.447), T2c: t(5, 5.53), T3: t(5, 3.54), T4: t(5, 0.931), T5: null, T2x: t(5, 6.57) } },
		{ browser: 'ardia', cells: { T0: t(5, 0.169), T1: t(5, 0.938), T2a: t(5, 1.13), T2b: t(5, 0.428), T2c: t(5, 5.52), T3: t(5, 2.59), T4: t(5, 0.896), T5: t(5, 0.396), T2x: null } },
		{ browser: 'aside', cells: { T0: t(5, 0.256), T1: t(5, 0.949), T2a: t(5, 1.25), T2b: t(5, 0.533), T2c: t(5, 5.6), T3: t(5, 3.62), T4: t(5, 1.07), T5: t(5, 0.536), T2x: null } },
		{ browser: 'brave', cells: { T0: t(5, 0.243), T1: t(5, 1.05), T2a: t(5, 1.25), T2b: t(5, 0.513), T2c: t(5, 5.57), T3: t(5, 2.81), T4: t(5, 1.08), T5: t(5, 2.26), T2x: t(5, 6.73) } },
		{ browser: 'chrome', cells: { T0: t(5, 0.22), T1: t(5, 0.835), T2a: t(5, 1.17), T2b: t(5, 0.479), T2c: t(5, 5.56), T3: t(5, 3.59), T4: t(5, 0.994), T5: t(4, 4.54), T2x: t(3, 6.66) } },
		{ browser: 'chromium', cells: { T0: t(5, 0.235), T1: t(5, 1.03), T2a: t(5, 1.27), T2b: t(5, 0.495), T2c: t(5, 5.54), T3: t(5, 6.01), T4: t(5, 1.06), T5: t(5, 2.26), T2x: t(5, 6.75) } },
		{ browser: 'comet', cells: { T0: t(5, 0.282), T1: t(5, 1.21), T2a: t(5, 1.2), T2b: t(5, 0.504), T2c: t(5, 5.67), T3: t(5, 3.04), T4: t(5, 1.04), T5: t(5, 2.28), T2x: t(5, 6.72) } },
		{ browser: 'cra', cells: { T0: t(5, 0.166), T1: t(5, 0.765), T2a: t(5, 1.12), T2b: t(5, 0.432), T2c: t(5, 5.49), T3: t(5, 1.84), T4: t(5, 0.95), T5: t(5, 0.389), T2x: null } },
		{ browser: 'crest', cells: { T0: t(5, 0.071), T1: t(5, 0.966), T2a: t(5, 2.9), T2b: t(5, 0.782), T2c: t(5, 6.18), T3: t(5, 2.09), T4: t(5, 0.193), T5: null, T2x: t(5, 6.5) } },
		{ browser: 'dia', cells: { T0: t(5, 0.064), T1: t(5, 0.953), T2a: t(5, 2.81), T2b: t(5, 0.303), T2c: t(5, 5.69), T3: t(5, 2.19), T4: t(5, 0.163), T5: null, T2x: t(5, 6.52) } },
		{ browser: 'edge', cells: { T0: t(5, 0.24), T1: t(5, 0.972), T2a: t(5, 1.23), T2b: t(5, 0.488), T2c: t(5, 5.59), T3: t(5, 5.06), T4: t(5, 1.07), T5: t(4, 4.38), T2x: t(5, 6.71) } },
		{ browser: 'ego-lite', cells: { T0: t(5, 0.234), T1: t(5, 0.934), T2a: t(5, 1.23), T2b: t(5, 0.504), T2c: t(5, 5.57), T3: t(5, 3.41), T4: t(5, 1.07), T5: t(5, 2.25), T2x: t(5, 6.69) } },
		{ browser: 'helium', cells: { T0: t(5, 0.242), T1: t(5, 1.35), T2a: t(5, 1.21), T2b: t(5, 0.483), T2c: t(5, 5.6), T3: t(5, 2.59), T4: t(5, 0.979), T5: t(5, 4.28), T2x: t(5, 6.68) } },
		{ browser: 'opera', cells: { T0: t(5, 0.288), T1: t(5, 1.03), T2a: t(5, 1.23), T2b: t(5, 0.502), T2c: t(5, 6.25), T3: t(4, 3.48), T4: t(5, 1.05), T5: t(5, 4.36), T2x: t(5, 6.84) } },
		{ browser: 'safari', cells: { T0: t(5, 0.054), T1: t(5, 1.73), T2a: t(5, 3.02), T2b: t(5, 0.276), T2c: t(5, 5.31), T3: t(5, 1.49), T4: t(5, 0.473), T5: null, T2x: null } },
		{ browser: 'vivaldi', cells: { T0: t(5, 2.75), T1: t(5, 0.948), T2a: t(2, 1.24), T2b: t(5, 0.542), T2c: t(5, 5.62), T3: t(5, 5.95), T4: t(1, 1.23), T5: null, T2x: t(2, 6.72) } },
		{ browser: 'yab', cells: { T0: t(5, 0.563), T1: t(5, 2.08), T2a: t(5, 4.21), T2b: t(5, 1), T2c: t(5, 5.9), T3: t(5, 2.79), T4: t(5, 1.8), T5: null, T2x: t(5, 7.91) } },
		{ browser: 'zen', cells: { T0: t(5, 0.085), T1: t(5, 0.967), T2a: t(1, 3.3), T2b: t(5, 0.311), T2c: t(5, 5.49), T3: t(5, 2.19), T4: t(5, 0.101), T5: null, T2x: t(5, 6.25) } }
	],
	medianTokens: [
		{ browser: 'ace', tokens: { T0: 702, T1: 39725, T2a: 1381, T2b: 624, T2c: 663, T3: 44220, T4: 2678, T5: null, T2x: 2157 } },
		{ browser: 'ardia', tokens: { T0: 702, T1: 44218, T2a: 1381, T2b: 624, T2c: 663, T3: 46522, T4: 2678, T5: 351, T2x: null } },
		{ browser: 'aside', tokens: { T0: 702, T1: 44279, T2a: 1381, T2b: 624, T2c: 663, T3: 41599, T4: 2678, T5: 351, T2x: null } },
		{ browser: 'brave', tokens: { T0: 701, T1: 39668, T2a: 1379, T2b: 623, T2c: 661, T3: 45674, T4: 2676, T5: 376, T2x: 2154 } },
		{ browser: 'chrome', tokens: { T0: 701, T1: 38495, T2a: 1379, T2b: 623, T2c: 661, T3: 42198, T4: 2676, T5: 518, T2x: 2154 } },
		{ browser: 'chromium', tokens: { T0: 740, T1: 39707, T2a: 1461, T2b: 662, T2c: 663, T3: 42838, T4: 2758, T5: 377, T2x: 2313 } },
		{ browser: 'comet', tokens: { T0: 701, T1: 39668, T2a: 1379, T2b: 623, T2c: 661, T3: 45516, T4: 2676, T5: 376, T2x: 2154 } },
		{ browser: 'cra', tokens: { T0: 701, T1: 39724, T2a: 1379, T2b: 623, T2c: 661, T3: 48580, T4: 2676, T5: 350, T2x: null } },
		{ browser: 'edge', tokens: { T0: 701, T1: 39668, T2a: 1379, T2b: 623, T2c: 661, T3: 42260, T4: 2676, T5: 518, T2x: 2154 } },
		{ browser: 'ego-lite', tokens: { T0: 702, T1: 39669, T2a: 1381, T2b: 624, T2c: 663, T3: 43136, T4: 2679, T5: 377, T2x: 2158 } },
		{ browser: 'helium', tokens: { T0: 700, T1: 40245, T2a: 1379, T2b: 623, T2c: 661, T3: 44879, T4: 2675, T5: 540, T2x: 2153 } },
		{ browser: 'opera', tokens: { T0: 702, T1: 44459, T2a: 1381, T2b: 624, T2c: 663, T3: 43896, T4: 2678, T5: 542, T2x: 2396 } },
		{ browser: 'vivaldi', tokens: { T0: 700, T1: 39723, T2a: 1525, T2b: 860, T2c: 661, T3: 44070, T4: 5275, T5: null, T2x: 1525 } }
	],
	tokenColumnsDroppedByProtocol: ['T4'],
	commandMedianMs: [
		{ browser: 'ace', ms: { start: 49, navigate: 306, sync: 46, plan: 703, click: 133, read: 10, wait: 2595, stop: 27, tabCreate: 0 } },
		{ browser: 'ardia', ms: { start: 32, navigate: 301, sync: 51, plan: 514, click: 133, read: 9, wait: 9, stop: 18, tabCreate: 250 } },
		{ browser: 'aside', ms: { start: 82, navigate: 315, sync: 67, plan: 578, click: 125, read: 11, wait: 23, stop: 42, tabCreate: 0 } },
		{ browser: 'brave', ms: { start: 86, navigate: 328, sync: 50, plan: 735, click: 139, read: 11, wait: 2458, stop: 35, tabCreate: 68 } },
		{ browser: 'chrome', ms: { start: 66, navigate: 306, sync: 48, plan: 701, click: 131, read: 14, wait: 2571, stop: 38, tabCreate: 80 } },
		{ browser: 'chromium', ms: { start: 65, navigate: 338, sync: 52, plan: 755, click: 136, read: 12, wait: 2884, stop: 40, tabCreate: 78 } },
		{ browser: 'comet', ms: { start: 93, navigate: 317, sync: 54, plan: 690, click: 137, read: 9, wait: 2715, stop: 39, tabCreate: 70 } },
		{ browser: 'cra', ms: { start: 42, navigate: 295, sync: 50, plan: 583, click: 136, read: 8, wait: 11, stop: 18, tabCreate: 0 } },
		{ browser: 'edge', ms: { start: 69, navigate: 319, sync: 52, plan: 736, click: 138, read: 17, wait: 2559, stop: 47, tabCreate: 64 } },
		{ browser: 'ego-lite', ms: { start: 84, navigate: 315, sync: 50, plan: 715, click: 136, read: 11, wait: 2608, stop: 44, tabCreate: 62 } },
		{ browser: 'helium', ms: { start: 64, navigate: 326, sync: 46, plan: 723, click: 132, read: 10, wait: 2465, stop: 25, tabCreate: 85 } },
		{ browser: 'opera', ms: { start: 70, navigate: 274, sync: 48, plan: 719, click: 140, read: 13, wait: 2481, stop: 50, tabCreate: 250 } },
		{ browser: 'vivaldi', ms: { start: 54, navigate: 761, sync: 56, plan: 693, click: 125, read: 9, wait: 4911, stop: 24, tabCreate: 16 } }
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
		'Scored pass counts and seven-task median times sum passing-trial medians across T0 to T4 (35 trials per browser) so all 18 local browsers share one baseline, while live Cloudflare challenge runs (T5) were omitted on the seven newly added Scripting rows - Ace, Crest, Dia, Safari, Vivaldi, Yab, and Zen (n/a*).',
		'Ardia 0.2.51-nightly.3, Cra 0.1.67, and Aside 2.0.2649.138 with BrowserSkill Local cleared 5/5 passive Cloudflare demo checks in normal sessions because the unpacked extension starts without incognito access, so fresh incognito was unmeasured; on Ardia 0.2.49, an Ardia and BrowserSkill Remote session-control interaction lost the controlled private tab, which gave no Cloudflare verdict.',
		'Opera fell back from its first page load to opening a new tab in 14 sessions, Vivaldi in 10, and GPUI Ardia 0.2.51-nightly.3 in 6, and their times and tokens include those extra steps.',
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
	question: 'What breaks across all 18 local browsers on popups, nested frames, shadow DOM, dialogs, drag-and-drop, files, PDFs, and ad-heavy pages?',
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
		totalTrials: 1008,
		measuredTrials: 756,
		measuredCoverageTrials: 756,
		coveragePassed: 549
	},
	summary: [
		{ browser: 'ace', passed: 36, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'ardia', passed: 32, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 7 },
		{ browser: 'aside', passed: 33, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 6 },
		{ browser: 'brave', passed: 30, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'chrome', passed: 30, total: 42, unsupported: 6, approvalRequired: 1, otherFailure: 5 },
		{ browser: 'chromium', passed: 30, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'comet', passed: 30, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'cra', passed: 33, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 6 },
		{ browser: 'crest', passed: 32, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 7 },
		{ browser: 'dia', passed: 36, total: 42, unsupported: 0, approvalRequired: 1, otherFailure: 5 },
		{ browser: 'edge', passed: 30, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'ego-lite', passed: 30, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'helium', passed: 30, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 3 },
		{ browser: 'opera', passed: 23, total: 42, unsupported: 6, approvalRequired: 3, otherFailure: 10 },
		{ browser: 'safari', passed: 30, total: 42, unsupported: 3, approvalRequired: 3, otherFailure: 6 },
		{ browser: 'vivaldi', passed: 27, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 12 },
		{ browser: 'yab', passed: 21, total: 42, unsupported: 0, approvalRequired: 3, otherFailure: 18 },
		{ browser: 'zen', passed: 36, total: 42, unsupported: 3, approvalRequired: 0, otherFailure: 3 }
	],
	matrix: [
		{ browser: 'ace', cells: { C01: c(3, 1.68), C02: c(3, 1.35), C03: c(3, 0.447), C04: c(3, 0.763), C05: c(3, 0.703), C06: c(3, 1.01), C07: c(3, 0.574), C08: c(3, 0.872), C09: c(3, 0.611), C10: c(3, 4.8), C11: needsHuman, C12: failed, C13: c(3, 6.3), C14: c(3, 18.39) } },
		{ browser: 'ardia', cells: { C01: c(3, 1.69), C02: c(2, 1.38), C03: c(3, 0.427), C04: c(3, 0.774), C05: c(3, 0.873), C06: c(3, 0.978), C07: c(3, 0.558), C08: c(3, 0.974), C09: failed, C10: c(3, 6.32), C11: needsHuman, C12: failed, C13: c(3, 5.55), C14: c(3, 41.92) } },
		{ browser: 'aside', cells: { C01: c(3, 1.73), C02: c(3, 1.42), C03: c(3, 0.505), C04: c(3, 1.36), C05: c(3, 0.754), C06: c(3, 1.09), C07: c(3, 0.653), C08: c(3, 0.995), C09: c(3, 1.51), C10: c(3, 32.22), C11: needsHuman, C12: failed, C13: c(3, 5.99), C14: failed } },
		{ browser: 'brave', cells: { C01: c(3, 1.78), C02: c(3, 1.48), C03: c(3, 0.529), C04: c(3, 0.848), C05: c(3, 0.769), C06: c(3, 1.09), C07: c(3, 0.633), C08: unsupported, C09: unsupported, C10: c(3, 4.5), C11: needsHuman, C12: failed, C13: c(3, 5.66), C14: c(3, 14.65) } },
		{ browser: 'chrome', cells: { C01: c(3, 1.71), C02: c(3, 1.38), C03: c(3, 0.491), C04: c(3, 0.842), C05: c(3, 0.732), C06: c(3, 1.04), C07: c(3, 0.599), C08: unsupported, C09: unsupported, C10: c(3, 5.58), C11: failed, C12: failed, C13: c(3, 6.08), C14: c(3, 21.93) } },
		{ browser: 'chromium', cells: { C01: c(3, 1.74), C02: c(3, 1.41), C03: c(3, 0.519), C04: c(3, 0.885), C05: c(3, 0.743), C06: c(3, 1.06), C07: c(3, 0.617), C08: unsupported, C09: unsupported, C10: c(3, 5.68), C11: needsHuman, C12: failed, C13: c(3, 6.09), C14: c(3, 15.66) } },
		{ browser: 'comet', cells: { C01: c(3, 1.79), C02: c(3, 1.39), C03: c(3, 0.536), C04: c(3, 0.897), C05: c(3, 0.769), C06: c(3, 1.08), C07: c(3, 0.635), C08: unsupported, C09: unsupported, C10: c(3, 4.49), C11: needsHuman, C12: failed, C13: c(3, 5.74), C14: c(3, 13.46) } },
		{ browser: 'cra', cells: { C01: c(3, 1.66), C02: c(3, 1.31), C03: c(3, 0.422), C04: c(3, 0.745), C05: c(3, 0.664), C06: c(3, 0.99), C07: c(3, 0.533), C08: c(3, 0.843), C09: failed, C10: c(3, 5.38), C11: needsHuman, C12: failed, C13: c(3, 5.67), C14: c(3, 12.62) } },
		{ browser: 'crest', cells: { C01: c(3, 0.648), C02: c(3, 1.09), C03: c(3, 0.315), C04: c(3, 0.415), C05: c(3, 0.346), C06: c(3, 0.413), C07: c(2, 0.296), C08: c(3, 0.624), C09: failed, C10: c(3, 4), C11: needsHuman, C12: failed, C13: c(3, 5.22), C14: c(3, 0.747) } },
		{ browser: 'dia', cells: { C01: c(3, 0.615), C02: c(3, 1.08), C03: c(3, 0.303), C04: c(3, 0.358), C05: c(3, 0.332), C06: c(3, 0.401), C07: c(3, 0.303), C08: c(3, 0.606), C09: c(3, 0.325), C10: c(3, 4.02), C11: needsHuman, C12: failed, C13: c(3, 5.2), C14: c(3, 0.716) } },
		{ browser: 'edge', cells: { C01: c(3, 1.74), C02: c(3, 1.43), C03: c(3, 0.495), C04: c(3, 0.803), C05: c(3, 0.764), C06: c(3, 1.07), C07: c(3, 0.594), C08: unsupported, C09: unsupported, C10: c(3, 5.6), C11: needsHuman, C12: failed, C13: c(3, 6.48), C14: c(3, 14.37) } },
		{ browser: 'ego-lite', cells: { C01: c(3, 1.74), C02: c(3, 1.42), C03: c(3, 0.523), C04: c(3, 0.864), C05: c(3, 0.777), C06: c(3, 1.1), C07: c(3, 0.617), C08: unsupported, C09: unsupported, C10: c(3, 4.52), C11: needsHuman, C12: failed, C13: c(3, 6.23), C14: c(3, 16.05) } },
		{ browser: 'helium', cells: { C01: c(3, 1.75), C02: c(3, 1.41), C03: c(3, 0.493), C04: c(3, 0.872), C05: c(3, 0.725), C06: c(3, 1.03), C07: c(3, 0.581), C08: unsupported, C09: unsupported, C10: c(3, 6.34), C11: needsHuman, C12: failed, C13: c(3, 5.65), C14: c(3, 33.08) } },
		{ browser: 'opera', cells: { C01: c(3, 1.77), C02: c(3, 1.5), C03: c(3, 0.55), C04: c(3, 0.88), C05: c(3, 0.761), C06: c(3, 1.1), C07: c(3, 0.626), C08: unsupported, C09: unsupported, C10: failed, C11: needsHuman, C12: failed, C13: failed, C14: c(2, 23.54) } },
		{ browser: 'safari', cells: { C01: c(3, 3.58), C02: c(3, 4.41), C03: c(3, 3.08), C04: c(3, 3.62), C05: c(3, 3.24), C06: c(3, 4.01), C07: c(3, 3.16), C08: failed, C09: unsupported, C10: c(3, 6.29), C11: needsHuman, C12: failed, C13: c(3, 1.32), C14: c(3, 2.49) } },
		{ browser: 'vivaldi', cells: { C01: c(3, 1.77), C02: c(2, 2.61), C03: c(3, 0.487), C04: c(3, 3.29), C05: c(3, 0.809), C06: c(3, 1.05), C07: failed, C08: c(3, 1.38), C09: failed, C10: c(3, 8.83), C11: needsHuman, C12: failed, C13: c(3, 5.68), C14: c(1, 37.52) } },
		{ browser: 'yab', cells: { C01: c(3, 1.41), C02: failed, C03: c(3, 0.772), C04: failed, C05: c(3, 1.16), C06: failed, C07: c(3, 1), C08: failed, C09: failed, C10: c(3, 3.25), C11: needsHuman, C12: c(3, 0.56), C13: c(3, 0.715), C14: failed } },
		{ browser: 'zen', cells: { C01: c(3, 1.34), C02: c(3, 1.06), C03: c(3, 0.335), C04: c(3, 1.49), C05: c(3, 0.703), C06: c(3, 0.308), C07: c(3, 0.549), C08: c(3, 0.567), C09: unsupported, C10: c(3, 3.87), C11: failed, C12: c(3, 1.58), C13: c(3, 5.17), C14: c(3, 0.37) } }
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
		'Ace 150.0.7928.0, Dia 1.60.1, and Zen 1.25b tied at 36/42 feature passes, ahead of Aside 2.0.2649.138 and Cra 0.1.67 (33/42) and GPUI Ardia 0.2.51-nightly.3 and Crest 0.12.0 (32/42).',
		'Only Zen 1.25b (1.58 s via Gecko pdf.js) and Yab 0.58.0 (0.56 s via yab-exec) extracted readable text from the in-browser PDF check (3/3).',
		'BrowserSkill Local unlocked file upload and isolated download on Ace and Aside, lifting Remote modes 30/42 ceiling.',
		'Built-in ad blockers cut weather-page responses from BrowserSkills 200-entry cap (and 379 uncapped on Dia) down to 41 on Helium and 10 on GPUI Ardia 0.2.51-nightly.3.',
		'Ardia 0.2.51-nightly.3 keeps its historical 32/42 BrowserSkill Local strict score, though its C09, C11, and C12 misses came from the route or fixture: the original Local trial selected a zero-byte file link that returned 404 on follow-up (nightly.4 saved a different file in 3/3), the BrowserSkill route had no geolocation grant command so C11 required approval, and BrowserSkill text modes missed the rendered PDF while Ardia\'s own CLI read --nav read it in 3/3.',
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
	readonly c18: DomFrictionTaskResult;
}

const d = (passed: number, medianMs: number | null, total = 3): DomFrictionTaskResult => ({ passed, total, medianMs });

export const domFriction = {
	dates: { start: '2026-12-09', end: '2026-12-11', timeZone: nz },
	playwrightTotal: { passed: 117, total: 120 },
	rawCdpTotal: { passed: 126, total: 132 },
	webDriverBidiTotal: { passed: 24, total: 24 },
	playwrightMcpTotal: { passed: 24, total: 24 },
	rows: [
		{ adapter: 'playwright', browser: 'ace', version: '150.0.7928.0', passed: 12, total: 12, c15: d(3, 125), c16: d(3, 332), c17: d(3, 172), c18: d(3, 185) },
		{ adapter: 'playwright', browser: 'ardia', version: '0.2.51-nightly.3', passed: 12, total: 12, c15: d(3, 200), c16: d(3, 891), c17: d(3, 180), c18: d(3, 183) },
		{ adapter: 'playwright', browser: 'brave', version: '158.1.100.59', passed: 12, total: 12, c15: d(3, 126), c16: d(3, 311), c17: d(3, 151), c18: d(3, 166) },
		{ adapter: 'playwright', browser: 'chrome', version: '158.0.8127.108', passed: 12, total: 12, c15: d(3, 112), c16: d(3, 319), c17: d(3, 178), c18: d(3, 183) },
		{ adapter: 'playwright', browser: 'chromium', version: '160.0.8194.0', passed: 12, total: 12, c15: d(3, 129), c16: d(3, 314), c17: d(3, 177), c18: d(3, 170) },
		{ adapter: 'playwright', browser: 'comet', version: '157.0.8103.366', passed: 12, total: 12, c15: d(3, 98), c16: d(3, 328), c17: d(3, 179), c18: d(3, 181) },
		{ adapter: 'playwright', browser: 'edge', version: '158.0.4370.45', passed: 12, total: 12, c15: d(3, 131), c16: d(3, 306), c17: d(3, 150), c18: d(3, 167) },
		{ adapter: 'playwright', browser: 'ego-lite', version: '0.6.4.28', passed: 12, total: 12, c15: d(3, 125), c16: d(3, 316), c17: d(3, 177), c18: d(3, 184) },
		{ adapter: 'playwright', browser: 'helium', version: '0.23.1.1', passed: 9, total: 12, c15: d(3, 142), c16: d(0, null), c17: d(3, 180), c18: d(3, 168) },
		{ adapter: 'playwright', browser: 'opera', version: '141.0', passed: 12, total: 12, c15: d(3, 135), c16: d(3, 296), c17: d(3, 150), c18: d(3, 169) },
		{ adapter: 'raw-cdp', browser: 'ace', version: '150.0.7928.0', passed: 12, total: 12, c15: d(3, 110), c16: d(3, 224), c17: d(3, 103), c18: d(3, 56) },
		{ adapter: 'raw-cdp', browser: 'ardia', version: '0.2.51-nightly.3', passed: 12, total: 12, c15: d(3, 141), c16: d(3, 538), c17: d(3, 574), c18: d(3, 97) },
		{ adapter: 'raw-cdp', browser: 'brave', version: '158.1.100.59', passed: 12, total: 12, c15: d(3, 110), c16: d(3, 220), c17: d(3, 102), c18: d(3, 55) },
		{ adapter: 'raw-cdp', browser: 'chrome', version: '158.0.8127.108', passed: 12, total: 12, c15: d(3, 109), c16: d(3, 220), c17: d(3, 100), c18: d(3, 57) },
		{ adapter: 'raw-cdp', browser: 'chromium', version: '160.0.8194.0', passed: 12, total: 12, c15: d(3, 116), c16: d(3, 221), c17: d(3, 100), c18: d(3, 58) },
		{ adapter: 'raw-cdp', browser: 'comet', version: '157.0.8103.366', passed: 12, total: 12, c15: d(3, 98), c16: d(3, 265), c17: d(3, 145), c18: d(3, 104) },
		{ adapter: 'raw-cdp', browser: 'edge', version: '158.0.4370.45', passed: 12, total: 12, c15: d(3, 114), c16: d(3, 223), c17: d(3, 99), c18: d(3, 60) },
		{ adapter: 'raw-cdp', browser: 'ego-lite', version: '0.6.4.28', passed: 12, total: 12, c15: d(3, 105), c16: d(3, 221), c17: d(3, 100), c18: d(3, 57) },
		{ adapter: 'raw-cdp', browser: 'helium', version: '0.23.1.1', passed: 9, total: 12, c15: d(3, 127), c16: d(0, null), c17: d(3, 122), c18: d(3, 62) },
		{ adapter: 'raw-cdp', browser: 'opera', version: '141.0', passed: 12, total: 12, c15: d(3, 113), c16: d(3, 232), c17: d(3, 94), c18: d(3, 54) },
		{ adapter: 'raw-cdp', browser: 'vivaldi', version: '8.3.4191.47', passed: 9, total: 12, c15: d(0, null), c16: d(3, 247), c17: d(3, 107), c18: d(3, 100) },
		{ adapter: 'webdriver-bidi', browser: 'zen', version: '1.25b', passed: 12, total: 12, c15: d(3, 58), c16: d(3, 217), c17: d(3, 92), c18: d(3, 48) },
		{ adapter: 'webdriver-bidi', browser: 'firefox', version: '161.0.1', passed: 12, total: 12, c15: d(3, 59), c16: d(3, 216), c17: d(3, 91), c18: d(3, 49) },
		{ adapter: 'playwright-mcp', browser: 'chrome', version: '158.0.8127.108', passed: 12, total: 12, c15: d(3, 1650), c16: d(3, 1339), c17: d(3, 2658), c18: d(3, 2687) },
		{ adapter: 'playwright-mcp', browser: 'brave', version: '158.1.100.59', passed: 12, total: 12, c15: d(3, 1656), c16: d(3, 1349), c17: d(3, 2653), c18: d(3, 2699) },
		{ adapter: 'playwright-cdp', browser: 'cra', version: '0.1.67', passed: 12, total: 12, c15: d(3, 143), c16: d(3, 302), c17: d(3, 153), c18: d(3, 168) },
		{ adapter: 'playwright-cdp', browser: 'crest', version: '0.12.0', passed: 12, total: 12, c15: d(3, 119), c16: d(3, 324), c17: d(3, 180), c18: d(3, 194) },
		{ adapter: 'playwright-cdp', browser: 'dia', version: '1.60.1', passed: 12, total: 12, c15: d(3, 120), c16: d(3, 325), c17: d(3, 176), c18: d(3, 178) },
		{ adapter: 'playwright-cdp', browser: 'aside', version: '2.0.2649.138', passed: 12, total: 12, c15: d(3, 170), c16: d(3, 346), c17: d(3, 167), c18: d(3, 208) },
		{ adapter: 'safaridriver', browser: 'safari', version: '27.2', passed: 12, total: 12, c15: d(3, 161), c16: d(3, 263), c17: d(3, 105), c18: d(3, 109) },
		{ adapter: 'yab-exec', browser: 'yab', version: '0.58.0', passed: 12, total: 12, c15: d(3, 1587), c16: d(3, 711), c17: d(3, 567), c18: d(3, 546) },
		{ adapter: 'playwright-headful', browser: 'helium', version: '0.23.1.1', passed: 12, total: 12, c15: d(3, 153), c16: d(3, 893), c17: d(3, 152), c18: d(3, 174) }
	] as readonly DomFrictionRow[],
	note: 'Local test page, 1 warm-up and 3 measured runs per browser and route. Helium 0.22.5.1 and 0.23.1.1 failed C16 in --headless mode because Helium cancels top-level formSubmissionPost navigations (net::ERR_ABORTED, canceled: true) regardless of proxy or HTTPS-upgrade flags; running headful passes 12/12. Vivaldi 8.3.4191.47 passed C16-C18 over Raw CDP direct page targets while missing C15 iframe upload.'
} as const;
