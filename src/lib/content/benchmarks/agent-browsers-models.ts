import type { BrowserId, Fraction, HarnessId, OrdinaryTaskId, RunDates, StageBase } from './agent-browsers.js';

const nz = 'Pacific/Auckland';
const of = (passed: number, total: number): Fraction => ({ passed, total });

export interface ModelStage extends StageBase {
	readonly dates: RunDates;
}

export type ScreeningModelId = 'opus-5-5' | 'astra-6-2' | 'neon-4';

export interface ScreeningBattery {
	readonly browser: BrowserId;
	readonly browserVersion: string;
	readonly model: ScreeningModelId;
	readonly tasks: Fraction;
	readonly taskSumS: number;
	readonly cliCalls: number;
	readonly t5: string;
}

export interface Screening extends ModelStage {
	readonly models: readonly { readonly id: ScreeningModelId; readonly name: string; readonly modelId: string; readonly harness: HarnessId }[];
	readonly batteries: readonly ScreeningBattery[];
}

export interface ModelResult {
	readonly runs: number;
	readonly exhausted: number;
	readonly strict: Fraction;
	readonly withRetry: Fraction | null;
	readonly timedRuns: number;
	readonly medianTaskSumS: number;
}

export interface FirstAttempt {
	readonly confirmed: number;
	readonly unclear: number;
	readonly failed: number;
}

export interface BrowserResult extends ModelResult {
	readonly browser: BrowserId;
	readonly versions: string;
	readonly first?: FirstAttempt;
}

export interface BrowserTable {
	readonly rows: readonly BrowserResult[];
	readonly total: ModelResult & { readonly first?: FirstAttempt };
}

export interface RouteResult extends ModelResult {
	readonly route: string;
	readonly modelName: string;
	readonly modelId: string;
	readonly harness: HarnessId;
	readonly suite: 'frozen' | 'addendum' | 'mcp';
	readonly reasoning: string;
	readonly note: string;
	readonly first?: FirstAttempt;
}

export interface TaskMiss {
	readonly browser: BrowserId;
	readonly route: string;
	readonly passed: Fraction;
	readonly failedTasks: readonly OrdinaryTaskId[];
	readonly note: string;
}

export interface FollowUpRoute {
	readonly route: string;
	readonly modelName: string;
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly medianTaskSumS: number;
	readonly brave: { readonly strict: Fraction; readonly medianTaskSumS: number };
	readonly cra: { readonly strict: Fraction; readonly medianTaskSumS: number };
}

export interface Confirmation extends ModelStage {
	readonly browsers: readonly BrowserId[];
	readonly browserTables: readonly (BrowserTable & { readonly id: 'frozen' | 'sonnet-addendum' | 'combined'; readonly title: string })[];
	readonly routes: readonly RouteResult[];
	readonly misses: readonly TaskMiss[];
	readonly followUp: {
		readonly dates: RunDates;
		readonly braveCra: BrowserTable;
		readonly routes: readonly FollowUpRoute[];
		readonly terra: BrowserTable;
		readonly misses: readonly TaskMiss[];
	};
	readonly mcp: {
		readonly sweep: BrowserTable;
		readonly routes: readonly RouteResult[];
		readonly astraLow: BrowserTable;
		readonly misses: readonly TaskMiss[];
	};
}

export type AgentDriverId = 'playwright-cdp' | 'playwright-mcp' | 'agent-browser' | 'browser-use';
export type AgentModelId = 'sonnet' | 'mythos' | 'sol' | 'hydrogen';
export type AgentRowId = 'A' | 'B' | 'C' | 'D';

export interface TaskPasses {
	readonly strict: number;
	readonly withRetry: number;
}

export interface AgentDriverRow {
	readonly id: AgentRowId;
	readonly driver: AgentDriverId;
	readonly driverName: string;
	readonly driverVersion: string;
	readonly browser: string;
	readonly browserVersion: string;
	readonly harness: 'original' | 'amended';
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly medianTaskSumS: number;
	readonly cleanTeardowns: Fraction;
	readonly taskPasses: Readonly<Record<OrdinaryTaskId, TaskPasses>>;
}

export interface AgentModelRow {
	readonly id: AgentModelId;
	readonly model: string;
	readonly app: string;
	readonly runs: Fraction;
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly medianTaskSumS: number;
	readonly cleanTeardowns: Fraction;
}

export interface AgentCell {
	readonly row: AgentRowId;
	readonly model: AgentModelId;
	readonly strict: Fraction;
	readonly withRetry: Fraction;
	readonly medianTaskSumS: number;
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
	readonly effort: string;
	readonly runs: Fraction;
	readonly passed: Fraction;
	readonly medianTaskSumS: number;
	readonly modelCalls: number;
}

export interface SameMacAgents extends ModelStage {
	readonly harnesses: Readonly<Record<AgentDriverRow['harness'], string>>;
	readonly drivers: readonly AgentDriverRow[];
	readonly models: readonly AgentModelRow[];
	readonly cells: readonly AgentCell[];
	readonly total: { readonly strict: Fraction; readonly withRetry: Fraction; readonly medianTaskSumS: number };
	readonly holds: readonly AgentHold[];
	readonly skyvern: {
		readonly version: string;
		readonly browser: string;
		readonly rows: readonly SkyvernRow[];
	};
}

const t5 = {
	normal: 'Normal window (not fresh)',
	private: 'Private window',
	shown: 'Private window, result shown',
	notShown: 'Private window, result not shown',
	manual: 'Private window, manual check shown',
	requested: 'Private window requested, result shown',
	cloudflare: 'Private window, agent stopped at Cloudflare screen',
	skipped: 'Skipped'
};

export const stage2a: Screening = {
	id: 'stage-2a',
	title: 'Model-driven screening',
	status: 'complete',
	question: 'Does the browser change how well a real agent finishes the tasks, and how long it takes?',
	dates: { start: '2026-12-01', end: '2026-12-01', timeZone: nz },
	models: [
		{ id: 'opus-5-5', name: 'Opus 5.5', modelId: 'claude-opus-5-5', harness: 'claude' },
		{ id: 'astra-6-2', name: 'Astra 6.2', modelId: 'gpt-6.2-astra', harness: 'codex' },
		{ id: 'neon-4', name: 'Neon 4', modelId: 'gemini-4-neon', harness: 'antigravity' }
	],
	batteries: [
		{ browser: 'ardia', browserVersion: '0.2.49', model: 'neon-4', tasks: of(5, 5), taskSumS: 100.408, cliCalls: 44, t5: t5.normal },
		{ browser: 'ardia', browserVersion: '0.2.49', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 61.732, cliCalls: 36, t5: t5.normal },
		{ browser: 'ardia', browserVersion: '0.2.49', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 60.81, cliCalls: 37, t5: t5.normal },
		{ browser: 'chromium', browserVersion: '160.0.8194.0', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 87.558, cliCalls: 41, t5: t5.private },
		{ browser: 'chromium', browserVersion: '160.0.8194.0', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 55.472, cliCalls: 38, t5: t5.private },
		{ browser: 'chromium', browserVersion: '160.0.8194.0', model: 'neon-4', tasks: of(5, 5), taskSumS: 101.062, cliCalls: 50, t5: t5.private },
		{ browser: 'comet', browserVersion: '157.0.8103.366', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 78.763, cliCalls: 51, t5: t5.notShown },
		{ browser: 'comet', browserVersion: '157.0.8103.366', model: 'neon-4', tasks: of(5, 5), taskSumS: 72.82, cliCalls: 41, t5: t5.shown },
		{ browser: 'comet', browserVersion: '157.0.8103.366', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 54.565, cliCalls: 41, t5: t5.shown },
		{ browser: 'helium', browserVersion: '0.22.5.1', model: 'neon-4', tasks: of(5, 5), taskSumS: 96.582, cliCalls: 50, t5: t5.cloudflare },
		{ browser: 'helium', browserVersion: '0.22.5.1', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 47.944, cliCalls: 37, t5: t5.manual },
		{ browser: 'helium', browserVersion: '0.22.5.1', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 61.772, cliCalls: 40, t5: t5.shown },
		{ browser: 'brave', browserVersion: '1.100.59', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 61.395, cliCalls: 42, t5: t5.manual },
		{ browser: 'brave', browserVersion: '1.100.59', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 21.378, cliCalls: 38, t5: t5.requested },
		{ browser: 'brave', browserVersion: '1.100.59', model: 'neon-4', tasks: of(5, 5), taskSumS: 67.302, cliCalls: 41, t5: t5.shown },
		{ browser: 'ego-lite', browserVersion: '0.6.4.22', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 48.084, cliCalls: 61, t5: t5.shown },
		{ browser: 'ego-lite', browserVersion: '0.6.4.22', model: 'neon-4', tasks: of(5, 5), taskSumS: 123.744, cliCalls: 41, t5: t5.cloudflare },
		{ browser: 'ego-lite', browserVersion: '0.6.4.22', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 52.62, cliCalls: 38, t5: t5.shown },
		{ browser: 'opera', browserVersion: '141.0.6089.33', model: 'neon-4', tasks: of(5, 5), taskSumS: 69.695, cliCalls: 43, t5: t5.cloudflare },
		{ browser: 'opera', browserVersion: '141.0.6089.33', model: 'astra-6-2', tasks: of(4, 5), taskSumS: 53.418, cliCalls: 40, t5: t5.shown },
		{ browser: 'opera', browserVersion: '141.0.6089.33', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 27.361, cliCalls: 46, t5: t5.shown },
		{ browser: 'edge', browserVersion: '158.0.4370.45', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 96.341, cliCalls: 45, t5: t5.skipped },
		{ browser: 'edge', browserVersion: '158.0.4370.45', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 36.529, cliCalls: 43, t5: t5.skipped },
		{ browser: 'edge', browserVersion: '158.0.4370.45', model: 'neon-4', tasks: of(5, 5), taskSumS: 115.56, cliCalls: 46, t5: t5.skipped },
		{ browser: 'chrome', browserVersion: '158.0.8127.37', model: 'opus-5-5', tasks: of(5, 5), taskSumS: 54.492, cliCalls: 60, t5: t5.skipped },
		{ browser: 'chrome', browserVersion: '158.0.8127.37', model: 'neon-4', tasks: of(5, 5), taskSumS: 65.058, cliCalls: 41, t5: t5.skipped },
		{ browser: 'chrome', browserVersion: '158.0.8127.37', model: 'astra-6-2', tasks: of(5, 5), taskSumS: 53.511, cliCalls: 42, t5: t5.skipped }
	],
	caveats: [
		'Each browser and model ran once, so individual timings are screening observations only.',
		'The only task failure was the Daily Mail headline on Opera with Astra 6.2.',
		'Edge and Chrome runs skipped T5.',
		'All three Ardia 0.2.49 T5 passes used normal windows, so fresh private-window clearance on Ardia was unmeasured.'
	]
};

const result = (runs: number, exhausted: number, strict: Fraction, withRetry: Fraction | null, timedRuns: number, medianTaskSumS: number): ModelResult => ({
	runs, exhausted, strict, withRetry, timedRuns, medianTaskSumS
});
const first = (confirmed: number, failed: number, unclear: number): FirstAttempt => ({ confirmed, unclear, failed });
const fresh = (runs: number, strict: Fraction, withRetry: Fraction, medianTaskSumS: number): ModelResult => result(runs, 0, strict, withRetry, runs, medianTaskSumS);

export const stage2b: Confirmation = {
	id: 'stage-2b',
	title: 'Model-driven confirmation',
	status: 'complete',
	question: 'Across repeated runs with eight model and agent setups, which shortlisted browser and setup finish agent tasks most reliably and quickly?',
	dates: { start: '2026-12-02', end: '2026-12-02', timeZone: nz },
	browsers: ['helium', 'ego-lite', 'chrome'],
	browserTables: [
		{
			id: 'frozen',
			title: 'Main test set, 8 setups x 5 repeats',
			rows: [
				{ browser: 'helium', versions: '0.22.5.1', ...result(40, 0, of(200, 200), of(200, 200), 40, 86.524) },
				{ browser: 'ego-lite', versions: '0.6.4.22 -> 0.6.4.23', ...result(39, 1, of(194, 195), of(195, 195), 36, 78.007) },
				{ browser: 'chrome', versions: '158.0.8127.37 -> 158.0.8127.107', ...result(39, 1, of(190, 195), of(190, 195), 39, 77.395) }
			],
			total: result(118, 2, of(584, 590), of(585, 590), 115, 80.398)
		},
		{
			id: 'sonnet-addendum',
			title: 'Claude Sonnet 5.5 follow-up, fresh browser per run',
			rows: [
				{ browser: 'helium', versions: '0.22.5.1', ...result(5, 0, of(25, 25), null, 5, 74.698) },
				{ browser: 'ego-lite', versions: '0.6.4.23', ...result(5, 0, of(25, 25), null, 5, 60.206) },
				{ browser: 'chrome', versions: '158.0.8127.107', ...result(5, 0, of(25, 25), null, 5, 61.963) }
			],
			total: result(15, 0, of(75, 75), null, 15, 61.963)
		},
		{
			id: 'combined',
			title: 'Combined, all 9 setups',
			rows: [
				{ browser: 'helium', versions: '0.22.5.1', ...result(45, 0, of(225, 225), of(225, 225), 45, 83.75) },
				{ browser: 'ego-lite', versions: '0.6.4.22 -> 0.6.4.23', ...result(44, 1, of(219, 220), of(220, 220), 41, 74.726) },
				{ browser: 'chrome', versions: '158.0.8127.37 -> 158.0.8127.107', ...result(44, 1, of(215, 220), of(215, 220), 44, 73.899) }
			],
			total: result(133, 2, of(659, 665), of(660, 665), 130, 78.165)
		}
	],
	routes: [
		{ route: 'Sonnet / Claude', modelName: 'Claude Sonnet 5.5', modelId: 'claude-sonnet-5-5', harness: 'claude', suite: 'addendum', reasoning: 'effort: high', ...result(15, 0, of(75, 75), of(75, 75), 15, 61.963), note: 'Each run used a fresh browser. Three runs needed script retries before the next task.' },
		{ route: 'Opus / Claude', modelName: 'Claude Opus 5.5', modelId: 'claude-opus-5-5', harness: 'claude', suite: 'frozen', reasoning: 'effort: high', ...result(15, 0, of(75, 75), of(75, 75), 14, 76.008), note: 'One run left out of timing due to an overlapping session.' },
		{ route: 'Hydrogen / Antigravity', modelName: 'Gemini 4 Hydrogen', modelId: 'gemini-4-hydrogen', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', ...result(15, 0, of(75, 75), of(75, 75), 15, 71.037), note: 'Fastest Antigravity setup; zero task failures across all 15 runs.' },
		{ route: 'Opus / Antigravity', modelName: 'Claude Opus 5.5', modelId: 'claude-opus-5-5', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', ...result(13, 2, of(65, 65), of(65, 65), 13, 128.816), note: '100% on completed runs. Two repetition-5 runs (Chrome, Ego Lite) did not run.' },
		{ route: 'Neon / Antigravity', modelName: 'Gemini 4 Neon', modelId: 'gemini-4-neon', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', ...result(15, 0, of(75, 75), of(75, 75), 15, 109.306), note: 'All 15 runs completed in order.' },
		{ route: 'Carbon / Antigravity', modelName: 'Gemini 4 Carbon', modelId: 'gemini-4-carbon', harness: 'antigravity', suite: 'frozen', reasoning: 'thought_level: high', ...result(15, 0, of(75, 75), of(75, 75), 15, 202.735), note: 'Zero task failures across all 15 runs; slowest setup overall.' },
		{ route: 'Mythos / Claude', modelName: 'Claude Mythos 5.2', modelId: 'claude-mythos-5-2', harness: 'claude', suite: 'frozen', reasoning: 'effort: high', ...result(15, 0, of(74, 75), of(75, 75), 15, 63.09), note: 'Only miss: one Ego Lite T3 that failed in order and passed when retried after T4.' },
		{ route: 'Astra / Codex', modelName: 'GPT 6.2 Astra', modelId: 'gpt-6.2-astra', harness: 'codex', suite: 'frozen', reasoning: 'reasoningEffort: high', ...result(15, 0, of(74, 75), of(74, 75), 15, 76.488), note: 'Reliable on Helium and Ego Lite; one Chrome T4 failure (element not found after 334.0 s).' },
		{ route: 'Sol / Codex', modelName: 'GPT 6.2 Sol', modelId: 'gpt-6.2-sol', harness: 'codex', suite: 'frozen', reasoning: 'reasoningEffort: high', ...result(15, 0, of(71, 75), of(71, 75), 13, 58.923), note: 'Four Chrome tasks failed across two runs (2/5 and 4/5). Two Ego Lite runs were excluded from timing.' }
	],
	misses: [
		{ browser: 'chrome', route: 'Sol / Codex', passed: of(2, 5), failedTasks: ['T1', 'T2a', 'T3'], note: 'Repetition 2' },
		{ browser: 'chrome', route: 'Sol / Codex', passed: of(4, 5), failedTasks: ['T2a'], note: 'Repetition 5' },
		{ browser: 'chrome', route: 'Astra / Codex', passed: of(4, 5), failedTasks: ['T4'], note: 'Repetition 3; element not found after 333.996 s' },
		{ browser: 'ego-lite', route: 'Mythos / Claude', passed: of(4, 5), failedTasks: ['T3'], note: 'Repetition 2; passed when retried out of order after T4' }
	],
	followUp: {
		dates: { start: '2026-12-08', end: '2026-12-09', timeZone: nz },
		braveCra: {
			rows: [
				{ browser: 'brave', versions: '158.1.100.59', ...fresh(24, of(118, 120), of(120, 120), 72.696) },
				{ browser: 'cra', versions: '0.1.67', ...fresh(24, of(117, 120), of(119, 120), 74.763) }
			],
			total: fresh(48, of(235, 240), of(239, 240), 74.537)
		},
		routes: [
			{ route: 'Sonnet / Claude', modelName: 'Claude Sonnet 5.5', strict: of(30, 30), withRetry: of(30, 30), medianTaskSumS: 63.168, brave: { strict: of(15, 15), medianTaskSumS: 60.679 }, cra: { strict: of(15, 15), medianTaskSumS: 65.657 } },
			{ route: 'Opus / Claude', modelName: 'Claude Opus 5.5', strict: of(30, 30), withRetry: of(30, 30), medianTaskSumS: 51.471, brave: { strict: of(15, 15), medianTaskSumS: 54.177 }, cra: { strict: of(15, 15), medianTaskSumS: 47.397 } },
			{ route: 'Hydrogen / Antigravity', modelName: 'Gemini 4 Hydrogen', strict: of(30, 30), withRetry: of(30, 30), medianTaskSumS: 62.27, brave: { strict: of(15, 15), medianTaskSumS: 60.647 }, cra: { strict: of(15, 15), medianTaskSumS: 63.893 } },
			{ route: 'Neon / Antigravity', modelName: 'Gemini 4 Neon', strict: of(30, 30), withRetry: of(30, 30), medianTaskSumS: 102.782, brave: { strict: of(15, 15), medianTaskSumS: 97.836 }, cra: { strict: of(15, 15), medianTaskSumS: 118.339 } },
			{ route: 'Carbon / Antigravity', modelName: 'Gemini 4 Carbon', strict: of(30, 30), withRetry: of(30, 30), medianTaskSumS: 165.983, brave: { strict: of(15, 15), medianTaskSumS: 140.117 }, cra: { strict: of(15, 15), medianTaskSumS: 190.52 } },
			{ route: 'Terra / Codex', modelName: 'GPT 6.1 Terra', strict: of(29, 30), withRetry: of(29, 30), medianTaskSumS: 68.97, brave: { strict: of(15, 15), medianTaskSumS: 69.928 }, cra: { strict: of(14, 15), medianTaskSumS: 56.449 } },
			{ route: 'Astra / Codex', modelName: 'GPT 6.2 Astra', strict: of(30, 30), withRetry: of(30, 30), medianTaskSumS: 84.504, brave: { strict: of(15, 15), medianTaskSumS: 65.694 }, cra: { strict: of(15, 15), medianTaskSumS: 94.543 } },
			{ route: 'Sol / Codex', modelName: 'GPT 6.2 Sol', strict: of(26, 30), withRetry: of(30, 30), medianTaskSumS: 75.268, brave: { strict: of(13, 15), medianTaskSumS: 97.531 }, cra: { strict: of(13, 15), medianTaskSumS: 74.608 } }
		],
		terra: {
			rows: [
				{ browser: 'brave', versions: '158.1.100.59', ...fresh(3, of(15, 15), of(15, 15), 69.928) },
				{ browser: 'cra', versions: '0.1.67', ...fresh(3, of(14, 15), of(14, 15), 56.449) },
				{ browser: 'ego-lite', versions: '0.6.4.28', ...fresh(3, of(14, 15), of(15, 15), 52.407) },
				{ browser: 'chrome', versions: '158.0.8127.108', ...fresh(3, of(13, 15), of(15, 15), 87.845) },
				{ browser: 'helium', versions: '0.22.5.1', ...fresh(3, of(12, 15), of(15, 15), 79.133) }
			],
			total: fresh(15, of(68, 75), of(74, 75), 73.687)
		},
		misses: [
			{ browser: 'cra', route: 'Terra / Codex', passed: of(4, 5), failedTasks: ['T2a'], note: 'Repetition 1; login target not found (only unrecovered miss across all 57 runs)' },
			{ browser: 'cra', route: 'Sol / Codex', passed: of(3, 5), failedTasks: ['T2a', 'T2b'], note: 'Repetition 1; both passed on out-of-order retry' },
			{ browser: 'brave', route: 'Sol / Codex', passed: of(4, 5), failedTasks: ['T2b'], note: 'Repetition 2; passed on out-of-order retry' },
			{ browser: 'brave', route: 'Sol / Codex', passed: of(4, 5), failedTasks: ['T2b'], note: 'Repetition 3; passed on out-of-order retry' },
			{ browser: 'chrome', route: 'Terra / Codex', passed: of(3, 5), failedTasks: ['T2a', 'T3'], note: 'Repetition 1; both passed on out-of-order retry' },
			{ browser: 'ego-lite', route: 'Terra / Codex', passed: of(4, 5), failedTasks: ['T2a'], note: 'Repetition 3; passed on out-of-order retry' },
			{ browser: 'helium', route: 'Terra / Codex', passed: of(4, 5), failedTasks: ['T2a'], note: 'Repetition 2; passed on out-of-order retry' },
			{ browser: 'helium', route: 'Terra / Codex', passed: of(3, 5), failedTasks: ['T2a', 'T3'], note: 'Repetition 3; both passed on out-of-order retry' }
		]
	},
	mcp: {
		sweep: {
			rows: [
				{ browser: 'helium', versions: '0.23.1.1', ...fresh(20, of(100, 100), of(100, 100), 62.704), first: first(81, 0, 19) },
				{ browser: 'chrome', versions: '159.0.8154.58', ...fresh(20, of(100, 100), of(100, 100), 71.38), first: first(88, 1, 11) },
				{ browser: 'ego-lite', versions: '0.6.4.33', ...fresh(20, of(98, 100), of(98, 100), 67.689), first: first(90, 2, 8) }
			],
			total: { ...fresh(60, of(298, 300), of(298, 300), 65.242), first: first(259, 3, 38) }
		},
		routes: [
			{ route: 'DeepSeek / OpenCode', modelName: 'DeepSeek V4.1 Flash', modelId: 'deepseek-v4.1-flash', harness: 'opencode', suite: 'mcp', reasoning: 'effort: high', ...fresh(15, of(75, 75), of(75, 75), 55.583), first: first(75, 0, 0), note: 'Every task passed on the first attempt with no unclear outcomes.' },
			{ route: 'Haiku / Claude', modelName: 'Claude Haiku 5.5', modelId: 'claude-haiku-5-5', harness: 'claude', suite: 'mcp', reasoning: 'effort: high', ...fresh(15, of(75, 75), of(75, 75), 57.502), first: first(52, 1, 22), note: '52/75 on the first attempt, with 22 unclear. Two runs stopped before any browser call to ask whether the benchmark request was genuine; both reruns passed every task.' },
			{ route: 'MiniMax / OpenCode', modelName: 'MiniMax M3.1 Flash', modelId: 'minimax-m3.1-flash', harness: 'opencode', suite: 'mcp', reasoning: 'effort: high', ...fresh(15, of(75, 75), of(75, 75), 89.023), first: first(74, 0, 1), note: '74/75 on the first attempt. One Helium run stalled for about 36 minutes on an extension window close, then recovered and passed every task.' },
			{ route: 'Luna / Codex', modelName: 'GPT 6 Luna', modelId: 'gpt-6-luna', harness: 'codex', suite: 'mcp', reasoning: 'reasoningEffort: high', ...fresh(15, of(73, 75), of(73, 75), 75.039), first: first(58, 2, 15), note: '58/75 on the first attempt. Both misses came from one Ego Lite run, and Luna moved on without retrying either task.' },
			{ route: 'GPT 6.3 Astra Low / Codex', modelName: 'GPT 6.3 Astra', modelId: 'gpt-6.3-astra', harness: 'codex', suite: 'mcp', reasoning: 'reasoningEffort: low', ...fresh(12, of(59, 60), of(60, 60), 50.541), first: first(52, 1, 7), note: 'Three runs per browser on Ardia, Brave, Chrome and Helium. First attempts included 52 confirmed passes, 7 unclear outcomes and one failure. Codex memory was enabled.' }
		],
		astraLow: {
			rows: [
				{ browser: 'helium', versions: '0.23.1.1', ...fresh(3, of(14, 15), of(15, 15), 31.838), first: first(13, 1, 1) },
				{ browser: 'ardia', versions: '0.2.49', ...fresh(3, of(15, 15), of(15, 15), 50.252), first: first(13, 0, 2) },
				{ browser: 'chrome', versions: '159.0.8154.58', ...fresh(3, of(15, 15), of(15, 15), 54.414), first: first(14, 0, 1) },
				{ browser: 'brave', versions: '1.100.59', ...fresh(3, of(15, 15), of(15, 15), 58.872), first: first(12, 0, 3) }
			],
			total: { ...fresh(12, of(59, 60), of(60, 60), 50.541), first: first(52, 1, 7) }
		},
		misses: [
			{ browser: 'helium', route: 'GPT 6.3 Astra Low / Codex', passed: of(4, 5), failedTasks: ['T2a'], note: 'Run 2 completed the login task on a later retry.' },
			{ browser: 'ego-lite', route: 'Luna / Codex', passed: of(3, 5), failedTasks: ['T1', 'T2a'], note: 'Repetition 1; T1 sent an invalid read parameter and T2a was blocked by its own click guard, with neither retried' }
		]
	},
	caveats: [
		'The Sonnet follow-up started a fresh browser for every run, while the main set kept each browser open across eight runs in a row.',
		'Two Opus / Antigravity runs hit quota: the third-party Anthropic quota on Antigravity ran out in repetition 5. Zero tasks were attempted, with no swap-in or paid overage.',
		'Task time adds the five individual task times and leaves out model thinking time between tasks. MCP task time adds each task window.',
		'Clean timing leaves out three runs: two with overlapping sessions and one whose time could only be approximated from its log.',
		'Ego Lite updated from 0.6.4.22 to 0.6.4.23 from repetition 3, and Chrome updated from 158.0.8127.37 to 158.0.8127.107 from repetition 4. Helium stayed on 0.22.5.1.'
	]
};

const pooledCli: readonly { readonly route: string; readonly strict: Fraction; readonly medianTaskSumS: number }[] = [
	{ route: 'Sonnet / Claude', strict: of(105, 105), medianTaskSumS: 61.963 },
	{ route: 'Opus / Claude', strict: of(105, 105), medianTaskSumS: 69.257 },
	{ route: 'Hydrogen / Antigravity', strict: of(105, 105), medianTaskSumS: 63.893 },
	{ route: 'Opus / Antigravity', strict: of(65, 65), medianTaskSumS: 128.816 },
	{ route: 'Neon / Antigravity', strict: of(105, 105), medianTaskSumS: 108.328 },
	{ route: 'Carbon / Antigravity', strict: of(105, 105), medianTaskSumS: 194.972 },
	{ route: 'Mythos / Claude', strict: of(74, 75), medianTaskSumS: 63.09 },
	{ route: 'Astra / Codex', strict: of(104, 105), medianTaskSumS: 76.488 },
	{ route: 'Sol / Codex', strict: of(97, 105), medianTaskSumS: 74.489 }
];

export interface CliSetup {
	readonly route: string;
	readonly harness: HarnessId;
	readonly exhausted: number;
	readonly strict: Fraction;
	readonly medianTaskSumS: number | null;
}

const terraSetup: CliSetup = { route: 'GPT 6.1 Terra / Codex', harness: 'codex', exhausted: 0, strict: stage2b.followUp.terra.total.strict, medianTaskSumS: stage2b.followUp.terra.total.medianTaskSumS };

export const cliSetups: readonly CliSetup[] = [
	...stage2b.routes.map(({ route, modelName, harness, exhausted, strict, medianTaskSumS }): CliSetup => {
		const pooled = pooledCli.find((row) => row.route === route);
		return {
			route: harness === 'codex' ? `${modelName} / Codex` : route,
			harness,
			exhausted,
			strict: pooled?.strict ?? strict,
			medianTaskSumS: pooled?.medianTaskSumS ?? medianTaskSumS
		};
	}),
	terraSetup
].sort((a, b) => (a.medianTaskSumS ?? Infinity) - (b.medianTaskSumS ?? Infinity));

const tp = (strict: number, withRetry: number): TaskPasses => ({ strict, withRetry });

export const stage4b: SameMacAgents = {
	id: 'stage-4b',
	title: 'Agents on the same Mac',
	status: 'partial',
	question: 'How do model-driven agents do when the browser, driver and agent all run on one Mac?',
	dates: { start: '2026-12-04', end: '2026-12-11', timeZone: nz },
	harnesses: { original: 'Original aeb18006', amended: 'Amended daa0e451' },
	drivers: [
		{ id: 'A', driver: 'playwright-cdp', driverName: 'Playwright library', driverVersion: '1.65.2', browser: 'Bundled Chromium', browserVersion: '159.0.8154.6', harness: 'amended', strict: of(50, 60), withRetry: of(56, 60), medianTaskSumS: 12.312, cleanTeardowns: of(8, 12), taskPasses: { T1: tp(8, 11), T2a: tp(9, 11), T2b: tp(10, 10), T3: tp(11, 12), T4: tp(12, 12) } },
		{ id: 'B', driver: 'playwright-mcp', driverName: 'Playwright MCP', driverVersion: '0.0.86', browser: 'WebKit', browserVersion: '27.2', harness: 'original', strict: of(46, 60), withRetry: of(46, 60), medianTaskSumS: 306.517, cleanTeardowns: of(12, 12), taskPasses: { T1: tp(12, 12), T2a: tp(12, 12), T2b: tp(10, 10), T3: tp(0, 0), T4: tp(12, 12) } },
		{ id: 'C', driver: 'agent-browser', driverName: 'agent-browser', driverVersion: '0.45.0', browser: 'Brave', browserVersion: '1.100.59', harness: 'amended', strict: of(48, 60), withRetry: of(58, 60), medianTaskSumS: 45.166, cleanTeardowns: of(10, 12), taskPasses: { T1: tp(8, 12), T2a: tp(9, 12), T2b: tp(9, 10), T3: tp(11, 12), T4: tp(11, 12) } },
		{ id: 'D', driver: 'browser-use', driverName: 'browser-use', driverVersion: '1.0.9', browser: 'Bundled Chromium', browserVersion: '159.0.8154.6', harness: 'amended', strict: of(29, 60), withRetry: of(51, 60), medianTaskSumS: 36.422, cleanTeardowns: of(7, 12), taskPasses: { T1: tp(7, 10), T2a: tp(2, 11), T2b: tp(9, 10), T3: tp(5, 9), T4: tp(6, 11) } }
	],
	models: [
		{ id: 'sonnet', model: 'Claude Sonnet 5.5', app: 'Claude Code', runs: of(12, 12), strict: of(47, 60), withRetry: of(57, 60), medianTaskSumS: 34.437, cleanTeardowns: of(5, 12) },
		{ id: 'mythos', model: 'Claude Mythos 5.2', app: 'Claude Code', runs: of(12, 12), strict: of(41, 60), withRetry: of(52, 60), medianTaskSumS: 32.559, cleanTeardowns: of(8, 12) },
		{ id: 'sol', model: 'GPT 6.2 Sol', app: 'Codex', runs: of(12, 12), strict: of(39, 60), withRetry: of(49, 60), medianTaskSumS: 83.474, cleanTeardowns: of(12, 12) },
		{ id: 'hydrogen', model: 'Gemini 4 Hydrogen', app: 'Antigravity', runs: of(12, 12), strict: of(46, 60), withRetry: of(53, 60), medianTaskSumS: 33.577, cleanTeardowns: of(12, 12) }
	],
	cells: [
		{ row: 'A', model: 'sonnet', strict: of(13, 15), withRetry: of(15, 15), medianTaskSumS: 12.46, teardownHolds: 3 },
		{ row: 'A', model: 'mythos', strict: of(13, 15), withRetry: of(13, 15), medianTaskSumS: 11.99, teardownHolds: 1 },
		{ row: 'A', model: 'sol', strict: of(9, 15), withRetry: of(13, 15), medianTaskSumS: 59.39, teardownHolds: 0 },
		{ row: 'A', model: 'hydrogen', strict: of(15, 15), withRetry: of(15, 15), medianTaskSumS: 9.159, teardownHolds: 0 },
		{ row: 'B', model: 'sonnet', strict: of(12, 15), withRetry: of(12, 15), medianTaskSumS: 469.765, teardownHolds: 0 },
		{ row: 'B', model: 'mythos', strict: of(12, 15), withRetry: of(12, 15), medianTaskSumS: 338.772, teardownHolds: 0 },
		{ row: 'B', model: 'sol', strict: of(12, 15), withRetry: of(12, 15), medianTaskSumS: 181.52, teardownHolds: 0 },
		{ row: 'B', model: 'hydrogen', strict: of(10, 15), withRetry: of(10, 15), medianTaskSumS: 289.239, teardownHolds: 0 },
		{ row: 'C', model: 'sonnet', strict: of(13, 15), withRetry: of(15, 15), medianTaskSumS: 30.874, teardownHolds: 1 },
		{ row: 'C', model: 'mythos', strict: of(7, 15), withRetry: of(14, 15), medianTaskSumS: 40, teardownHolds: 1 },
		{ row: 'C', model: 'sol', strict: of(14, 15), withRetry: of(15, 15), medianTaskSumS: 76.569, teardownHolds: 0 },
		{ row: 'C', model: 'hydrogen', strict: of(14, 15), withRetry: of(14, 15), medianTaskSumS: 50.424, teardownHolds: 0 },
		{ row: 'D', model: 'sonnet', strict: of(9, 15), withRetry: of(15, 15), medianTaskSumS: 40.679, teardownHolds: 3 },
		{ row: 'D', model: 'mythos', strict: of(9, 15), withRetry: of(13, 15), medianTaskSumS: 15.347, teardownHolds: 2 },
		{ row: 'D', model: 'sol', strict: of(4, 15), withRetry: of(9, 15), medianTaskSumS: 100.227, teardownHolds: 0 },
		{ row: 'D', model: 'hydrogen', strict: of(7, 15), withRetry: of(14, 15), medianTaskSumS: 31.051, teardownHolds: 0 }
	],
	total: { strict: of(173, 240), withRetry: of(211, 240), medianTaskSumS: 51.031 },
	holds: [
		{ id: 'workspace-shell', label: 'Shell still in folder', runs: 6, where: 'Playwright library: Mythos run 3. agent-browser: Sonnet and Mythos run 1. browser-use: Mythos runs 2 and 3, Sonnet run 3.', outcome: 'Browser and scope fully removed. Scored.' },
		{ id: 'empty-scope', label: 'Empty scope folder', runs: 5, where: 'Playwright library: Sonnet runs 1 to 3. browser-use: Sonnet runs 1 and 2.', outcome: 'No live processes or open files. Folder removed and a clean check passed before the next run. Scored.' }
	],
	skyvern: {
		version: '1.0.58',
		browser: 'Chrome 158.0.8127.108',
		rows: [
			{ id: 'skyvern-sonnet', model: 'Claude Sonnet 5.5', where: 'Cloud', effort: 'low', runs: of(5, 5), passed: of(10, 25), medianTaskSumS: 90.995, modelCalls: 61 },
			{ id: 'skyvern-sol', model: 'GPT 6.2 Sol', where: 'Cloud', effort: 'low', runs: of(5, 5), passed: of(10, 25), medianTaskSumS: 92.446, modelCalls: 57 }
		]
	},
	caveats: ['Playwright MCP on WebKit failed T3 in all 12 runs, and those T3 attempts take most of its task time.']
};
