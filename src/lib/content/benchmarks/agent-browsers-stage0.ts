import type { BrowserId, Fraction, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;

export interface Stage0Row {
	readonly browser: BrowserId;
	readonly version: string;
	readonly installSource: string;
	readonly signing: string;
	readonly appSizeMiB: number;
	readonly startsConnected: Fraction;
	readonly launchToConnectedMedianMs: number;
	readonly launchToConnectedMinMs: number;
	readonly launchToConnectedMaxMs: number;
	readonly idleRssMedianMiB: number;
	readonly idleRssTrialMedianMinMiB: number;
	readonly idleRssTrialMedianMaxMiB: number;
	readonly idleRssPeakMiB: number;
	readonly physFootprint60sMiB?: number;
	readonly idleCpuMedianPct: number;
	readonly processes: number;
}

export interface Stage0 extends StageBase {
	readonly run: {
		readonly dates: RunDates;
		readonly bskVersion: string;
		readonly pairing: string;
		readonly coldStartsPerBrowser: number;
		readonly totalStarts: number;
		readonly idleWindowS: number;
		readonly sampleIntervalS: number;
		readonly processTreeSamples: number;
	};
	readonly rows: readonly Stage0Row[];
}

export interface SpeedometerRow {
	readonly browser: BrowserId;
	readonly version: string;
	readonly score: number | null;
	readonly confidence: string | null;
	readonly wallS: number | null;
	readonly note: string | null;
}

export interface Speedometer31Stage {
	readonly dates: RunDates;
	readonly iterations: number;
	readonly viewport: string;
	readonly rows: readonly SpeedometerRow[];
}

export interface SettledFootprintRow {
	readonly browser: BrowserId;
	readonly version: string;
	readonly settledPhysFootprintMiB: number | null;
	readonly settledRssMiB: number | null;
	readonly processes: number | null;
	readonly stage0Footprint60sMiB: number | null;
	readonly note: string | null;
}

export interface SettledFootprintStage {
	readonly dates: RunDates;
	readonly windowS: number;
	readonly rows: readonly SettledFootprintRow[];
}

export const stage0: Stage0 = {
	id: 'stage-0',
	title: 'Setup, start-up and idle memory',
	status: 'complete',
	question: 'What does each browser cost to install, start and leave idle once paired with BrowserSkill or local control?',
	run: {
		dates: { start: '2026-12-01', end: '2026-12-10', timeZone: nz },
		bskVersion: '0.6.0',
		pairing:
			'Nine browsers paired with BrowserSkill 0.6.0 in Remote mode, seven browsers (Cra 0.1.67, Crest 0.12.0, Dia 1.60.1, Ace 150.0.7928.0, Aside 2.0.2649.138, Vivaldi 8.3.4191.47, and Zen 1.25b) measured locally over loopback CDP or WebDriver BiDi, Yab 0.58.0 measured locally over its Unix control socket with one CEF about:blank tab, and Safari 27.2 measured in clean-room restarts over safaridriver.',
		coldStartsPerBrowser: 3,
		totalStarts: 54,
		idleWindowS: 60,
		sampleIntervalS: 2,
		processTreeSamples: 1593
	},
	rows: [
		{ browser: 'safari', version: '27.2', installSource: 'Built into macOS', signing: 'Apple system application signature', appSizeMiB: 35, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 517, launchToConnectedMinMs: 500, launchToConnectedMaxMs: 622, idleRssMedianMiB: 279, idleRssTrialMedianMinMiB: 279, idleRssTrialMedianMaxMiB: 319, idleRssPeakMiB: 321, physFootprint60sMiB: 86.9, idleCpuMedianPct: 0.0, processes: 6 },
		{ browser: 'cra', version: '0.1.67', installSource: 'Official GitHub release DMG (v0.1.67)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 410, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 369, launchToConnectedMinMs: 363, launchToConnectedMaxMs: 473, idleRssMedianMiB: 627, idleRssTrialMedianMinMiB: 625, idleRssTrialMedianMaxMiB: 628, idleRssPeakMiB: 668, idleCpuMedianPct: 0.2, processes: 5 },
		{ browser: 'crest', version: '0.12.0', installSource: 'Official GitHub release DMG (v0.12.0)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 924, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 488, launchToConnectedMinMs: 442, launchToConnectedMaxMs: 501, idleRssMedianMiB: 648, idleRssTrialMedianMinMiB: 507, idleRssTrialMedianMaxMiB: 712, idleRssPeakMiB: 937, physFootprint60sMiB: 181.9, idleCpuMedianPct: 0.1, processes: 4 },
		{ browser: 'ardia', version: '0.2.49', installSource: 'Already installed, updated itself on first launch', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 407, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 967, launchToConnectedMinMs: 966, launchToConnectedMaxMs: 1480, idleRssMedianMiB: 809, idleRssTrialMedianMinMiB: 808, idleRssTrialMedianMaxMiB: 814, idleRssPeakMiB: 843, idleCpuMedianPct: 0.0, processes: 7 },
		{ browser: 'brave', version: '1.100.59', installSource: 'Homebrew', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 628, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 970, launchToConnectedMinMs: 964, launchToConnectedMaxMs: 1470, idleRssMedianMiB: 877, idleRssTrialMedianMinMiB: 864, idleRssTrialMedianMaxMiB: 877, idleRssPeakMiB: 883, idleCpuMedianPct: 0.8, processes: 7 },
		{ browser: 'edge', version: '158.0.4370.45', installSource: 'Homebrew', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 969, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 962, launchToConnectedMinMs: 959, launchToConnectedMaxMs: 968, idleRssMedianMiB: 902, idleRssTrialMedianMinMiB: 900, idleRssTrialMedianMaxMiB: 913, idleRssPeakMiB: 956, idleCpuMedianPct: 1.0, processes: 7 },
		{ browser: 'yab', version: '0.58.0', installSource: 'Official release zip (0.58.0-202612031628)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 544, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 139, launchToConnectedMinMs: 102, launchToConnectedMaxMs: 151, idleRssMedianMiB: 1005, idleRssTrialMedianMinMiB: 1004, idleRssTrialMedianMaxMiB: 1006, idleRssPeakMiB: 1231, physFootprint60sMiB: 322.0, idleCpuMedianPct: 0.0, processes: 7 },
		{ browser: 'ego-lite', version: '0.6.4.22', installSource: 'Already installed', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 468, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 972, launchToConnectedMinMs: 956, launchToConnectedMaxMs: 987, idleRssMedianMiB: 1035, idleRssTrialMedianMinMiB: 1035, idleRssTrialMedianMaxMiB: 1037, idleRssPeakMiB: 1061, idleCpuMedianPct: 7.0, processes: 10 },
		{ browser: 'aside', version: '2.0.2649.138', installSource: 'Official Aside updater (2.0.2649.138)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 1243, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 269, launchToConnectedMinMs: 243, launchToConnectedMaxMs: 282, idleRssMedianMiB: 1039, idleRssTrialMedianMinMiB: 1036, idleRssTrialMedianMaxMiB: 1039, idleRssPeakMiB: 1238, physFootprint60sMiB: 462.3, idleCpuMedianPct: 12.0, processes: 9 },
		{ browser: 'helium', version: '0.22.5.1', installSource: 'Official GitHub release DMG (v0.23.1.1)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 333.6, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 978, launchToConnectedMinMs: 968, launchToConnectedMaxMs: 1480, idleRssMedianMiB: 1040, idleRssTrialMedianMinMiB: 1036, idleRssTrialMedianMaxMiB: 1046, idleRssPeakMiB: 1084, idleCpuMedianPct: 1.5, processes: 8 },
		{ browser: 'ace', version: '150.0.7928.0', installSource: 'Official AceSetup.dmg Omaha installer (150.0.7928.0)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 445, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 408, launchToConnectedMinMs: 406, launchToConnectedMaxMs: 443, idleRssMedianMiB: 1049, idleRssTrialMedianMinMiB: 1048, idleRssTrialMedianMaxMiB: 1050, idleRssPeakMiB: 1076, physFootprint60sMiB: 318.0, idleCpuMedianPct: 0.2, processes: 8 },
		{ browser: 'chrome', version: '158.0.8127.37', installSource: 'Already installed', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 1486, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 967, launchToConnectedMinMs: 964, launchToConnectedMaxMs: 1510, idleRssMedianMiB: 1058, idleRssTrialMedianMinMiB: 1056, idleRssTrialMedianMaxMiB: 1058, idleRssPeakMiB: 1084, idleCpuMedianPct: 0.9, processes: 10 },
		{ browser: 'chromium', version: '160.0.8194.0', installSource: 'Official Chromium snapshot download', signing: 'No developer signature, rejected by macOS Gatekeeper', appSizeMiB: 378, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 953, launchToConnectedMinMs: 950, launchToConnectedMaxMs: 1500, idleRssMedianMiB: 1094, idleRssTrialMedianMinMiB: 1092, idleRssTrialMedianMaxMiB: 1095, idleRssPeakMiB: 1112, idleCpuMedianPct: 8.0, processes: 10 },
		{ browser: 'dia', version: '1.60.1', installSource: 'Official Sparkle release archive (1.60.1)', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 1323, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 295, launchToConnectedMinMs: 280, launchToConnectedMaxMs: 321, idleRssMedianMiB: 1142, idleRssTrialMedianMinMiB: 1131, idleRssTrialMedianMaxMiB: 1264, idleRssPeakMiB: 1751, physFootprint60sMiB: 387.7, idleCpuMedianPct: 0.7, processes: 10 },
		{ browser: 'vivaldi', version: '8.3.4191.47', installSource: 'Homebrew', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 714, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 325, launchToConnectedMinMs: 261, launchToConnectedMaxMs: 335, idleRssMedianMiB: 1433, idleRssTrialMedianMinMiB: 1426, idleRssTrialMedianMaxMiB: 1433, idleRssPeakMiB: 1472, physFootprint60sMiB: 672.8, idleCpuMedianPct: 0.2, processes: 8 },
		{ browser: 'opera', version: '141.0.6089.33', installSource: 'Homebrew', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 605, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 976, launchToConnectedMinMs: 962, launchToConnectedMaxMs: 1490, idleRssMedianMiB: 2557, idleRssTrialMedianMinMiB: 2381, idleRssTrialMedianMaxMiB: 2653, idleRssPeakMiB: 2862, idleCpuMedianPct: 0.9, processes: 16 },
		{ browser: 'comet', version: '157.0.8103.366', installSource: 'Homebrew', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 744, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 980, launchToConnectedMinMs: 962, launchToConnectedMaxMs: 1020, idleRssMedianMiB: 2579, idleRssTrialMedianMinMiB: 2560, idleRssTrialMedianMaxMiB: 2619, idleRssPeakMiB: 2693, idleCpuMedianPct: 1.6, processes: 19 },
		{ browser: 'zen', version: '1.25b', installSource: 'Homebrew', signing: 'Signed by developer and Apple-notarised', appSizeMiB: 597, startsConnected: { passed: 3, total: 3 }, launchToConnectedMedianMs: 487, launchToConnectedMinMs: 470, launchToConnectedMaxMs: 535, idleRssMedianMiB: 2983, idleRssTrialMedianMinMiB: 2983, idleRssTrialMedianMaxMiB: 2986, idleRssPeakMiB: 3077, physFootprint60sMiB: 877.0, idleCpuMedianPct: 10.6, processes: 12 }
	],
	caveats: [
		'Start-up time in the initial nine-browser Remote batch is an upper limit from checking every 0.5 s (medians across those nine span only 27 ms, smaller than that check interval), whereas Cra 0.1.67, Crest 0.12.0, Dia 1.60.1, and Ace 150.0.7928.0 polled loopback CDP /json/version every 40 ms and Yab 0.58.0 polled its local Unix control socket every 40 ms before opening one CEF about:blank tab across the 60 s idle window.',
		'Idle memory adds up each browser process separately, so shared memory can be counted more than once. The Memory tab also reconciles macOS phys_footprint across all 18 local browsers.',
		'This run did not isolate why Opera and Comet used more idle memory.',
		'Another Ego Lite window was already open during testing, so its fresh starts may have used already-cached files in macOS.',
		'Ardia 0.2.49 ignored --user-data-dir without ARDIA_DATA_DIR and ran from its default profile in the Remote BrowserSkill batch - re-tested locally with ARDIA_DATA_DIR on GPUI rebuild 0.2.51-nightly.3 (445 MB bundle, 3/3 starts CDP-ready in 147.9 ms median), Ardia idled at 857.7 MB across 60 s on its Start page (1,030.8 MB peak, 0.1% CPU, 6 processes) and 708.2 MB on about:blank in S0.',
		'Helium install size and source come from the 0.23.1.1 DMG (333.6 MB, down from 353 MB on 0.22.5.1 via Homebrew); its start-up and idle memory are from 0.22.5.1.'
	]
};

export const speedometer31: Speedometer31Stage = {
	dates: { start: '2026-12-14', end: '2026-12-14', timeZone: nz },
	iterations: 10,
	viewport: 'Default window per browser',
	rows: [
		{ browser: 'opera', version: '142.0', score: 75.8, confidence: '74.2-77.3', wallS: 24.65, note: null },
		{ browser: 'edge', version: '159.0.4402.55', score: 63.8, confidence: '62.5-65.0', wallS: 29.7, note: null },
		{ browser: 'chrome', version: '159.0.8154.58', score: 62.9, confidence: '61.9-63.9', wallS: 29.65, note: null },
		{ browser: 'cra', version: '0.1.71', score: 62.9, confidence: '61.5-64.2', wallS: 31.2, note: null },
		{ browser: 'safari', version: '27.2', score: 62.8, confidence: '62.2-63.4', wallS: 27.2, note: null },
		{ browser: 'ardia', version: '0.2.51', score: 62.7, confidence: '61.6-63.8', wallS: 35.05, note: null },
		{ browser: 'helium', version: '0.23.1.1', score: 62.7, confidence: '61.2-64.2', wallS: 29.65, note: 'uBlock Origin off: 63.1 (61.7-64.4)' },
		{ browser: 'aside', version: '2.0.2650.118', score: 61.6, confidence: '60.8-62.5', wallS: 29.65, note: null },
		{ browser: 'ego-lite', version: '0.6.5.30', score: 61.1, confidence: '60.1-62.1', wallS: 29.6, note: null },
		{ browser: 'comet', version: '158.0.8127.331', score: 60.0, confidence: '59.9-60.2', wallS: 29.7, note: null },
		{ browser: 'dia', version: '1.61.0', score: 59.8, confidence: '59.7-59.9', wallS: 32.8, note: null },
		{ browser: 'brave', version: '159.1.101.63', score: 59.5, confidence: '58.7-60.4', wallS: 29.6, note: 'Shields off: 61.4 (60.2-62.7)' },
		{ browser: 'crest', version: '0.12.0', score: 58.2, confidence: '57.3-59.2', wallS: 32.65, note: null },
		{ browser: 'vivaldi', version: '8.3.4191.57', score: 55.9, confidence: '55.1-56.8', wallS: 29.7, note: null },
		{ browser: 'zen', version: '1.26b', score: 53.3, confidence: '52.5-54.0', wallS: 29.7, note: null },
		{ browser: 'yab', version: '0.51.0', score: 50.9, confidence: '50.1-51.6', wallS: 30.6, note: null },
		{ browser: 'chromium', version: '161.0.8217.0', score: 46.5, confidence: '45.6-47.5', wallS: 29.6, note: null },
		{
			browser: 'ace',
			version: '150.0.7928.0',
			score: null,
			confidence: null,
			wallS: null,
			note: 'Not rerun: the current Ace download is an online installer only*'
		}
	]
};

export const settledFootprints: SettledFootprintStage = {
	dates: { start: '2026-12-08', end: '2026-12-10', timeZone: nz },
	windowS: 10,
	rows: [
		{ browser: 'safari', version: '27.2', settledPhysFootprintMiB: 90.0, settledRssMiB: 279.7, processes: 6, stage0Footprint60sMiB: 86.9, note: 'Clean-room cold restarts via safaridriver (90.0 MB at 10 s, 86.9 MB at 60 s via footprint, 0 unsolicited outbound sockets across 10 s)' },
		{ browser: 'yab', version: '0.58.0', settledPhysFootprintMiB: 98.0, settledRssMiB: 195.9, processes: 1, stage0Footprint60sMiB: 322.0, note: 'Headless Yab daemon before opening a CEF tab (322.0 MB across 7 processes with 1 open about:blank CEF tab over 60 s)' },
		{ browser: 'cra', version: '0.1.67', settledPhysFootprintMiB: 105.9, settledRssMiB: 658.3, processes: 5, stage0Footprint60sMiB: null, note: null },
		{ browser: 'brave', version: '158.1.100.59', settledPhysFootprintMiB: 192.2, settledRssMiB: 604.8, processes: 6, stage0Footprint60sMiB: null, note: null },
		{ browser: 'chrome', version: '158.0.8127.108', settledPhysFootprintMiB: 272.0, settledRssMiB: 1101.0, processes: 12, stage0Footprint60sMiB: null, note: null },
		{ browser: 'chromium', version: '160.0.8194.0', settledPhysFootprintMiB: 280.5, settledRssMiB: 954.0, processes: 10, stage0Footprint60sMiB: null, note: null },
		{ browser: 'dia', version: '1.60.1', settledPhysFootprintMiB: 296.1, settledRssMiB: 788.2, processes: 8, stage0Footprint60sMiB: 387.7, note: '387.7 MB median across 3 x 60 s Stage 0 runs (10 processes)' },
		{ browser: 'edge', version: '158.0.4370.45', settledPhysFootprintMiB: 301.8, settledRssMiB: 1214.2, processes: 14, stage0Footprint60sMiB: null, note: null },
		{ browser: 'ace', version: '150.0.7928.0', settledPhysFootprintMiB: 325.0, settledRssMiB: 1043.4, processes: 8, stage0Footprint60sMiB: 318.0, note: '318.0 MB median across 3 x 60 s Stage 0 runs' },
		{ browser: 'crest', version: '0.12.0', settledPhysFootprintMiB: 414.1, settledRssMiB: 954.9, processes: 7, stage0Footprint60sMiB: 181.9, note: '181.9 MB median across 3 x 60 s Stage 0 runs once initial helper processes settled to 4' },
		{ browser: 'ardia', version: '0.2.51-nightly.3', settledPhysFootprintMiB: 479.0, settledRssMiB: 981.6, processes: 7, stage0Footprint60sMiB: null, note: null },
		{ browser: 'comet', version: '157.0.8103.366', settledPhysFootprintMiB: 562.8, settledRssMiB: 1451.1, processes: 13, stage0Footprint60sMiB: null, note: null },
		{ browser: 'zen', version: '1.25b', settledPhysFootprintMiB: 667.0, settledRssMiB: 2913.8, processes: 11, stage0Footprint60sMiB: 877.0, note: '877.0 MB median across 3 x 60 s Stage 0 runs (12 processes)' },
		{ browser: 'opera', version: '141.0', settledPhysFootprintMiB: 677.0, settledRssMiB: 2183.0, processes: 16, stage0Footprint60sMiB: null, note: null },
		{ browser: 'helium', version: '0.23.1.1', settledPhysFootprintMiB: 711.0, settledRssMiB: 1117.6, processes: 7, stage0Footprint60sMiB: null, note: 'Repeats settled at 634 MB and 724 MB (0.22.5.1 settled at 347.0 MB)' },
		{ browser: 'vivaldi', version: '8.3.4191.47', settledPhysFootprintMiB: 726.0, settledRssMiB: 1443.7, processes: 7, stage0Footprint60sMiB: 672.8, note: '672.8 MB median across 3 x 60 s Stage 0 runs (8 processes)' },
		{ browser: 'ego-lite', version: '0.6.4.28', settledPhysFootprintMiB: 813.4, settledRssMiB: 1347.5, processes: 7, stage0Footprint60sMiB: null, note: null },
		{ browser: 'aside', version: '2.0.2649.138', settledPhysFootprintMiB: 875.0, settledRssMiB: 1350.4, processes: 11, stage0Footprint60sMiB: 462.3, note: '462.3 MB median across 3 x 60 s Stage 0 runs (9 processes)' }
	]
};
