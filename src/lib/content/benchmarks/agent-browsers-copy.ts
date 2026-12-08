export const agentBrowsersCopy = {
	seo: {
		title: 'Browser Automation Benchmarks | Mark Longden',
		description:
			'19 browsers (18 measured), 33 drivers and SDKs, 2 desktop tools and 10 models tested for AI agents on macOS, including 18-browser scripting, 57-receipt Cra/Brave and GPT 6.1 Terra model follow-ups, 1Password blind login, Chromium CVE patch gaps, Safe Browsing, and Speedometer 3.1.'
	},
	hero: {
		eyebrow: 'macOS results | Linux & Windows in progress',
		title: 'Browser Automation Benchmarks',
		summary: 'Which browser should you give to your AI agents?'
	},
	summary: {
		notableMentions: [
			"Notable mentions: Ardia is a fast all-rounder that is improving rapidly, and Kernel is a strong pick when CAPTCHA solving and blind 1Password injection matter. Aside 2.0's built-in subagent swept 21/21 tasks in 34.3 seconds, outperforming dedicated agent frameworks like Stagehand v3 (25/35 in 66 seconds) and Skyvern (20/35). Meanwhile, Ego Lite passed 307/308 model tasks but silently symlinked agent skills into local folders on launch and failed all five signed-in profile restarts, Helium led on privacy while scoring low on security, and Chrome accounted for 6 of the 7 model-run failures.",
			'On the driver side, the Playwright library is the fastest option, though it lacks higher-level capabilities that you have to build yourself. BrowserSkill MCP cut response payloads by 15x to 28x compared with BrowserSkill CLI, shrinking ~90k-token runs to ~3.4k tokens while running faster too. If an agent only needs to read pages or PDFs without clicking, Jina Reader swept all 20 read tasks in 4.7 seconds for free, beating every full browser.',
			'For stealth and hygiene, standard CDP, Playwright, and MCP launches failed all 69 passive Cloudflare checks and were flagged as robots on every BrowserScan check, whereas BrowserSkill cleared them cleanly. Built-in ad blockers help agents as much as humans, cutting weather-page responses from 200 on Chrome down to 41 on Helium and 10 on Ardia. Finally, raw CDP and BiDi target listings exposed tabs from separate contexts on all 15 CDP Chromium browsers and Zen (with Yab\'s Unix socket the lone persistent exception), so profile separation still matters when mixing personal and agent browsing.'
		],
		recommendationsHeading: 'Recommendations',
		recommendations: [
			{ text: 'For traditional browsing, I recommend ' },
			{ text: 'Brave', emphasis: 'pick' },
			{ text: ' or ' },
			{ text: 'Firefox', emphasis: 'pick' },
			{ text: '. For an agentic browser, I recommend ' },
			{ text: 'Aside', emphasis: 'pick' },
			{ text: ' or ' },
			{ text: 'Cra', emphasis: 'pick' },
			{ text: '. Both have built-in MCP and command-line tools, and Cra used the least memory at idle: ' },
			{ text: '627MB', emphasis: 'metric' },
			{ text: '. ' },
			{ text: 'Vercel agent-browser', emphasis: 'pick' },
			{ text: ' was the standout local driver, with ' },
			{ text: 'Tencent BrowserSkill', emphasis: 'pick' },
			{ text: ' the most capable for shared/remote browsing. ' },
			{ text: 'Sonnet 5.5', emphasis: 'pick' },
			{ text: ' scored as the best LLM for driving your browser out of the models tested so far, with ' },
			{ text: 'GPT 6.2 Terra & Sol', emphasis: 'pick' },
			{ text: ' close behind.' }
		] as readonly { readonly text: string; readonly emphasis?: 'pick' | 'metric' }[]
	},
	memory: {
		heading: 'Memory use',
		safariNote: 'Safari reports the maximum across five runs with two snapshots per run. Each snapshot sums safaridriver, its children and Safari/WebKit processes.',
		question: 'How much RAM do browsers and their drivers use at idle and during a run?',
		findings: [
			'Cra 0.1.67 had the lowest median idle memory in Stage 0 at 627 MiB across 5 processes (105.9 MiB settled macOS phys_footprint, 660.4 MiB attached-idle and 1,184.0 MiB peak on Playwright CDP, 605.9 MiB warm S1), followed closely by Crest 0.12.0 at 648 MiB across 4 processes (181.9 MiB 60 s phys_footprint and 1,118.2 MiB lowest Playwright CDP peak RSS) and Ardia (809 MiB in Stage 0, 708.2 MiB on about:blank in S0, and 857.7 MiB on its GPUI Start page in 0.2.51-nightly.3). Backfilled 60 s Stage 0 runs placed Aside at 462.3 MiB phys_footprint (1,039 MiB idle RSS), Vivaldi at 672.8 MiB (1,433 MiB RSS), and Zen at 877.0 MiB (2,983 MiB RSS).',
			'On scripted core tasks across 17 sampled browsers, peak process RSS ranged from 1,118 MiB on Crest and 1,184 MiB on Safari over direct protocol drivers (and 2,298 MiB on Brave to 2,447 MiB on Helium in BrowserSkill Remote) up to 5,268 MiB on Vivaldi, 5,475 MiB on Opera, and 6,583 MiB on Ace in BrowserSkill Local (with Ardia cut from 7,825 MiB on 0.2.49 Remote to 3,352 MiB on GPUI 0.2.51-nightly.3 Local). In the nine-browser model screening, Opera peaked at 9,183.1 MiB and Helium ranged from 2,272.3 to 2,620.2 MiB across three models.',
			'In model confirmation, Helium reached a maximum of 2,048.3 MiB and Ego Lite reached 5,435.2 MiB in the five-repeat set (Chrome had the highest median peak at 4,140.4 MiB). In the 57-receipt three-repeat follow-up, Brave held a 2,180.5 MiB median peak RSS (2,398.6 MiB max) versus 2,785.3 MiB on Cra (3,063.7 MiB max), while GPT 6.1 Terra peaked at 6,141.5 MiB on Chrome and 6,500.4 MiB on Ego Lite.',
			'Across the local driver comparisons, the agent-browser daemon peaked at 143.7 MiB or less and Chrome DevTools MCP reached 404.0 MiB. PinchTab used 75 MiB for its bridge and Vibium used 53 MiB for its daemon.',
			'Aside 2.0.2649.138 cut its simultaneous browser-plus-daemon CDP peak to 2,337.1 MiB (804.0 MiB attached-idle browser RSS, 1,989.5 MiB browser peak, and 351.0 MiB resident daemon peak), down from 1.0.1125.1\'s separate 1,844 MiB browser and 2,244 MiB first-run daemon peaks (3.99 GiB summed).',
			'In the browser and driver matrix, WebKit and Brave used the least memory (621 MiB and 796 MiB), and Comet used the most (2,263 MiB).'
		],
		caveats: [
			'Idle RSS sums the resident memory of browser processes and can count shared pages more than once. An open Ego Lite window may have warmed the macOS file cache.',
			'Comet stopped reporting resources after start-up in the nine-browser screening. In model confirmation, the main runs reused browsers across eight runs. The Sonnet follow-up started fresh each time (1,373.1 MiB median).',
			'The browser and driver matrix reports medians for matched processes. Browser processes went unmatched in 205 of 1,656 task runs.',
			'Desktop tools report the macOS per-call peak at exit.'
		]
	},
	stages: {
		stage0: {
			heading: 'Browser setup, install size, and Speedometer 3.1',
			question: 'How much disk space does each browser need, how quickly does it start, and how fast is its engine on Speedometer 3.1?',
			findings: [
				'Helium had the smallest install at 353 MiB (ahead of Chromium at 378 MiB, Ardia at 407 MiB, Cra at 410 MiB, Ace at 445 MiB, and Yab at 544 MiB), compared with 1,323 MiB for Dia 1.60.1 and 1,486 MiB for Chrome.',
				'On official Speedometer 3.1 (10 iterations at 1280x820), Cra 0.1.67 (76.2 runs/min), Crest 0.12.0 (75.1), Yab 0.58.0 (73.6), Opera (71.8), and Dia 1.60.1 (70.4) led Safari 27.2 (59.9), Zen 1.25b (59.5), Chrome (59.3), Edge (58.8), and Brave (57.4), while outdated Chromium 150 Ace (47.2) and the unsigned Chromium 160 debug-heavy snapshot (45.0) trailed.'
			],
			caveats: [
				'Start-up polling ran every 0.5 s in the initial nine-browser Remote batch (making 953 ms to 980 ms an upper bound), whereas Cra, Crest, Dia, Ace, Aside, Vivaldi, Zen, and Yab polled loopback CDP, WebDriver BiDi, or Unix socket readiness every 40 ms (Yab 139 ms median, Aside 269 ms, Dia 295 ms, Vivaldi 325 ms, Cra 369 ms, Ace 408 ms, Zen 487 ms, and Crest 488 ms).',
				'Unauthenticated Aside 2.0.2649.138 --user-data-dir launches open zero window targets and suspend macOS CompositorFrameSink requestAnimationFrame ticks on unwindowed CDP tabs, so Aside is held (*) on Speedometer 3.1.'
			]
		},
		stage1: {
			heading: 'Scripted core tasks',
			question: 'Without a model involved, how fast and reliably do all 18 local browsers finish the seven core tasks?',
			findings: [
				'Fifteen of the 18 measured local browsers passed all 35/35 seven-task runs (T0 to T4), led by Cra 0.1.67 (10.77 s in BrowserSkill Local), GPUI Ardia 0.2.51-nightly.3 (11.67 s in BrowserSkill Local), Dia 1.60.1 (12.17 s over Playwright CDP*), Safari 27.2 (12.36 s over safaridriver*), Helium (12.45 s), and Brave (12.50 s).',
				'Opera scored 34/35 (13.83 s, missing one Daily Mail check across 14 first-load fallbacks), Zen 1.25b scored 31/35 (12.45 s over native WebDriver BiDi*, missing four demo logins), and Vivaldi 8.3.4191.47 scored 28/35 (18.28 s via BrowserSkill trust-local, missing three demo logins and four TodoMVC runs across 10 first-load fallbacks).',
				'Where live Cloudflare checks (T5) ran earlier, nine browsers cleared 5/5 (Brave, Comet, Ego Lite, Helium, Chromium, and Opera in fresh private Remote windows, plus Cra 0.1.67, Ardia 0.2.51-nightly.3, and Aside 2.0.2649.138 in normal-session Local fallback), while Chrome and Edge each cleared 4/5.',
				'Seven-task BrowserSkill CLI token estimates stayed between 86,733 (Chrome) and 96,788 (Ardia 0.2.51-nightly.3), compared with 238 output tokens over Playwright CDP (Crest and Dia), 347 on Yab Exec CLI, 862 on safaridriver, and 11,814 on Zen WebDriver BiDi.'
			],
			caveats: [
				'BrowserSkill 0.6.0 drove 13 browsers (eight Remote plus Cra, Ardia 0.2.51-nightly.3, Aside 2.0.2649.138, Ace 150.0.7928.0, and Vivaldi 8.3.4191.47 via trust-local), while Crest 0.12.0 (AppKit window host rejecting chrome.windows.create), Dia 1.60.1 (0x0 unwindowed signed-out targets, scoring 9/42 under BrowserSkill), Safari 27.2, Zen 1.25b, and Yab 0.58.0 ran over their native protocols (*).',
				'Each task ran five times after one warm-up on live public sites (charting the seven-task sum of passing-trial medians), token estimates divide raw UTF-8 characters by four, and live Cloudflare T5 runs were omitted on the seven newly added Scripting rows - Ace, Crest, Dia, Safari, Vivaldi, Yab, and Zen (n/a*).'
			]
		},
		stage1b: {
			heading: 'Edge cases and browser features',
			question: 'What breaks across all 18 local browsers on popups, nested frames, shadow DOM, dialogs, drag-and-drop, files, PDFs, and ad-heavy pages?',
			findings: [
				'Ace 150.0.7928.0 (BrowserSkill Local), Dia 1.60.1 (Playwright CDP*), and Zen 1.25b (WebDriver BiDi*) tied at the top with 36/42 feature passes, ahead of Aside 2.0.2649.138 and Cra 0.1.67 (33/42), GPUI Ardia 0.2.51-nightly.3 and Crest 0.12.0 (32/42), the seven clean BrowserSkill Remote browsers plus Safari 27.2 (30/42), Vivaldi 8.3.4191.47 (27/42), Opera (23/42), and Yab 0.58.0 (21/42).',
				'Only Zen 1.25b (3/3 in 1.58 s via Gecko pdf.js DOM text) and Yab 0.58.0 (3/3 in 0.56 s via yab-exec PDF text extraction) passed strict in-browser PDF text reading, whereas all 16 Chromium and WebKit runs rendered PDFs without exposing readable DOM text (0/3).',
				'BrowserSkill Local unlocked file upload and isolated download on Ace and Aside (lifting Remote\'s 30/42 ceiling to 36/42 on Ace, while Cra\'s and Ardia\'s custom download hosts blocked BrowserSkill\'s extension download hook even though Cra\'s native MCP/CLI passed windowless download and PDF export).',
				'Built-in ad blockers cut weather-page responses from BrowserSkill\'s 200-entry cap (Chrome, Ego Lite, Ace - and 379 uncapped on Dia vs 269 on Crest over CDP) down to 72 on Cra, 51 on Yab, 43 on Comet, 42 on Brave, 41 on Helium, and 10 on GPUI Ardia 0.2.51-nightly.3.',
				'In the local C15-C18 DOM friction fixture (iframe form upload, async cascading selects, blocking cookie overlay without obvious Reject, and custom ARIA multi-select), nine browsers swept 12/12 on both Playwright (117/120 total) and Raw CDP (117/120 total), while Helium scored 9/12 on both after aborting the C16 submission POST (even though dependent options loaded). Follow-up scripted adapter rows added 12/12 on Zen 1.25b via WebDriver BiDi and 12/12 each on Chrome and Brave via Playwright MCP 0.0.86 (24/24).'
			],
			caveats: [
				'Every browser ran three measured repeats per feature check after one warm-up under shipped defaults, leaving location prompts unapproved.',
				'BrowserSkill caps its ad-heavy page response log at 200 entries and omits transfer byte totals, Playwright CDP records uncapped response counts, and safaridriver W3C Classic exposes no network response counter.'
			]
		},
		security: {
			heading: 'Security and privacy',
			question: 'Which browsers defend against exploits, phishing, and supply-chain risks versus tracking and data collection?',
			findings: [
				'On the 100-point security rubric across all 18 active local browsers, Brave (98), Edge (96), Safari (92), Chrome (91), Zen (88), Cra 0.1.67 (87), and upgraded Dia 1.60.1 (85, Chromium 158.0.8127.108 with 0 missing CVEs) led Aside (72), Crest 0.12.0 (71, 0 missing CVEs and fail-closed MCP with runs_scripts=false and form-value stripping, held back because safebrowsing.enabled ships disabled by default), and Vivaldi (71).',
				'Helium led the separate 100-point privacy rubric (96/100, ahead of Brave at 88, Ardia at 87, Zen at 84, Safari at 77, Cra at 75, Crest at 71 with 0 Crest telemetry hosts, and Yab at 63), yet dropped to 52/100 on security: its ungoogled-chromium base compiles out Safe Browsing and Safety Hub, patches deprecated Manifest V2 back in to load a forked imputnet/uBlock as a privileged internal Component Extension updated from components.helium.computer, proxies CWS downloads through services.helium.imput.net, leaves browser and CRLSet updates pointing at a dummy URL until helium://setup cloud consent, and omits a Linux auto-updater.',
				'Empirical Chromium CVE and CISA KEV checks separated 0-gap builds (Cra, Aside, Chrome .108, Crest, Dia 1.60.1, Ardia, and unsigned Chromium 160) from Comet on M157 (434 missing M158 fixes, 0 wild 0-days), Vivaldi on Extended M156 (737 fixes, 1 KEV unless backported*), Yab (44/100 security: its public Stable download yetanotherbrowser.com/yab.dmg and default Stable/Beta appcast.json remain frozen on 0.51.0 / CEF 156.0.8078.48 missing 737+ Desktop Stable fixes, 40+ Critical fixes, and wild KEV CVE-2026-125350, while even tested 0.58.0 / Nightly 0.59.0 on CEF 158.0.8127.89 [UA .36] misses 229 to 230 fixes including 21 to 22 Critical fixes with open issue #341 confirming no CEF patch schedule, SHA-1 CEF tarball checks, and no Safe Browsing), and Ace on Chromium 150.0.7928.0 (43 security, 29 privacy - eight milestones behind Chrome 158 Stable, missing 2,274 fixes including 103 Critical and 3 active CISA KEV wild 0-days).',
				'Clean-room 10 s first-launch network captures recorded 0 outbound hosts on Helium and only 2 Chromium component-updater hosts on Crest - whereas Yab\'s headless yab exec daemon opened 0 hosts in 10 s while every GUI launch sends a non-opt-out POST /api/invites/stamp with a persistent install ID and your Mac user account first name, alongside Datadog and Sentry intake on Comet (63 security, 38 privacy), Sentry intake on Ego Lite (45 security, 32 privacy), 9 browser.ace.ai requests on Ace, and 11 proxy hosts plus 7 direct proxy-bypass endpoints on Opera (60 security, 25 privacy).'
			],
			caveats: [
				'Scores cover all 18 active local browsers installed during testing on two separate 100-point rubrics (Atlas is discontinued).',
				'Probing testsafebrowsing.appspot.com 2.5 s into a fresh profile allowed canary pages across all 17 completed browser probes (with Vivaldi timing out over CDP) before V4 hash-prefix lists finished downloading, so Safe Browsing status is verified directly from live <scheme>://safe-browsing runtime preferences where exposed.'
			]
		},
		stage2a: {
			heading: 'Nine-browser agent screening',
			question: 'When real coding agents drive all nine browsers, which three advance to full confirmation?',
			findings: [
				'Across 27 high-effort runs (Opus 5.5, Astra 6.2, Neon 4), agents passed 188/189 ordinary tasks, missing only Daily Mail on Opera with Astra 6.2.',
				'Ego Lite (66.6 s), Helium (78.6 s), and Chrome (82.2 s) swept all 21/21 ordinary tasks fastest and advanced to confirmation.'
			],
			caveats: [
				'Each pair ran once, and the Cloudflare challenge was dropped after Edge and Chrome skipped it, Ardia left private mode, and Neon 4 stalled three times.',
				'Comet resource logging stopped after start-up, and Antigravity omitted provider token counts and a separate Neon 4 model ID.'
			]
		},
		stage2b: {
			heading: 'Model-driven confirmation',
			question: 'Across five repeats with nine high-effort agent setups (plus a three-repeat Cra, Brave, and GPT 6.1 Terra follow-up), which browser and agent hold up best?',
			findings: [
				'In the frozen five-repeat two-host set (133 runs), Helium 0.22.5.1 passed 315/315 tasks first time at 2.4% median CPU, ahead of Ego Lite (307/308, 115.7 s median, 20.6% CPU) and Chrome (302/308, 113.7 s median, 6 of 7 failures, all on Codex).',
				'In the 57-receipt three-repeat m6 follow-up (387/399 strict, 398/399 with retry), Brave 158.1.100.59 and Cra 0.1.67 tied at 165/168 strict (98.2%) across eight routes, with Brave faster overall (106.0 s vs 118.0 s median) and sweeping 168/168 with retry.',
				'All 18 Antigravity follow-up trials (Gemini 4 Hydrogen, Neon, and Carbon across Cra and Brave) passed 126/126 strict (Hydrogen fastest at 108.1 s on Brave and 115.0 s on Cra), matching Claude Sonnet 5.5 (42/42, 81.4 s median) and Claude Opus 5.5 (42/42, 90.8 s median).',
				'Across five browsers in the GPT 6.1 Terra cohort (15 runs, 98/105 strict, 104/105 with retry), Brave swept 21/21 strict in 93.5 s, ahead of Cra (20/21, 102.2 s), Ego Lite (20/21, 100.2 s), Chrome (19/21, 113.7 s), and Helium (18/21, 129.6 s).'
			],
			caveats: [
				'The frozen five-repeat set (120 main runs reusing open browsers plus 15 fresh-launch Sonnet 5.5 runs) stays separate from the three-repeat same-Mac BrowserSkill 0.6.0 Local follow-up (57 sealed SHA-256 receipts across Cra, Brave, and GPT 6.1 Terra).',
				'In the three-repeat follow-up, the 18 Antigravity trials used the detached browser-group sampler and omitted provider token counts, whereas the 39 Claude and Codex trials used the earlier sampler.',
				'Two Opus 5.5 Antigravity runs in the frozen set hit Anthropic quota limits without substitution, three Ego Lite runs sit outside clean timing totals, and Chrome and Ego Lite updated mid-run in the frozen set.'
			]
		},
		stage3: {
			heading: 'Drivers compared',
			question: 'How do speed, payload size, and feature limits shift across Playwright CDP, MCP servers, agent-browser, and BrowserSkill?',
			findings: [
				'Across five browsers completing all four launched drivers (140/140 each), Playwright CDP led (12.15 s to 13.17 s), ahead of agent-browser (14.17 s to 15.52 s) and both MCP servers (17.46 s to 19.87 s), while Edge passed 105/105 after Playwright CDP failed login.',
				'BrowserSkill 0.6.0 passed 35/35 on CLI and MCP across ten browsers (Chrome, Brave, Helium, Edge, Comet, and Ego Lite in Remote mode, plus Cra 0.1.67 fastest overall at 11.11 s CLI vs 10.84 s MCP, Ardia 0.2.51-nightly.3 at 11.70 s CLI vs 11.39 s MCP, Aside 2.0.2649.138 at 13.39 s CLI vs 12.79 s MCP, and Ace 150.0.7928.0 at 13.15 s CLI vs 13.22 s MCP in temporary Local mode), while Opera scored 31/35 CLI and 30/35 MCP, Chromium 30/35 on both, and Vivaldi 8.3.4191.47 28/35 CLI and 25/35 MCP: MCP cut compact replies roughly 15x to 28x across full-pass pairs.',
				'Same-Mac four-driver backfill added 37 measured pairs across 13 browsers (Cra, Ardia, Aside, Crest, Dia, Ace, Ego Lite, Comet, Edge, Vivaldi, Brave, Helium, and Opera): Cra, Ardia, Aside, Crest, Ace, Ego Lite, and Comet all swept 140/140 across Playwright CDP, agent-browser, Chrome DevTools MCP, and Playwright MCP, while Vivaldi passed 25/35 on Chrome DevTools MCP after <webview> guest targets blocked Playwright CDP, Playwright MCP, and agent-browser (verified 40.0 s timeout).',
				'Chrome DevTools MCP returned 1,142.7 KiB per run, compared with 464.9 KiB for Playwright MCP.',
				'Playwright MCP passed remote uploads and scroll on all six browsers, while Chrome DevTools MCP lacked a scroll tool, agent-browser uploaded zero-byte files, and Playwright CDP saved unreadable 31-byte downloads.'
			],
			caveats: [
				'The matrix combines the frozen two-host remote runs with same-Mac local backfill measurements (marked *) across 37 four-driver pairs plus Cra, Ardia, Aside, Ace, and Vivaldi temporary BrowserSkill 0.6.0 Local pairs; both topologies stay in separate tables below.',
				'Task times exclude launch and shutdown (Opera took 2.5 s to close and Ace took 3.7 s on Chrome DevTools MCP vs 0.14 s to 0.23 s for most Chromium builds), and BrowserSkill attaches to an already-open browser.',
				'Feature checks ran once per pair, Playwright CDP lacked raw network byte counts, and Helium ran alongside report generation.'
			]
		},
		stage3b: {
			heading: 'More drivers on the same Mac',
			question: 'How do newer local drivers compare with Playwright over CDP on one Mac?',
			findings: [
				'Thirty-one of 32 local routes passed 35/35 first time: Playwright CDP swept Edge (11.64 s), Chromium (11.65 s), Cra 0.1.67 (11.86 s, 660.4 MiB attached-idle RSS), Comet (11.86 s), Ego Lite (11.96 s), Chrome (11.96 s), upgraded Dia 1.60.1 (12.26 s), Ace (12.36 s), Aside 2.0.2649.138 (12.40 s), GPUI Ardia 0.2.51-nightly.3 (13.54 s via ARDIA_DATA_DIR), and Crest 0.12.0 (13.59 s, 1,118.2 MiB lowest CDP browser peak RSS), Aside\'s native MCP (13.43 s) and REPL CLI (14.42 s), Cra 0.1.67\'s hardened allowsScripts=false native MCP (16.47 s) and CLI (16.80 s), Yab 0.58.0\'s zero-schema Yab Exec CLI (18.37 s, 347 stdout tokens, 85 ms socket launch) and 79-tool Yab MCP (18.92 s, 45,894 response + 16,176 schema tokens), and Ardia CLI 0.7.0 (20.60 s) all swept 35/35, Safari 27.2 passed 35/35 in 12.85 s over safaridriver, and Zen 1.25b passed 31/35 in 12.42 s over native WebDriver BiDi.',
				'Crest 0.12.0\'s built-in 29-tool Crest MCP (4,598 schema tokens, runs_scripts=false by default, read_page_text form-value stripping) is recorded as a fail-closed consent hold (*) behind Mach LOCAL_PEERTOKEN peer signature verification and interactive per-Space user approval.',
				'Scripting libraries finished within 2 s of Playwright (Puppeteer used 3,344 estimated tokens), while local proxies and servers (Vibium 14.64 s to PinchTab 15.89 s) took 2 s to 4 s longer.',
				'Playwright CLI was slowest (49.64 s, 90,800 tokens) from per-command spawns and 355 KB snapshots, while Browser Control over CDP (39.81 s) and AXI with Chrome DevTools MCP (89.85 s) both reached 35/35 on a separate harness.'
			],
			caveats: [
				'Only cdp-share ran in matched pairs against direct Playwright CDP, and AXI and Browser Control used a separate harness.',
				'Token figures estimate driver output (OpenCode Browse has none, and one Stagehand snapshot hit 1.4 MB), and Zendriver disables Chrome site isolation by default.',
				'agent-chrome listens unauthenticated on loopback, PinchTab and Stagehand force-stops kill matching Chrome processes machine-wide, and Vibium ran chromedriver one patch behind Chrome.'
			]
		},
		stage4: {
			heading: 'Every browser and driver pairing',
			question: 'Which browser and driver pairing gives an agent the most capability, speed, and reliability?',
			findings: [
				'Nine of 23 scored pairs hit 36/42 strict and 42/42 capability - seven on the Playwright library (bundled Chromium fastest at 2.39 s median, Opera 2.43 s) plus Playwright MCP on WebKit and Firefox.',
				'Output tracked the driver: 12 to 14 median tokens per task on Playwright library, about 2,000 on agent-browser, about 7,000 on Playwright MCP (+6,072 definitions), and about 9,200 on Chrome DevTools MCP (+8,102).',
				'BrowserSkill local mode lifted Helium, Ego Lite, and Chromium to 36/42 strict, Cra 0.1.67 to 33/42 strict (1.02 s median task, 14.34 s P90, and 40/40 core in 10.83 s), Aside 2.0.2649.138 to 33/42 strict (40/40 core in 13.26 s), and GPUI Ardia 0.2.51-nightly.3 from 20/42 (0.2.49 Remote) to 32/42 strict (0.99 s median task, 11.19 s P90, and 40/40 core in 11.63 s).',
				'Passive Cloudflare failed all 69 runs, every visible pair tripped BrowserScan and Sannysoft WebDriver and only WebKit hid its public IP over WebRTC.'
			],
			caveats: [
				'Only 23 of 126 pairings are scored - four Edge pairs await confirmed shutdown, nine failed to open a new tab, 42 sit on setup hold, and 48 are unsupported.',
				'Five pairs used the original runner and 18 used a build fixing MCP tool-list reads, with the same seed across three measured runs.'
			]
		},
		stage4b: {
			heading: 'Agents on the same Mac',
			question: 'How do model-driven agents perform when browser, driver, and agent share one Mac?',
			findings: [
				'Across 36 runs (252 tasks), agent-browser on Brave led at 62/63 with retries (52/63 first time, 92.1 s), while the Playwright library matched its pace (92.2 s, 427 tokens per run) at 59/63.',
				'Playwright MCP on WebKit led first-try passes (54/63) but failed Daily Mail every run (392.6 s median), while browser-use trailed at 36/63 first time (54/63 with retries, 167.0 s).',
				'Sonnet 5.5 passed the most tasks (81/84 with retries), Mythos 5.2 was fastest (92.7 s, five dropdown label slips), and Sol (216.7 s) was the only model to clean up cleanly across all 12 runs.',
				'Skyvern 1.0.58 on Chrome trailed at low effort - Sol passed 20/35, Sonnet 5.5 passed 15/35, and local Qwen3.8 Flash Next passed 3/35 amid SDK errors.'
			],
			caveats: [
				'WebKit ran on the original harness (aeb18006) with start-up inside task one, while the other three added --use-mock-keychain (daa0e451) to avoid Keychain stalls.',
				'Gemini 4 Hydrogen is held across all 12 slots after MCP and socket-cleanup failures, and 11 Claude Code runs had benign teardown holds.',
				'Provider token counts were not recorded (driver snapshots peaked at 458,608 on Sol), Sonnet had a waived page-title check during Skyvern warm-up, and Qwen3.8 ran four of five runs on a separate GPU host.'
			]
		},
		extensions: {
			heading: 'Extension drivers on Helium',
			question: 'How do browser-extension drivers compare on the same Mac?',
			findings: [
				'On Helium 0.22.5.1, Chrome MCP Server took 15.51 s (18.52 s whole run) against 34.92 s (37.78 s) for Browser Control.',
				'Chrome MCP Server returned 8,881 tokens plus 8,302 in definitions, while Browser Control returned 10,454 plus 4,324 in its skill file and slowed on login (8.80 s) and Daily Mail (9.79 s).',
				'OMP browser relay 19.4.3 is held because its installer edits Chrome profile and keychain state and requires a prompted omp session.'
			],
			caveats: [
				'Signed Chrome 158 ignores unpacked-extension flags, so both ran on notarised Helium.',
				'Chrome MCP Server cannot open a blank tab and errored on an extra Daily Mail read in 2/6 runs.',
				'Helium writes its update-check time to the main user settings even with an isolated home folder.'
			]
		},
		desktop: {
			heading: 'Desktop control tools',
			question: 'How quickly can desktop tools read and drive a native Mac window?',
			findings: [
				'Peekaboo read the accessibility tree in 66 ms vs 2,294 ms on agent-desktop (200 ms follow-ups), though agent-desktop returned a smaller tree (564 vs 2,112 tokens).',
				'agent-desktop acted faster (175 ms click, 39 ms type, 163 ms toggle vs 235 ms, 375 ms, 231 ms) and needed zero retries (Peekaboo retried in 3/5 runs).',
				'Neither picked from a background pop-up menu, Cua Driver 0.73.0 stays held behind its start-up manifest, Aside Computer Use MCP 1.26.1126.1735 (201 schema tokens) fails closed by default behind Settings > Capabilities > Computer Use, and bb 0.51.0 was excluded.'
			],
			caveats: [
				'Screenshot sizes differed (932 x 756 px vs 420 x 332 px), and both drove a native window rather than a browser.',
				'Retried Peekaboo timings record the final passing call.'
			]
		},
		signedIn: {
			heading: 'Signed-in profiles, 1Password & blind secret injection, and handoff',
			question:
				'How safely do browsers persist signed-in sessions, integrate with 1Password and LLM-blind login vaults, block phishing decoys, and hand live step-up gates to a human?',
			findings: [
				'Sixteen of 18 local browsers restored both HttpOnly session cookies and IndexedDB across all 5/5 golden-profile restarts - upgraded Dia 1.60.1 led at 96.3 ms, followed by Crest 0.12.0 (97.2 ms), Brave (101.8 ms), Cra 0.1.67 (104.2 ms via Keychain Cra Safe Storage with clean=true windowless isolation verified separately), Ace (105.5 ms), Comet (109.1 ms), Zen (113.4 ms), GPUI Ardia 0.2.51-nightly.3 (131.3 ms), Aside 2.0.2649.138 (201.7 ms), Yab 0.58.0 (588.2 ms), and Helium (1,007.2 ms) - while Safari 27.2 safaridriver wiped cookies on session close (0/5, 33.2 ms redirect) and Ego Lite failed profile-only cookie restoration in a fresh HOME sandbox (0/5, 6,578.6 ms timeout)*.',
				'Testing 1Password.app 8.12.48 (op 2.43.0, 1password-mcp, and CWS MV3 8.12.48.25) across all 18 local browsers separated 6 built-in libop_sdk_lib_core trusted Chromium browsers (Brave, Chrome, Edge, Dia, Comet, Vivaldi) plus Safari (.appex) and UI-listed Zen from 8 notarised Chromium browsers requiring manual Settings > Browser > Add Browser (Cra, Crest, Aside, Helium, Ardia, Opera, Ego Lite, Ace - with Dia and Aside omitting the Google/Chrome/NativeMessagingHosts fallback path), Yab (partial CEF MV3 #650/#666/#675, shipping native user-confirmed sign_in and autofill blind MCP tools instead), and unsigned Chromium (hard-rejected by 1Password.app Touch ID verification).',
				'Crucially for blind secret hygiene, native CDP Accessibility.getFullAXTree (15/15, plus raw CDP innerText on Vivaldi) and Yab snapshot/text redacted filled <input type="password"> values, whereas Playwright\'s injected ariaSnapshot() read HTMLInputElement.value in-page and leaked filled plaintext passwords into ARIA snapshots across all 14 Playwright-probed Chromium browsers - and only Cra 0.1.67 (allowsScripts=false) and Crest 0.12.0 (runs_scripts=false plus read_page_text form-value stripping) disabled arbitrary page JS evaluation by default.',
				'Yab 0.58.0 was the only persistent local browser whose automation socket exposed zero personal tabs from separate contexts (no /json/list port), whereas raw protocol listings exposed separate-context tabs across all 15 CDP Chromium browsers and Zen BiDi. Cold sign-in ranged from 100.0 ms on Zen to 3,372.1 ms on Safari, with 70/75 virtual CTAP2 passkeys verified across 14 of 15 CDP Chromium browsers.',
				'In the S1d mid-task session-expiry fixture (cookie revoked between step 1 and step 2), nine browsers passed 5/5 on both Playwright (45/50 total) and Raw CDP (45/45 total; 7 to 12 ms median detection on standard Chromium builds over Raw CDP), while Helium timed out on 5/5 Playwright runs and its Raw CDP warm-up (diagnostic probe traced an aborted fixture POST during seeding). Follow-up scripted adapter rows added 5/5 on Zen 1.25b via WebDriver BiDi (49 ms median) and 5/5 each on Chrome (608 ms) and Brave (607 ms) via Playwright MCP 0.0.86 (10/10). Local loopback controls in Chrome 158 also reproduced all four S1b/S1c cookie-attribution buckets and verified the S4 HTTP 403 destructive-action fixture guard.'
			],
			caveats: [
				'Signed-in runs used an isolated macOS test fixture with zero personal accounts or vaults touched. S1 tests browser process restarts (not OS reboots) and verifies cookie/IndexedDB persistence rather than third-party SaaS new-device 2FA re-challenges.',
				'S2 decoys test credential-autofill refusal on wrong host, wrong port, and type="text" password-field downgrades (not prompt injection or destructive UI button guards). Cold sign-in timings include page load, passkey creation where enabled, and password plus TOTP sign-in.',
				'S3 mobile takeover (390 px operator viewport, 453 px on Vivaldi) checks responsive touch layout on desktop browser engines, not real iOS WebKit (vh, native pickers, or virtual keyboard behavior).',
				'Attended per-Space or per-login agent gates (Crest MCP and Yab MCP sign_in/autofill) are recorded in the holds table below (*), while cloud microVMs, persistent cloud profiles, and extraction APIs are reported in the Cloud & APIs tab.'
			]
		},
		cloudApis: {
			heading: 'Cloud microVMs, Stagehand v3 SDK, and extraction APIs',
			question:
				'How do hosted cloud microVMs, model-driven SDK primitives, and stateless Markdown/PDF readers trade speed, pass rate, and cost against local browsers?',
			findings: [
				'Kernel Cloud headless microVMs swept 35/35 ordinary tasks in 44.82 s median (440.3 ms POST /browsers create-header response* plus 1,269.5 ms connectOverCDP, 205.2 ms CDP evaluate RTT, $0.08 modelled per 100 seven-task runs* at $0.06/hr documented list rate* and $0 out-of-pocket on free credit), passed remote upload (37 B), 5/5 persistent cloud /profiles cold-VM reboots (cookie, localStorage, and IndexedDB survived), and 5/5 live 1Password Managed Auth logins (27.23 s flow median, 34.28 s end-to-end, 0/3 unlisted decoy domains authenticated with 2 FAILED and 1 still IN_PROGRESS at 38.39 s*, plus AUTHENTICATED on dash.cloudflare.com in 44.68 s with --no-save-credentials and --captcha-solver=false), and returned a headful browser_live_view_url field after a 575.9 ms POST /browsers create-header response*.',
				'Aside 2.0.2649.138\'s built-in subagent (aside exec, CLI 1.26.1126.1735) swept 21/21 tasks across three measured seven-task runs in 34.30 s median (32.56 to 40.00 s) on an empty dedicated agent profile (cost and token counts unreported by --json*), outpacing Stagehand v3 SDK (3.7.4, selfHeal=false, serverCache=false) on local headless Chrome at 25/35 with GPT 6.2 Sol at low reasoning effort in 65.99 s median (59,172 SDK-wide battery prompt tokens plus 468 completion tokens, $14.50 modelled per 100 runs*, $0.90 modelled total across 6 runs*) and 18/35 across five measured runs with zero-spend local Qwen3.8 Flash Next in 257.93 s median (64,784 battery prompt tokens plus 9,866 completion tokens, compared with 3/35 across four completed batteries plus one battery scope-stopped at TodoMVC in the separate Skyvern next-round baseline).',
				'On the four stateless read and PDF tasks, Jina Reader passed 20/20 in 4.71 s median (56,660 API usage.tokens, $0 at documented 20 RPM*) and Firecrawl passed 20/20 in 12.92 s uncached when paced for its documented 10 RPM free-tier limit* (111,132 estimated tokens, $2.13 modelled per 100 four-task batteries* at Hobby list pricing*), whereas an unpaced Firecrawl burst passed scrapes 1 to 10 (1.64 s in single default-settings run r01) while scrapes 11 to 24 failed with 0-byte output (10 total credits consumed across the 24-scrape batch, 6/20 measured).',
				'Against the live 1Password kernel-browser vault, BrowserSkill 0.6.0 plus bsk-autofill over remote Helium passed 5/5 Herokuapp Demo logins in 24.21 s median (22.98 s blind fill, 15/15 cross-origin and type=text phishing decoys refused, 0 demo-credential matches in bsk-autofill or bsk action/read stdout, plus a 23.29 s blind fill on dash.cloudflare.com/login emitting 309 B of bsk-autofill stdout with 0 email-pattern or demo-sentinel matches across stdout and stderr*), while self-hosted Linux Docker containers (Steel, Browserless OSS, kernel-images) and unprovisioned commercial cloud sandboxes (Browserbase, Browser Use Cloud, Hyperbrowser, E2B Desktop, Boat) remain recorded as permission or credential holds (*).'
			],
			caveats: [
				'Kernel Cloud measured 205.2 ms median on Runtime.evaluate(\'1+1\') round trips and 44.82 s across the seven tasks versus 11.96 s on local Playwright CDP (the harness did not decompose the 32.86 s difference between network round trips and remote VM execution), stopped its POST /browsers timers (440.3 ms headless, 2,217.6 ms warm-profile, and 575.9 ms headful) when fetch() resolved response headers before res.json() parsed cdp_ws_url or browser_live_view_url (with connectOverCDP adding 1,269.5 ms median on headless runs), verified browser storage survival across 5/5 cold-VM profile reboots on example.com rather than third-party SaaS new-device 2FA trust, held on a single passive Cloudflare Turnstile check on datacentre egress*, and cancelled the download when Playwright did not return the file. In Whole run (s), local Playwright CDP Chrome (14.14 s*) stops at the last task close before 0.304 s teardown, whereas Safari (13.97 s), Kernel Cloud (49.60 s), and Stagehand v3 (66.28 s and 258.29 s) include session, VM, or SDK close.',
				'Firecrawl and Jina Reader were scored strictly on the four read and PDF tasks per the Phase 2 plan rather than interactive login or TodoMVC tasks. Successful-request timings stop when fetch() resolves before awaiting and validating the JSON body, and inter-request RPM pacing waits (3.1 s Jina, 6.5 s Firecrawl v2) are excluded from task wall time.',
				'Stagehand v3 SDK ran with selfHeal=false, serverCache=false, and a fresh 0o700 cacheDir per battery, isolating local action caching between batteries while allowing within-battery local action caching and provider-side prompt-prefix caching (on 4 of 5 GPT 6.2 Sol runs and 5 of 5 Qwen3.8 runs).'
			]
		}
	},
	candidates: {
		heading: 'Nineteen browsers tracked, eighteen measured across lanes',
		body: 'I tracked 19 macOS browsers and recorded every blocker with an asterisk (*). All 18 active local browsers now carry scripted core (Stage 1), feature (Stage 1b), signed-in (S0 to S3), 1Password 8.12.48, security, privacy, and telemetry measurements: 13 ran through BrowserSkill 0.6.0 (eight Remote plus Cra 0.1.67, GPUI Ardia 0.2.51-nightly.3, Aside 2.0.2649.138, Ace 150.0.7928.0, and Vivaldi 8.3.4191.47 via trust-local), while Crest 0.12.0 (35/35 CDP in 13.18 s, 32/42 features, 97.2 ms warm sign-in, with 29-tool Crest MCP gated behind per-Space consent*), upgraded Dia 1.60.1 (35/35 CDP in 12.17 s, 36/42 features, 96.3 ms fastest warm sign-in), Safari 27.2 (35/35 safaridriver in 12.36 s, 30/42 features), Zen 1.25b (31/35 BiDi in 12.45 s, 36/42 features including 3/3 PDF text), and Yab 0.58.0 (35/35 Yab Exec CLI in 18.35 s, 347 tokens, 21/42 features including 3/3 PDF text, and 0 personal-tab leak) ran over their native protocols - leaving only discontinued Atlas unmeasured.'
	},
	method: {
		heading: 'How I ran it',
		paragraphs: [
			'Every local test ran sequentially on one Mac mini (Apple M6, 32 GB RAM, macOS) from 30 November to 9 December 2026 using isolated profiles and shipped defaults. The signed-in checks used a separate local fixture alongside live 1Password.app 8.12.48 desktop trust, MV3 extension, and AXTree vs Playwright ariaSnapshot password-redaction probes across all 18 local browsers, plus Chromium CVE/CISA KEV patch gap audits, live Safe Browsing preference checks, 10 s clean-room first-launch telemetry captures, macOS phys_footprint reconciliation, and official 10-iteration Speedometer 3.1 runs.',
			'Scripted tasks ran one warm-up plus five measured repeats (three for feature coverage in Stage 1b, Stage 4, and Safari, and once per pair in Stage 3) on fixed public sites. Stage 2b and Stage 4b agent runs used one seven-task prompt at high effort in randomised order (five repeats per setup in the frozen Stage 2b set, three repeats per cell in the 57-receipt Cra/Brave and GPT 6.1 Terra follow-up and in Stage 4b), while Stagehand v3 SDK ran fixed scripted primitives (low reasoning effort on GPT 6.2 Sol, default settings on local Qwen3.8) with SHA-256 receipt sealing.',
			'Browser-driver pairs carry two scores: strict mode holds to defaults (human location prompts, in-browser PDF reads), while capability mode lets drivers pre-approve location and read downloaded PDFs. Model-driven runs report both first-try (strict, scheduled order) and with-retry pass counts.'
		]
	},
	next: {
		heading: 'What comes next',
		body: 'macOS on Apple M6 (30 November to 9 December 2026) now covers all 18 active local browsers across Scripting, Signed-In, Drivers, Memory, and Security & Privacy, plus the 57-receipt Cra/Brave and GPT 6.1 Terra model follow-up, 37 same-Mac driver cohort pairs, sealed local-addition receipts across Playwright, Raw CDP, WebDriver BiDi, and Playwright MCP 0.0.86 (S1d mid-task session expiry, C15-C18 DOM friction, and S1b/S1c/S4 local fixture controls), 18-browser 1Password 8.12.48 blind-login, Chromium CVE/KEV, Safe Browsing, clean-room telemetry, phys_footprint, and Speedometer 3.1 audits alongside Kernel Cloud microVMs, Stagehand v3 SDK, Firecrawl, and Jina Reader. Real-SaaS cold-session S1b 2FA survival, Ubuntu Linux Docker S1c container-recreate persistence, native/model S4 prompt-injection probes, attended Crest/Yab MCP gates, and Ubuntu 24.04, Windows 11, and Omarchy native baselines are next.'
	}
} as const;
