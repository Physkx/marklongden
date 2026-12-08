import type { Fraction, RunDates, StageBase } from './agent-browsers.js';

export type CloudLaneKind =
	| 'Local Baseline'
	| 'Local Subagent'
	| 'Cloud VM'
	| 'SDK + Cloud API'
	| 'SDK + Local LLM';

export interface CloudExecutionRow {
	readonly id: string;
	readonly name: string;
	readonly lane: CloudLaneKind;
	readonly passed: Fraction;
	readonly coldBootMs: number | null;
	readonly rttMs: number | null;
	readonly taskSeriesS: number;
	readonly wholeRunS: number;
	readonly tokensMedian: number | null;
	readonly tokenUnit: string;
	readonly completionTokensMedian?: number;
	readonly usdPer100Runs: number | null;
	readonly modelledRunSpendUsd: number | null;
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
	readonly t0S: number;
	readonly t1S: number;
	readonly t3S: number;
	readonly c12PdfS: number;
	readonly tokensMedian: number;
	readonly tokenUnit: string;
	readonly usdPer100Batteries: number;
	readonly rateLimitNote: string;
	readonly noteRef?: number;
	readonly color: string;
}

export interface CloudHoldRow {
	readonly id: string;
	readonly name: string;
	readonly lane: string;
	readonly statusLabel: string;
	readonly reason: string;
}

export interface LiveVaultAuthRow {
	readonly id: string;
	readonly name: string;
	readonly channel: string;
	readonly herokuPassed: Fraction;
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
	readonly holds: readonly CloudHoldRow[];
	readonly footnotes: readonly string[];
}

const of = (passed: number, total: number): Fraction => ({ passed, total });

export const cloudLanes: CloudLanesStage = {
	id: 'cloud-apis',
	title: 'Cloud microVMs, Stagehand v3 SDK, and extraction APIs',
	status: 'partial',
	question:
		'How do hosted cloud microVMs, model-driven SDK primitives, and stateless Markdown/PDF readers trade speed, pass rate, and cost against local browsers?',
	dates: { start: '2026-12-07', end: '2026-12-08', timeZone: 'Pacific/Auckland' },
	repetitions:
		'1 warm-up plus 5 measured batteries per active route (1 warm-up plus 3 measured autonomous batteries on Aside 2.0 exec, ordinary tasks for browsers and SDKs, read and PDF tasks for extraction APIs, and live 1Password autofill on Herokuapp Demo plus 1 Cloudflare SaaS probe), plus 5 cold microVM profile-persistence reboots on Kernel.',
	caveats: [
		'Local reference rows draw from the Mac mini Stage 3b seven-task suite (with Chrome\'s 270.2 ms cold start and 5/5 profile persistence drawn from the local sign-in fixture, and Safari\'s 626 ms cold start drawn from Stage 3b alongside its S1 and coverage receipts) using each harness\'s page title to TodoMVC checks (on headline, Safari checked for eight non-empty h2 strings while Kernel waited for eight h2 nodes before reading a >=20-character headline) and whole-run boundaries (Chrome 14.142 s stops at last task close before 0.304 s teardown*, whereas Safari 13.965 s, Kernel 49.599 s, and Stagehand 66.275 s / 258.29 s include session, VM, or SDK close), while Kernel Cloud microVMs ran in a cloud region across a 205.2 ms trans-Pacific CDP WebSocket.',
		'Firecrawl and Jina Reader were scored strictly on the four read and PDF tasks per the Phase 2 plan rather than interactive login or TodoMVC tasks, with read-series timings measuring HTTP response-header arrival (fetch() resolution) before reading and validating the JSON body.',
		'Commercial cloud sandboxes without provisioned sandbox API keys and Linux Docker lanes gated by /var/run/docker.sock group membership are recorded in the holds table (*).'
	],
	executionRows: [
		{
			id: 'playwright-cdp-local-ref',
			name: 'Playwright CDP (local Chrome)',
			lane: 'Local Baseline',
			passed: of(35, 35),
			coldBootMs: 270.2,
			rttMs: null,
			taskSeriesS: 11.961,
			wholeRunS: 14.142,
			tokensMedian: 4717,
			tokenUnit: 'est*',
			usdPer100Runs: 0,
			modelledRunSpendUsd: 0,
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
			passed: of(35, 35),
			coldBootMs: 626.0,
			rttMs: null,
			taskSeriesS: 12.845,
			wholeRunS: 13.965,
			tokensMedian: 862,
			tokenUnit: 'est*',
			usdPer100Runs: 0,
			modelledRunSpendUsd: 0,
			persistenceAndIo: '0/5 restarts, 0/3 uploads and downloads',
			persistenceNote: 1,
			botAndLiveView: 'Robot flagged, native window',
			color: 'var(--driver-safaridriver)'
		},
		{
			id: 'aside-exec-local',
			name: 'Aside 2.0 exec (built-in subagent)',
			lane: 'Local Subagent',
			passed: of(21, 21),
			coldBootMs: null,
			rttMs: null,
			taskSeriesS: 34.295,
			wholeRunS: 34.295,
			tokensMedian: null,
			tokenUnit: 'unreported*',
			usdPer100Runs: null,
			modelledRunSpendUsd: null,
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
			passed: of(35, 35),
			coldBootMs: 440.3,
			rttMs: 205.2,
			taskSeriesS: 44.823,
			wholeRunS: 49.599,
			tokensMedian: 66,
			tokenUnit: 'est*',
			usdPer100Runs: 0.0827,
			modelledRunSpendUsd: 0.00561,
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
			passed: of(25, 35),
			coldBootMs: 345.2,
			rttMs: null,
			taskSeriesS: 65.991,
			wholeRunS: 66.275,
			tokensMedian: 59172,
			tokenUnit: 'prompt',
			completionTokensMedian: 468,
			usdPer100Runs: 14.5,
			modelledRunSpendUsd: 0.8957,
			persistenceAndIo: 'Local 0700 + %var% act',
			persistenceNote: 3,
			botAndLiveView: 'Bot & live view unprobed',
			botNote: 3,
			color: 'var(--driver-stagehand-sdk)'
		},
		{
			id: 'stagehand-v3-qwen',
			name: 'Stagehand v3 SDK + local Qwen3.8',
			lane: 'SDK + Local LLM',
			passed: of(18, 35),
			coldBootMs: 345.3,
			rttMs: null,
			taskSeriesS: 257.925,
			wholeRunS: 258.29,
			tokensMedian: 64784,
			tokenUnit: 'prompt',
			completionTokensMedian: 9866,
			usdPer100Runs: 0,
			modelledRunSpendUsd: 0,
			persistenceAndIo: 'Local 0700 + %var% act',
			persistenceNote: 3,
			botAndLiveView: 'Bot & live view unprobed',
			botNote: 3,
			color: 'var(--driver-stagehand-browse)'
		}
	],
	extractionRows: [
		{
			id: 'jina-reader-free',
			name: 'Jina Reader',
			endpoint: 'GET /<url> (Reader API)',
			passed: of(20, 20),
			readSeriesS: 4.709,
			t0S: 0.303,
			t1S: 1.151,
			t3S: 3.141,
			c12PdfS: 0.383,
			tokensMedian: 56660,
			tokenUnit: 'usage',
			usdPer100Batteries: 0,
			rateLimitNote: '20 RPM free (3.1 s paced)',
			noteRef: 4,
			color: 'var(--driver-jina-reader)'
		},
		{
			id: 'firecrawl-paced-v2',
			name: 'Firecrawl (uncached paced v2)',
			endpoint: 'POST /v1/scrape (maxAge=0)',
			passed: of(20, 20),
			readSeriesS: 12.924,
			t0S: 1.343,
			t1S: 1.082,
			t3S: 8.203,
			c12PdfS: 0.919,
			tokensMedian: 111132,
			tokenUnit: 'est*',
			usdPer100Batteries: 2.13,
			rateLimitNote: '10 RPM free (6.5 s paced)',
			noteRef: 4,
			color: 'var(--driver-firecrawl)'
		},
		{
			id: 'firecrawl-unpaced-v1',
			name: 'Firecrawl (unpaced burst v1)',
			endpoint: 'POST /v1/scrape (default v1)',
			passed: of(6, 20),
			readSeriesS: 0.942,
			t0S: 0.233,
			t1S: 0.231,
			t3S: 0.231,
			c12PdfS: 0.232,
			tokensMedian: 0,
			tokenUnit: 'est*',
			usdPer100Batteries: 2.13,
			rateLimitNote: 'Scrapes 11 to 24 failed (0 B)',
			noteRef: 4,
			color: 'var(--chart-muted)'
		}
	],
	liveVaultRows: [
		{
			id: 'bsk-autofill-live-1p',
			name: 'BrowserSkill 0.6.0 + bsk-autofill',
			channel: '1Password op -> bsk mcp stdio (remote Helium)',
			herokuPassed: of(5, 5),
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
			herokuPassed: of(5, 5),
			decoySummary: '2/3 failed, 1 pending*',
			fillOrFlowMedianS: 27.23,
			endToEndMedianS: 34.278,
			secretMatches: 0,
			cloudflareOutcome: 'AUTHENTICATED (44.68 s)',
			noteRef: 5,
			color: 'var(--driver-kernel-cloud)'
		}
	],
	holds: [
		{
			id: 'self-hosted-docker',
			name: 'Steel / Browserless OSS / kernel-images',
			lane: 'Self-Hosted Docker',
			statusLabel: 'Docker group gate',
			reason:
				'docker.service (CLI 29.10.1, Compose v5.8.1 installed) is active on the Linux driver host, but the unprivileged benchmark user is not in the docker group (/var/run/docker.sock permission denied) and no rootless socket is present.'
		},
		{
			id: 'commercial-cloud-browsers',
			name: 'Browserbase / Browser Use Cloud / Hyperbrowser',
			lane: 'Cloud Browsers',
			statusLabel: 'No sandbox key',
			reason:
				'Sandbox API credentials (BROWSERBASE, BROWSER_USE, HYPERBROWSER) were absent from the routine 1Password vaults during the readiness check.'
		},
		{
			id: 'cloud-desktop-vms',
			name: 'E2B Desktop / Boat (@boatdotdev)',
			lane: 'Cloud Desktops',
			statusLabel: 'No sandbox key',
			reason:
				'Sandbox API credentials (E2B, BOAT) were absent from the routine 1Password vaults during the readiness check, and the Phase 2 plan caps Lane cloud VM spend at $10.'
		},
		{
			id: 'omp-browser-relay',
			name: 'OMP Browser Relay 19.4.3',
			lane: 'Extension Relay',
			statusLabel: 'Interactive omp only',
			reason:
				'Held because only an interactive model-driven omp agent session can drive it, leaving no unattended scripted harness route.'
		}
	],
	footnotes: [
		'*1 Local Playwright CDP Chrome figures combine the Stage 3b seven-task run (11.961 s task series, 14.142 s whole run through last task close including a 1.580 s attached idle sample with 0.304 s teardown timed separately*, 4,717 estimated tokens at bytes/4*, local loopback RTT and Stage 3b bot checks unprobed*) with the S0 and S1 local suite (270.2 ms cold start, 5/5 golden-profile survival). Safari 27.2 safaridriver passed 35/35 in 12.845 s (13.965 s whole run including session.close(), 626 ms cold start, 862 estimated W3C JSON tokens at bytes/4*, local loopback RTT unprobed*) and 30/42 across C01 to C14 (10/14 per run, with upload passing 0/3 and failing 3/3, download classified unsupported* after checking for a download link, C11 navigator.permissions reporting prompt, and PDF failing DOM PDF text extraction while a separate viewport screenshot captured 136,235 B). Modelled USD / 100 figures project 100 batteries at documented list pricing* (scaling measured per-battery duration on Kernel Cloud and the median of per-battery token costs on Stagehand Sol, and pricing 400 scrapes at 1 credit per scrape on Firecrawl Hobby list* while unpaced v1 billed 10 credits across 24 attempts).',
		'*2 Kernel Cloud headless microVMs ($0.06/hr documented list rate*, $0.0827 modelled per 100 seven-task runs*, $0.00561 modelled free credit across the main suite*, 440.3 ms POST /browsers fetch() header response* before res.json() plus 1,269.5 ms median connectOverCDP, 66 estimated tokens from extracted task-check bytes/4 rather than raw CDP wire frames) passed remote file upload (37 B) and 5/5 S1 cloud /profiles cold-VM reboots on example.com (cookie, localStorage, and IndexedDB all survived; third-party SaaS new-device 2FA trust across fresh VMs not yet tested, 2,217.6 ms warm-profile POST /browsers fetch() header median*, 0 leftover VMs or profiles), while the Playwright download was cancelled. Sannysoft reported 0 failures and BrowserScan reported Normal, a single passive Cloudflare Turnstile check held on datacentre egress*, and a headful POST /browsers request resolved response headers in 575.9 ms before res.json() read the browser_live_view_url field*.',
		'*3 Stagehand v3 SDK (3.7.4) ran locally against headless Chrome 158.0.8127.108 (Start / POST column shows sh.init() at 345.2 ms and 345.3 ms, with loopback CDP RTT, file I/O, bot checks, and live view unprobed*) using selfHeal=false, serverCache=false, a fresh 0o700 cacheDir per battery (isolating local action caching between batteries while allowing within-battery local action caching), and %variable% substitution on demo login. Token figures show SDK-wide battery prompt totals (59,172 median on GPT 6.2 Sol at low reasoning effort, including 5,593 median provider-cached input tokens across 4 of 5 runs with hits, plus 468 completion tokens and $0.8957 modelled spend across 6 runs* or $14.50/100 modelled* at $2.50/M uncached input, $0.625/M cached input, and $15/M output, and 64,784 median on local Qwen3.8 Flash Next including 2,487 median provider-cached input tokens across 5 of 5 runs, plus 9,866 completion tokens including 9,464 median reasoning tokens at $0). GPT 6.2 Sol passed page title, release year, demo login, dropdown, and TodoMVC across all 5/5 runs while missing dynamic text and headline. Local Qwen3.8 Flash Next passed 18/35 (page title and release year 5/5, dropdown and dynamic text 3/5, demo login and headline 1/5, TodoMVC 0/5 measured after passing warm-up) with 35 s act timeouts on multi-step calls.',
		'*4 Inter-request rate-limit pacing (3.1 s on Jina Reader documented 20 RPM free tier* and 6.5 s on Firecrawl v2 documented 10 RPM free tier*) is excluded from task wall time, and successful-request timings stop when fetch() resolves before awaiting and validating the JSON body. Jina Reader reports API usage.tokens counts (56,660 median, 49,404 bytes/4*). Firecrawl Hobby list pricing* ($16 for 3,000 credits) models $0.53 per 100 single scrapes* or $2.13 per 100 four-task read batteries* ($0 out-of-pocket on free credits). In unpaced Firecrawl v1 (0 s pause, default settings without maxAge=0, HTTP status and cache-hit status unrecorded), scrapes 1 to 10 passed 10/10 (1.644 s in single default-settings run r01) while scrapes 11 to 24 failed with 0-byte markdown (10 total credits consumed across the 24-scrape batch, 0.942 s five-run median, and 0.924 s median across failed runs r03 to r05, consistent with the documented 10 scrapes/min free-tier limit*).',
		'*5 Live 1Password kernel-browser vault sign-in suite (1 warm-up plus 5 measured batteries on the-internet.herokuapp.com/login plus 1 dash.cloudflare.com/login SaaS probe). On remote Helium 158 (BrowserSkill 0.6.0 with --no-focus plus bsk-autofill over bsk mcp stdio), all 5/5 Herokuapp runs logged into /secure and logged out cleanly (51.5 ms session start, 22.977 s blind fill median, 24.205 s cold sign-in median, 48.8 ms teardown), refused all 15/15 measured phishing decoys (target_missing on example.com h1, origin_mismatch on httpbin.org, and fill_failed precondition_failed on #username type=text password downgrade), emitted 0 demo-credential matches in bsk-autofill or bsk action/read stdout (while 90 matches in bsk cooperate sync VOM came from the public instructional copy printed on the-internet.herokuapp.com/login itself), and on Cloudflare refused 2/2 example.com decoys, blind-filled username and password in 23.29 s (23,294.9 ms, 309 B stdout, 0 email-pattern or demo-sentinel matches in bsk-autofill stdout/stderr, with the live Cloudflare password unprobed as a literal sentinel*), and stayed at /login after clicking submit once with no Turnstile widget encountered*. On Kernel Cloud 1Password Managed Auth (@onkernel/cli 0.55.0, provider 1password, --no-save-credentials, --captcha-solver=false, --proxy-mode=direct, default skillMode enabled), all 5/5 Herokuapp runs reached AUTHENTICATED (27.230 s login-flow median, 34.278 s end-to-end including 1.5 s profile-flush settle, 2,213.9 ms POST /browsers header response*, 1,311.6 ms connectOverCDP, and 988.0 ms /secure check in a separate headless microVM, 0 demo-credential matches across sampled Managed Auth status fields and /secure check output, 0 saved Kernel credentials), 0/3 unlisted decoy domains reached AUTHENTICATED (example.com and httpbin.org ended FAILED, while news.ycombinator.com remained NEEDS_AUTH / IN_PROGRESS when polling ended at 38.386 s, counted under decoyChecks.refused by the harness\'s status !== AUTHENTICATED check*), and the Cloudflare probe reached AUTHENTICATED (flowStatus=SUCCESS) in 44.683 s without CAPTCHA solving (post-login dashboard visit unprobed*, 0 leftover VMs, profiles, or auth connections).',
		'*6 Aside 2.0.2649.138 built-in subagent (aside exec, CLI 1.26.1126.1735) ran 1 warm-up (32.319 s) plus 3 measured autonomous seven-task runs (40.000 s, 34.295 s, and 32.558 s) against an empty dedicated agent profile in an already-open Aside instance (start-up and loopback RTT unprobed*), sweeping 21/21 tasks in 34.295 s median before archiving each session. Provider token counts and per-run model billing are omitted by aside exec --json (0 B stderr, cost and token usage unreported*). Profile persistence (5/5 across full-HOME, in-place, and profile-only restarts), local upload and download (3/3 each), Normal BrowserScan, and 5/5 Cloudflare clearances (normal-session fallback) come from the companion Aside 2.0.2649.138 signed-in and temporary BrowserSkill 0.6.0 Local runs.'
	]
};
