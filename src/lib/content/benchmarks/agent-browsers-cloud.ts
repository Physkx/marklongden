import type { Fraction, RunDates, StageBase } from './agent-browsers.js';

export type CloudLaneKind =
	| 'Local Baseline'
	| 'Local Subagent'
	| 'Cloud VM'
	| 'SDK + Cloud API';

export interface CloudExecutionRow {
	readonly id: string;
	readonly name: string;
	readonly lane: CloudLaneKind;
	readonly passed: Fraction;
	readonly coldBootMs: number | null;
	readonly rttMs: number | null;
	readonly taskSeriesS: number | null;
	readonly persistenceAndIo: string;
	readonly persistenceNote?: number;
	readonly botAndLiveView: string;
	readonly botNote?: number;
	readonly color: string;
}

export interface ExtractionApiRow {
	readonly id: string;
	readonly name: string;
	readonly endpoint: string;
	readonly passed: Fraction;
	readonly readSeriesS: number;
	readonly t1S: number;
	readonly t3S: number;
	readonly c12PdfS: number;
	readonly tokensMedian: number;
	readonly tokenUnit: string;
	readonly rateLimitNote: string;
	readonly noteRef?: number;
	readonly color: string;
}

export interface LiveVaultAuthRow {
	readonly id: string;
	readonly name: string;
	readonly channel: string;
	readonly decoySummary: string;
	readonly fillOrFlowMedianS: number;
	readonly endToEndMedianS: number;
	readonly secretMatches: number;
	readonly cloudflareOutcome: string;
	readonly noteRef: number;
	readonly color: string;
}

export interface CloudLanesStage extends StageBase {
	readonly dates: RunDates;
	readonly repetitions: string;
	readonly executionRows: readonly CloudExecutionRow[];
	readonly extractionRows: readonly ExtractionApiRow[];
	readonly liveVaultRows: readonly LiveVaultAuthRow[];
	readonly footnotes: readonly string[];
}

const of = (passed: number, total: number): Fraction => ({ passed, total });

export const cloudLanes: CloudLanesStage = {
	id: 'cloud-apis',
	title: 'Cloud microVMs, Stagehand v3 SDK, and extraction APIs',
	status: 'partial',
	question: 'How do cloud browsers, SDKs and extraction APIs compare with local browsers?',
	dates: { start: '2026-12-07', end: '2026-12-08', timeZone: 'Pacific/Auckland' },
	repetitions: 'One warm-up and five measured runs per route, with three measured runs for Aside exec.',
	caveats: [
		'The read-only APIs used the release year, headline and PDF tasks. Their times measure response header arrival.',
		'The five core task times exclude startup, teardown and the time between actions on separate tasks.'
	],
	executionRows: [
		{
			id: 'playwright-cdp-local-ref',
			name: 'Playwright CDP (local Chrome)',
			lane: 'Local Baseline',
			passed: of(25, 25),
			coldBootMs: 270.2,
			rttMs: null,
			taskSeriesS: 6.355,
			persistenceAndIo: '5/5 local restarts, local I/O',
			persistenceNote: 1,
			botAndLiveView: 'Bot unprobed, native window',
			botNote: 1,
			color: 'var(--driver-playwright-cdp)'
		},
		{
			id: 'safaridriver-local-safari',
			name: 'Safari 27.2 (local safaridriver)',
			lane: 'Local Baseline',
			passed: of(25, 25),
			coldBootMs: 626.0,
			rttMs: null,
			taskSeriesS: 6.991,
			persistenceAndIo: '0/5 restarts, 0/3 uploads and downloads',
			persistenceNote: 1,
			botAndLiveView: 'Robot flagged, native window',
			color: 'var(--driver-safaridriver)'
		},
		{
			id: 'aside-exec-local',
			name: 'Aside 2.0 exec (built-in subagent)',
			lane: 'Local Subagent',
			passed: of(15, 15),
			coldBootMs: null,
			rttMs: null,
			taskSeriesS: null,
			persistenceAndIo: '5/5 S1 local, 3/3 BSK C08 & C09',
			persistenceNote: 6,
			botAndLiveView: 'Normal scan, 5/5 T5 BSK*',
			botNote: 6,
			color: 'var(--driver-aside-exec)'
		},
		{
			id: 'kernel-cloud-headless',
			name: 'Kernel Cloud (headless microVM)',
			lane: 'Cloud VM',
			passed: of(25, 25),
			coldBootMs: 440.3,
			rttMs: 205.2,
			taskSeriesS: 34.704,
			persistenceAndIo: '5/5 cloud profile, upload passed',
			persistenceNote: 2,
			botAndLiveView: 'Normal scan, 0/1 Cloudflare challenge, LiveURL',
			botNote: 2,
			color: 'var(--driver-kernel-cloud)'
		},
		{
			id: 'stagehand-v3-sol',
			name: 'Stagehand v3 SDK + GPT 6.2 Sol',
			lane: 'SDK + Cloud API',
			passed: of(20, 25),
			coldBootMs: 345.2,
			rttMs: null,
			taskSeriesS: 44.149,
			persistenceAndIo: 'Local 0700 + %var% act',
			persistenceNote: 3,
			botAndLiveView: 'Bot & live view unprobed',
			botNote: 3,
			color: 'var(--driver-stagehand-sdk)'
		}
	],
	extractionRows: [
		{
			id: 'jina-reader-free',
			name: 'Jina Reader',
			endpoint: 'GET /<url> (Reader API)',
			passed: of(15, 15),
			readSeriesS: 4.420,
			t1S: 1.151,
			t3S: 3.141,
			c12PdfS: 0.383,
			tokensMedian: 56632,
			tokenUnit: 'usage',
			rateLimitNote: '20 RPM free (3.1 s paced)',
			noteRef: 4,
			color: 'var(--driver-jina-reader)'
		},
		{
			id: 'firecrawl-paced-v2',
			name: 'Firecrawl (uncached paced v2)',
			endpoint: 'POST /v1/scrape (maxAge=0)',
			passed: of(15, 15),
			readSeriesS: 11.585,
			t1S: 1.082,
			t3S: 8.203,
			c12PdfS: 0.919,
			tokensMedian: 110797,
			tokenUnit: 'est*',
			rateLimitNote: '10 RPM free (6.5 s paced)',
			noteRef: 4,
			color: 'var(--driver-firecrawl)'
		},
		{
			id: 'firecrawl-unpaced-v1',
			name: 'Firecrawl (unpaced burst v1)',
			endpoint: 'POST /v1/scrape (default v1)',
			passed: of(4, 15),
			readSeriesS: 0.712,
			t1S: 0.231,
			t3S: 0.231,
			c12PdfS: 0.232,
			tokensMedian: 0,
			tokenUnit: 'est*',
			rateLimitNote: 'Rate limited during the second measured run',
			noteRef: 4,
			color: 'var(--chart-muted)'
		}
	],
	liveVaultRows: [
		{
			id: 'bsk-autofill-live-1p',
			name: 'BrowserSkill 0.6.0 + bsk-autofill',
			channel: '1Password op -> bsk mcp stdio (remote Helium)',
			decoySummary: '15/15 refused',
			fillOrFlowMedianS: 22.977,
			endToEndMedianS: 24.205,
			secretMatches: 0,
			cloudflareOutcome: 'Fill pass (23.29 s), stayed /login',
			noteRef: 5,
			color: 'var(--driver-bsk-mcp)'
		},
		{
			id: 'kernel-1p-managed-auth',
			name: 'Kernel Cloud + 1Password Managed Auth',
			channel: '1password provider (--no-save-credentials)',
			decoySummary: '2/3 failed, 1 pending*',
			fillOrFlowMedianS: 27.23,
			endToEndMedianS: 34.278,
			secretMatches: 0,
			cloudflareOutcome: 'AUTHENTICATED (44.68 s)',
			noteRef: 5,
			color: 'var(--driver-kernel-cloud)'
		}
	],
	footnotes: [
		'*1 Local startup and profile restoration were measured separately.',
		'*2 Kernel startup measures time to the first response headers. The cloud profile and file checks used a headless microVM.',
		'*3 Stagehand startup measures SDK initialisation. The headline failed in all five trials.',
		'*4 API times sum the three retained tasks per run before taking the median, excluding pacing. Jina reports usage. Firecrawl estimates use response bytes divided by four.',
		'*5 Each vault route used five measured demo logins and one separate Cloudflare sign-in check.',
		'*6 Aside exec supplied an overall duration only. The file and challenge checks used BrowserSkill Local.'
	]
};
