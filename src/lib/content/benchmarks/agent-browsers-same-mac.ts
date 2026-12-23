import type { BrowserId, Fraction, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland' as const;
const of = (passed: number, total: number): Fraction => ({ passed, total });
export type DesktopPopupResult = 'refused' | 'notApplied' | 'selected';

export interface DesktopToolRow {
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly runs: number;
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
}

export const desktopLane: DesktopLane = {
	id: 'desktop-tools',
	title: 'Desktop control tools',
	status: 'partial',
	question: 'How quickly can desktop control tools read and operate a native test window on the same Mac?',
	dates: { start: '2026-12-05', end: '2026-12-10', timeZone: nz },
	tools: [
		{ id: 'agent-desktop', name: 'agent-desktop', version: '1.4.0', runs: 5, retriedRuns: 0, listWindowsMs: 92.1, treeMs: 2293.8, treeNodes: 16, treeTokens: 564, screenshotMs: 259.3, screenshotKB: 129, clickMs: 174.7, typeMs: 38.7, checkboxMs: 163.1, popup: 'refused', teardownMs: 9.7, peakRssMiB: 15.2 },
		{ id: 'peekaboo', name: 'Peekaboo', version: '4.9.10', runs: 5, retriedRuns: 3, listWindowsMs: 123, treeMs: 66.2, treeNodes: 15, treeTokens: 2112, screenshotMs: 428, screenshotKB: 32, clickMs: 235.2, typeMs: 375.4, checkboxMs: 231.4, popup: 'notApplied', teardownMs: 5.8, peakRssMiB: 55 },
		{ id: 'interceptor', name: 'Interceptor (bridge)', version: '2.1.20', runs: 5, retriedRuns: 0, listWindowsMs: 37.8, treeMs: 96.9, treeNodes: 79, treeTokens: 967, screenshotMs: 57.4, screenshotKB: 20, clickMs: 126.8, typeMs: 36.3, checkboxMs: 108.1, popup: 'selected', teardownMs: 6, peakRssMiB: 56.6 }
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
}

export const bskLocal: { readonly rows: readonly BskLocalRow[]; readonly note: string } = {
	rows: [
		{ browser: 'helium', version: '0.23.1.1', core: of(18, 18), strict: of(33, 39), capability: of(33, 39), medianTaskS: 1.011, p90TaskS: 19.259, medianOutputTokens: 1786 },
		{ browser: 'ego-lite', version: '0.6.4.23', core: of(18, 18), strict: of(33, 39), capability: of(33, 39), medianTaskS: 1.255, p90TaskS: 16.230, medianOutputTokens: 1656 },
		{ browser: 'chromium', version: '160.0.8194.0', core: of(18, 18), strict: of(33, 39), capability: of(33, 39), medianTaskS: 1.183, p90TaskS: 16.192, medianOutputTokens: 1861 },
		{ browser: 'ardia', version: '0.2.51-nightly.3', core: of(18, 18), strict: of(29, 39), capability: of(29, 39), medianTaskS: 1.010, p90TaskS: 16.000, medianOutputTokens: 1796 },
		{ browser: 'cra', version: '0.1.67', core: of(18, 18), strict: of(30, 39), capability: of(30, 39), medianTaskS: 1.077, p90TaskS: 16.053, medianOutputTokens: 1657 },
		{ browser: 'aside', version: '2.0.2649.138', core: of(18, 18), strict: of(30, 39), capability: of(30, 39), medianTaskS: 1.357, p90TaskS: 22.556, medianOutputTokens: 1827 }
	],
	note: 'BrowserSkill Local supported file uploads and downloads on Helium, Ego Lite and Chromium.'
};
