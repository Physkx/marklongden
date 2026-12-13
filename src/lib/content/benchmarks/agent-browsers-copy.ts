export const agentBrowsersCopy = {
	seo: {
		title: 'Best Browsers for AI Agents: 2026 Benchmark | Mark Longden',
		description:
			'18 macOS browsers, 33 drivers and 15 model setups tested for AI agents. Compare speed, RAM, token cost, 1Password autofill, bot checks and Chromium CVE patch gaps.'
	},
	hero: {
		eyebrow: 'macOS results | Linux & Windows in progress',
		title: 'AI Agent Browser Benchmarks',
		summary: 'Which browser should you give to your AI agents?',
		picks: [
			{ name: 'Brave', logo: 'brave', role: 'External agent drivers' },
			{ name: 'Cra', logo: 'cra', role: 'Built-in agent tools' },
			{ name: 'Firefox', logo: 'firefox', role: 'Traditional browsing' }
		]
	},
	summary: {
		notableMentions: [
			"Notable mentions: Ardia is a fast all-rounder that is improving rapidly, and Kernel is a strong pick when CAPTCHA solving and blind 1Password injection matter. Aside 2.0s built-in subagent swept 21/21 tasks in 34.3 seconds, outperforming dedicated agent frameworks like Stagehand v3 (25/35 in 66 seconds) and Skyvern (20/35). Meanwhile, Ego Lite passed 307/308 model tasks but silently symlinked agent skills into local folders on launch and failed all five signed-in profile restarts, Helium led on privacy while scoring low on security, and Chrome accounted for 6 of the 7 model-run failures.",
			'On the driver side, the Playwright library is the fastest option, though it lacks higher-level capabilities that you have to build yourself. BrowserSkill MCP cut response payloads by 15x to 28x compared with BrowserSkill CLI, shrinking ~90k-token runs to ~3.4k tokens while running faster too. If an agent only needs to read pages or PDFs without clicking, Jina Reader swept all 20 read tasks in 4.7 seconds for free, beating every full browser.',
			'For stealth and hygiene, standard CDP, Playwright, and MCP launches failed all 69 passive Cloudflare checks and were flagged as robots on every BrowserScan check, whereas BrowserSkill cleared them cleanly. Built-in ad blockers help agents as much as humans, cutting weather-page responses from 200 on Chrome down to 41 on Helium and 10 on Ardia. Finally, raw CDP and BiDi target listings exposed tabs from separate contexts on all 15 CDP Chromium browsers and Zen (with Yabs Unix socket the lone persistent exception), so profile separation still matters when mixing personal and agent browsing.',
			'DRM playback and Widevine support are not scored, since this benchmark rates browsers for agents to drive, not for people to watch video in.'
		],
		recommendationsHeading: 'Recommendations',
		recommendations: [
			{ text: 'For pairing a browser with an external agent driver, I recommend ' },
			{ text: 'Brave', emphasis: 'pick' },
			{ text: '. For a traditional browser, I recommend ' },
			{ text: 'Firefox', emphasis: 'pick' },
			{ text: '. For a purpose-built agentic browser, I recommend ' },
			{ text: 'Cra', emphasis: 'pick' },
			{ text: ' - it ships with built-in MCP and command-line tools, and used the least memory at idle: ' },
			{ text: '627 MB', emphasis: 'metric' },
			{ text: '. ' },
			{ text: 'Vercel agent-browser', emphasis: 'pick' },
			{ text: ' was the standout local driver, with ' },
			{ text: 'Tencent BrowserSkill', emphasis: 'pick' },
			{ text: ' the most capable for shared and remote browsing. ' },
			{ text: 'Claude Sonnet 5.5', emphasis: 'pick' },
			{ text: ' scored as the best LLM for driving your browser out of the models tested so far, with ' },
			{ text: 'GPT 6.1 Terra', emphasis: 'pick' },
			{ text: ' and ' },
			{ text: 'Claude Opus 5.5', emphasis: 'pick' },
			{ text: ' close behind.' }
		] as readonly { readonly text: string; readonly emphasis?: 'pick' | 'metric' }[],
		useCasePicksHeading: 'Quick picks by workload',
		useCasePicks: [
			{
				card: { label: 'Browser for external drivers', logos: ['brave'], highlight: '35/35 core tasks in 12.50 s' },
				useCase: 'Best browser for external agent drivers',
				pick: 'Brave',
				detail:
					'Top security (97/100) and strong privacy (87/100) with built-in 1Password trust, 35/35 core tasks in 12.50 s, 82/84 with retries on agent-browser (105.7 s), and 2,180.5 MB median peak RAM.'
			},
			{
				card: { label: 'Built-in MCP & CLI', logos: ['cra', 'aside'], highlight: '627 MB at idle for Cra' },
				useCase: 'Best native agentic browser (built-in MCP and CLI)',
				pick: 'Cra or Aside 2.0',
				detail:
					'Cra idles lowest at 627 MB, leads BrowserSkill core (35/35 in 10.77 s) and Speedometer 3.1 (76.2 runs/min), and ships built-in MCP/CLI with page JS off by default. Aside 2.0 adds a built-in subagent that swept 21/21 tasks in 34.30 s, plus a 4-tool MCP (13.43 s) and REPL CLI (14.42 s).'
			},
			{
				card: { label: 'Local drivers & MCP', logos: ['playwright', 'agent-browser', 'browserskill'], title: 'Playwright or agent-browser', highlight: 'BrowserSkill MCP passed 35/35 tasks' },
				useCase: 'Best local driver and MCP',
				pick: 'Playwright library, Vercel agent-browser, or BrowserSkill MCP',
				detail:
					'Playwright library / CDP is fastest and leanest (11.64 to 13.59 s, 427 agent tokens, zero schema) when you are happy to build higher-level helpers. Vercel agent-browser led local agent runs on Brave (82/84 with retries in 105.7 s, daemon at 143.7 MB or less), while Tencent BrowserSkill MCP swept 35/35 across 9 browsers (10.84 s on Cra) and cut CLI reply sizes 15x to 28x.'
			},
			{
				card: { label: '1Password & sign-in', logos: ['browserskill', '1password', 'kernel'], title: 'BrowserSkill or Kernel Cloud', highlight: '5/5 live logins with bsk-autofill' },
				useCase: 'Best signed-in and 1Password setup',
				pick: 'BrowserSkill + bsk-autofill (local/remote) or Kernel Cloud',
				detail:
					'Tencent BrowserSkill with bsk-autofill topped the handoff rubric (65/76), passing 5/5 live 1Password logins (24.21 s median), refusing 15/15 phishing decoys, and leaking 0 credentials. In the cloud, Kernel Managed Auth passed 5/5 demo logins (27.23 s median), authenticated 0/3 unlisted decoy domains, and signed into Cloudflare in 44.68 s.'
			},
			{
				card: { label: 'Cloud & APIs', logos: ['kernel', 'jina-reader'], title: 'Kernel Cloud or Jina Reader', highlight: '35/35 interactive, 20/20 read-only' },
				useCase: 'Best cloud browser and API',
				pick: 'Kernel Cloud (interactive) or Jina Reader (read and PDF)',
				detail:
					'Kernel Cloud microVMs swept 35/35 interactive tasks in 44.82 s median ($0.08 modelled per 100 runs at $0.06/hr list rate), survived 5/5 synthetic cold-VM profile reboots, and returned a live-view URL in 575.9 ms. For stateless pages and PDFs, Jina Reader swept 20/20 tasks in 4.71 s median for free (20 requests/min).'
			},
			{
				card: { label: 'LLM for browser tasks', logos: ['claude'], title: 'Claude Sonnet 5.5', highlight: '147/147 tasks on the first try' },
				useCase: 'Best LLM to drive a browser',
				pick: 'Claude Sonnet 5.5 (GPT 6.1 Terra and Opus 5.5 close behind)',
				detail:
					'Claude Sonnet 5.5 passed 147/147 tasks first try across five browsers (90.5 s median) at $2/$10 per million tokens. Claude Opus 5.5 matched 147/147 in 100.0 s at twice the price. GPT 6.1 Terra passed 98/105 first try and 104/105 with retries (103.7 s median).'
			}
		],
		faqHeading: 'Frequently asked questions',
		faqs: [
			{
				id: 'best-browser-for-coding-agents',
				question: 'Which browser should I give to Claude Code, Codex, or Antigravity?',
				answer:
					'Give them Brave if you drive the browser through an external tool, or Cra or Aside 2.0 if you want built-in MCP and CLI support. Brave topped security at 97/100, scored 87/100 on privacy, swept 35/35 scripted core tasks in 12.50 s, and passed 82/84 with retries using agent-browser. Cra idled lowest at 627 MB and led BrowserSkill core at 10.77 s with page JavaScript off by default.'
			},
			{
				id: 'playwright-mcp-vs-chrome-devtools-mcp-vs-agent-browser',
				question: 'Is Playwright MCP, Chrome DevTools MCP, or Vercel agent-browser better for AI agents?',
				answer:
					'Vercel agent-browser is the best local pick of the three. On Brave it led same-Mac agent runs at 82/84 with retries in 105.7 s with its daemon at 143.7 MB or less, though it uploaded zero-byte files in scripted checks. Playwright MCP passed remote uploads and scroll across six browsers, but carries 6,072 schema tokens. Chrome DevTools MCP carries 8,102 schema tokens, returned 1,142.7 KiB per run, and lacked a scroll tool.'
			},
			{
				id: '1password-blind-agent-login',
				question: 'How can an AI agent log in with 1Password without leaking plaintext passwords to the LLM?',
				answer:
					'Use blind autofill and avoid Playwright ARIA snapshots, which leaked filled plaintext passwords across all 14 tested Chromium browsers while native CDP trees redacted 15/15. Locally or remotely, BrowserSkill with bsk-autofill passed 5/5 live 1Password logins in 24.21 s median, refused 15/15 phishing decoys, and leaked 0 credentials. In the cloud, Kernel Managed Auth passed 5/5 demo logins in 27.23 s and authenticated 0/3 unlisted decoy domains.'
			},
			{
				id: 'lowest-ram-browser-parallel-agents',
				question: 'Which browser uses the least RAM when running parallel AI agents?',
				answer:
					'Cra used the least idle RAM at 627 MB, ahead of Crest at 648 MB and Ardia at 809 MB, while Zen idled at 2,983 MB. On scripted tasks, Crest peaked lowest at 1,118 MB. Under model-driven load, Helium peaked at 2,048.3 MB and Brave held a 2,180.5 MB median peak versus 2,785.3 MB on Cra and 4,140.4 MB median on Chrome.'
			},
			{
				id: 'why-stock-chrome-failed-model-runs',
				question: 'Why did stock Chrome fail more model-driven runs than Brave or Helium?',
				answer:
					'Stock Chrome lets ads and trackers through by default, hitting BrowserSkill\'s 200-response cap on the weather page versus 42 on Brave and 41 on Helium. Those ads drove 6 of the 7 navigation failures in five-repeat model confirmation (302/308, all on Codex), while Helium passed 315/315 first time. Chrome also hit the highest median peak RAM (4,140.4 MB) and trailed Brave 19/21 to 21/21 under GPT 6.1 Terra.'
			},
			{
				id: 'are-new-ai-browsers-safe-for-work',
				question: 'Are new AI browsers like Ace, Yab, and Comet safe to run on a work machine?',
				answer:
					'Not without isolation - all three carried material security or patch gaps. Ace ran Chromium 150, missing 2,274 fixes including 103 critical and 3 actively exploited flaws (47/100 security). Yab\'s public 0.51.0 build missed 737+ fixes and an exploited flaw with no Safe Browsing (51/100). Comet sat on Chromium 157 (434 missing fixes, 57/100) and phoned Datadog and Sentry.'
			}
		]
	},
	memory: {
		heading: 'Memory use',
		safariNote: 'Safari reports the highest memory reading across five runs, summing safaridriver and Safari/WebKit processes.',
		question: 'How much RAM do browsers and their drivers use at idle and during a run?',
		findings: [
			'Cra had the lowest median idle memory at 627 MB across 5 processes (105.9 MB settled macOS memory footprint), followed closely by Crest at 648 MB across 4 processes (181.9 MB footprint) and Ardia at 809 MB on 0.2.49 (913.1 MB with a 379.9 MB footprint idle on about:blank in 0.2.51-nightly.5). Aside used 1,039 MB idle memory (462.3 MB footprint), Vivaldi used 1,433 MB (672.8 MB footprint), and Zen used 2,983 MB (877.0 MB footprint).',
			'On scripted core tasks across 17 sampled browsers, peak memory ranged from 1,118 MB on Crest and 1,184 MB on Safari over direct drivers up to 5,475 MB on Opera and 6,583 MB on Ace in BrowserSkill Local. Ardia dropped from 7,825 MB on 0.2.49 Remote to 3,352 MB on 0.2.51-nightly.3 Local. In the nine-browser model screening, Opera peaked at 9,183.1 MB while Helium stayed between 2,272.3 and 2,620.2 MB.',
			'In model confirmation, Helium peaked at 2,048.3 MB while Ego Lite hit 5,435.2 MB and Chrome had the highest median peak at 4,140.4 MB. In the three-repeat follow-up, Brave held a 2,180.5 MB median peak versus 2,785.3 MB on Cra, while GPT 6.1 Terra peaked at 6,141.5 MB on Chrome and 6,500.4 MB on Ego Lite.',
			'Among local drivers, the agent-browser daemon peaked at 143.7 MB or less, Chrome DevTools MCP reached 404.0 MB, PinchTab used 75 MB, and Vibium used 53 MB.',
			'Aside 2.0 cut its combined browser-and-daemon peak to 2,337.1 MB, down from 1.0s separate 1,844 MB browser and 2,244 MB first-run daemon peaks (3.99 GiB combined).',
			'In the browser and driver matrix, WebKit and Brave used the least memory (621 MB and 796 MB), and Comet used the most (2,263 MB).'
		],
		caveats: [
			'Process memory sums every browser process and can count shared pages more than once. An open Ego Lite window may have warmed the macOS file cache.',
			'Comet stopped reporting memory after start-up in the nine-browser screening. Main confirmation runs reused open browsers, whereas the Sonnet follow-up started fresh each time (1,373.1 MB median).',
			'In the browser and driver matrix, browser processes went unmatched in 205 of 1,656 task runs.',
			'Desktop tools report peak memory at exit.'
		]
	},
	stages: {
		stage0: {
			heading: 'Browser setup, install size, and Speedometer 3.1',
			question: 'How much disk space does each browser take, how fast does it start, and how does it score on Speedometer 3.1?',
			findings: [
				'Helium had the smallest install at 334 MB, ahead of Chromium (378 MB), Ardia (407 MB), and Cra (410 MB), while Dia took 1,323 MB and Chrome took 1,486 MB.',
				'On Speedometer 3.1, Cra led at 76.2 runs/min ahead of Crest (75.1), Yab (73.6), Opera (71.8), and Dia (70.4). Safari (59.9), Zen (59.5), Chrome (59.3), Edge (58.8), and Brave (57.4) sat in the middle, while Ace on Chromium 150 (47.2) and the unsigned Chromium snapshot (45.0) trailed.'
			],
			caveats: [
				'Start-up checks polled every 0.5 s for the initial nine browsers (making 953 ms to 980 ms an upper bound), compared with 40 ms polling for the later eight, where Yab was fastest at 139 ms median.',
				'Signed-out Aside launches with no browser window, which pauses page animation frames on macOS, so Aside is held (*) on Speedometer 3.1.'
			]
		},
		stage1: {
			heading: 'Scripted core tasks',
			question: 'Without a model involved, how fast and reliably do all 18 local browsers finish the seven core tasks?',
			findings: [
				'Fifteen of the 18 measured browsers passed all 35/35 core tasks, led by Cra (10.77 s in BrowserSkill Local), Ardia (11.67 s), Dia (12.17 s over Playwright CDP*), Safari (12.36 s over safaridriver*), Helium (12.45 s), and Brave (12.50 s).',
				'Only three browsers dropped tasks: Opera scored 34/35 (13.83 s, missing one Daily Mail check), Zen scored 31/35 (12.45 s over WebDriver BiDi*, missing four demo logins), and Vivaldi scored 28/35 (18.28 s, missing three demo logins and four TodoMVC runs).',
				'On the earlier live Cloudflare check, nine browsers cleared 5/5 (Brave, Comet, Ego Lite, Helium, Chromium, Opera, Cra, Ardia, and Aside), while Chrome and Edge each cleared 4/5.',
				'Estimated output tokens over BrowserSkill CLI ranged from 86,733 (Chrome) to 96,788 (Ardia), compared with 238 over Playwright CDP (Crest and Dia), 347 on Yab Exec CLI, 862 on safaridriver, and 11,814 on Zen WebDriver BiDi.'
			],
			caveats: [
				'BrowserSkill drove 13 browsers (eight Remote and five Local), while Crest, Dia, Safari, Zen, and Yab ran over their native automation protocols (*).',
				'Each task ran five times after one warm-up on live public sites. The live Cloudflare check was not run on the seven later browsers: Ace, Crest, Dia, Safari, Vivaldi, Yab, and Zen (n/a*).'
			]
		},
		stage1b: {
			heading: 'Edge cases and browser features',
			question: 'What breaks across all 18 local browsers on popups, nested frames, shadow DOM, dialogs, drag-and-drop, files, PDFs, and ad-heavy pages?',
			findings: [
				'Ace (BrowserSkill Local), Dia (Playwright CDP*), and Zen (WebDriver BiDi*) tied at the top with 36/42 feature passes, ahead of Aside and Cra (33/42) and Ardia and Crest (32/42). Eight others, including Safari, scored 30/42, while Vivaldi (27/42), Opera (23/42), and Yab (21/42) trailed.',
				'Only Zen (3/3 in 1.58 s) and Yab (3/3 in 0.56 s) exposed readable PDF text in-browser; all 16 Chromium and WebKit browsers rendered PDFs without readable page text (0/3).',
				'BrowserSkill Local unlocked file upload and isolated download on Ace and Aside, lifting Ace to 36/42. Cra\'s custom download handler blocked BrowserSkill\'s download hook, though its native MCP and CLI passed both download and PDF export. Ardia\'s original Local trial selected a zero-byte file link that returned 404 on follow-up, and nightly.4 saved a different file in 3/3.',
				'Built-in ad blockers cut weather-page network responses from BrowserSkills 200-entry cap (and 379 uncapped on Dia) down to 72 on Cra, 42 on Brave, 41 on Helium, and 10 on Ardia.',
				'On four tricky DOM checks (iframe upload, cascading selects, a cookie overlay, and an ARIA multi-select), nine browsers swept 12/12 on both Playwright and Raw CDP, while Helium scored 9/12 after aborting the cascading-select submit. Follow-up runs added 12/12 on Zen (WebDriver BiDi) and on Chrome and Brave (Playwright MCP).'
			],
			caveats: [
				'Every feature check ran three times under shipped defaults, leaving location prompts unapproved.',
				'BrowserSkill caps its network response log at 200 entries, Playwright CDP logs uncapped counts, and safaridriver exposes no network counter.'
			]
		},
		security: {
			heading: 'Security and privacy',
			question: 'Which browsers defend against exploits, phishing, and supply-chain risks versus tracking and data collection?',
			findings: [
				'On the 100-point security score, Brave (97), Edge (95), Cra (94), Safari (92), Zen (91), Chrome (90), and upgraded Dia (81, 0 missing security fixes) led Crest (80, 0 missing fixes and locked-down MCP, held back by Safe Browsing shipping off), Aside (79), and Ardia (74).',
				'Helium led on privacy at 93/100 (ahead of Brave and Zen at 87, and Ardia at 81), and scored 74/100 on security, level with Ardia. Chromium security releases reach it about a day after Chrome, and its built-in uBlock fork runs with most component privileges removed. It loses points because its ungoogled-chromium base strips out Safe Browsing and its updates stay pointed at a dummy URL until you accept cloud services in helium://setup.',
				'Chromium security patch checks separated up-to-date builds with 0 missing fixes (Cra, Aside, Helium, Chrome, Crest, Dia, Ardia, and Chromium) from lagging builds: Comet on Chromium 157 missed 434 fixes, Vivaldi on Extended 156 missed 737 (1 known exploited flaw unless backported*), Yab scored 51/100 (its public 0.51.0 download misses 737+ fixes and an exploited flaw, and even tested 0.58.0 misses 229 fixes with no Safe Browsing or patch schedule), and Ace on Chromium 150 (47 security, 30 privacy) sat eight milestones behind Chrome 158, missing 2,274 fixes including 103 critical and 3 actively exploited flaws.',
				'In 10 s first-launch network captures, Helium contacted 0 external hosts and Crest contacted only 2 Chromium updater hosts. Yabs headless daemon made 0 requests, but every GUI launch sends a non-opt-out ping with a persistent install ID and your Mac account first name. Comet phoned Datadog and Sentry (57 security, 37 privacy), Ego Lite phoned Sentry (46 security, 30 privacy), Ace made 9 requests to browser.ace.ai, and Opera hit 11 proxy hosts plus 7 direct bypass hosts (68 security, 26 privacy).'
			],
			caveats: [
				'Scores cover all 18 local browsers on two separate 100-point scales.',
				'Fresh profiles had not finished downloading Safe Browsing blocklists within 2.5 s of launch, so Safe Browsing defaults were checked directly in each browsers runtime settings where exposed.'
			]
		},
		stage2a: {
			heading: 'Nine-browser agent screening',
			question: 'When coding agents drive nine browsers, which three advance to full confirmation?',
			findings: [
				'Across 27 runs with Opus 5.5, Astra 6.2, and Neon 4, agents passed 188/189 tasks, missing only Daily Mail on Opera.',
				'Ego Lite (66.6 s), Helium (78.6 s), and Chrome (82.2 s) swept 21/21 fastest and advanced.'
			],
			caveats: [
				'Each pair ran once. The Cloudflare check was dropped after Edge and Chrome skipped it and Neon 4 stalled three times.'
			]
		},
		stage2b: {
			heading: 'Model-driven confirmation',
			question: 'Which browsers and model setups completed the most tasks, and how fast were they?',
			findings: [
				'In the five-repeat set (133 runs), Helium passed 315/315 tasks first time at 2.4% median CPU, ahead of Ego Lite (307/308, 115.7 s, 20.6% CPU) and Chrome (302/308, 113.7 s, 6 of 7 failures, all on Codex).',
				'In the three-repeat Mac follow-up (387/399 first-try, 398/399 with retry), Brave and Cra tied at 165/168 first-try (98.2%), with Brave faster overall (106.0 s vs 118.0 s median) and sweeping 168/168 with retry.',
				'All 18 Antigravity follow-up runs (Gemini 4 Hydrogen, Neon, and Carbon) passed 126/126 first-try, led by Hydrogen at 108.1 s on Brave and 115.0 s on Cra, matching Claude Sonnet 5.5 (42/42, 81.4 s) and Claude Opus 5.5 (42/42, 90.8 s).',
				'With GPT 6.1 Terra across five browsers (98/105 first-try, 104/105 with retry), Brave swept 21/21 in 93.5 s, ahead of Cra (20/21, 102.2 s), Ego Lite (20/21, 100.2 s), Chrome (19/21, 113.7 s), and Helium (18/21, 129.6 s).',
				'GPT 6.3 Astra Low on Codex passed 83/84 tasks in order over BrowserSkill MCP and 84/84 with retries. The 12 runs took 73.8 to 127.6 s, with a 95.2 s median. Only the Helium login needed a later retry.',
				'At high effort over BrowserSkill MCP (60 runs), DeepSeek V4.1 Flash (96.7 s), Claude Haiku 5.5 (98.8 s), and MiniMax M3.1 Flash (165.1 s) each passed 105/105 in order, and GPT 6 Luna passed 103/105 (177.8 s), for 418/420 overall and 367/420 on the first attempt.'
			],
			caveats: [
				'CLI results combine 133 runs across two hosts with 57 runs on the same Mac. Three runs with overlapping sessions or incomplete timing count towards passes only.',
				'Two Opus 5.5 runs hit Anthropic quota limits, and Chrome and Ego Lite auto-updated mid-run in the five-repeat set.',
				'Astra Low ran three times each on Helium (85.3 s median), Chrome (92.8 s), Ardia (105.4 s) and Brave (106.8 s). Of 84 first attempts, 70 passed, 13 were unclear and one failed. Codex memory was enabled.',
				'The high-effort MCP runs used Chrome, Ego Lite and Helium. Two Haiku runs stopped to question the request and were rerun.'
			]
		},
		stage3: {
			heading: 'Drivers compared',
			question: 'How do browser drivers compare on speed, output size, and features?',
			findings: [
				'Playwright CDP led the launched drivers (12.15 s to 13.17 s), ahead of agent-browser (14.17 s to 15.52 s) and both MCP servers (17.46 s to 19.87 s).',
				'BrowserSkill swept 35/35 on ten browsers, led by Cra at 10.84 s on MCP, and BrowserSkill MCP cut reply sizes 15x to 28x over BrowserSkill CLI.',
				'Playwright MCP returned 464.9 KiB per run against 1,142.7 KiB for Chrome DevTools MCP, and passed remote uploads and scroll across all six browsers.',
				'Chrome DevTools MCP lacked a scroll tool, agent-browser uploaded zero-byte files, and Playwright CDP saved unreadable 31-byte downloads.'
			],
			caveats: [
				'Remote two-host runs and same-Mac local runs (*) stay in separate tables below.',
				'Task times exclude launch and shutdown; BrowserSkill attaches to an already-open browser.'
			]
		},
		stage3b: {
			heading: 'More drivers on the same Mac',
			question: 'How do other local drivers compare with Playwright over CDP?',
			findings: [
				'Thirty-two of 34 local routes swept 35/35, led by Playwright CDP on Edge (11.64 s), while Interceptor CLI (17.75 s, 34/35 active-tab parity; 25/35 in default background-tab mode) and Zen (31/35 over WebDriver BiDi) each dropped tasks.',
				'Scripting libraries finished within 2 s of Playwright, while local proxies like Vibium (14.64 s) and PinchTab (15.89 s) ran 2 s to 4 s slower.',
				'Built-in drivers all swept 35/35 once approved, including Aside MCP (13.43 s), Cra MCP (16.47 s), Yab Exec CLI (18.37 s), Ardia CLI (20.60 s on 0.2.51-nightly.3, 12.44 s on nightly.5), and attended Crest MCP (20.91 s, 3 ms warm open, 4,561 tokens).',
				'Playwright CLI trailed at 49.64 s (90,800 tokens).'
			],
			caveats: [
				'Zendriver disables Chrome site isolation by default, agent-chrome listens unauthenticated locally, and PinchTab and Stagehand force-stops kill matching Chrome processes machine-wide.',
				'Interceptor 2.1.20 (macOS-only, Elastic-2.0) requests 28 Chrome permissions and injects 2.2 MB of MAIN-world scripts (2,502.5 MB peak Chrome RSS); in WebSocket fallback without the system Native Messaging manifest, periodic connectNative retries aborted in-flight commands, and plain interceptor type without --secret logged plaintext passwords to daemon.log.'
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
				'Only 23 of 126 pairings are scored - four Edge pairs await confirmed shutdown, nine failed to open a new tab, 42 were not tested, and 48 are unsupported.',
				'Five pairs used the original runner and 18 used a build fixing MCP tool-list reads, with the same seed across three measured runs.'
			]
		},
		stage4b: {
			heading: 'Agents on the same Mac',
			question: 'How do model-driven agents perform when browser, driver, and agent share one Mac?',
			findings: [
				'Playwright library led on the first try (73/84, 108.4 s). On Brave, agent-browser was fastest (105.7 s) and led with retries (82/84).',
				'Playwright MCP on WebKit passed 70/84 first try but took 375.6 s. Browser-use went from 48/84 to 74/84 with retries (184.5 s).',
				'Sonnet 5.5 passed the most tasks (81/84 with retries) and Mythos 5.2 was fastest (92.7 s). Gemini 4 Hydrogen came second (77/84, 178.8 s) with the only perfect cell, 21/21 on Playwright library, and closed cleanly in all 12 runs, as did Sol (216.7 s).',
				'Skyvern on Chrome trailed at low effort: Sol passed 20/35 and Sonnet 5.5 passed 15/35.'
			],
			caveats: [
				'WebKit included start-up in task one; the other three setups bypassed macOS Keychain prompts.',
				'Gemini 4 Hydrogen ran six days after the other models.'
			]
		},
		extensions: {
			heading: 'Extension drivers on Helium',
			question: 'How do browser-extension drivers compare?',
			findings: [
				'Chrome MCP Server finished in 16.58 s (7,917 output tokens) against 36.32 s (10,395 tokens) for Browser Control.',
				'OMP browser relay was not tested because its installer edits Chrome profile and keychain state.'
			],
			caveats: [
				'Signed Chrome blocks unpacked-extension flags, so both ran on Helium.'
			]
		},
		desktop: {
			heading: 'Desktop control tools',
			question: 'How fast do desktop tools drive a Mac window?',
			findings: [
				'Interceptor 2.1.20 (interceptor-bridge) led on action latency (37.8 ms windows, 57.4 ms screenshot, 126.8 ms click, 36.3 ms typing, 108.1 ms checkbox) with zero retries and was the only tool to select Option 2 in the pop-up menu (5/5 in 603.3 ms).',
				'Peekaboo read the window tree fastest (66 ms vs 97 ms on Interceptor and 2,294 ms on agent-desktop), while agent-desktop used the fewest tree tokens (564 vs 967 on Interceptor and 2,112 on Peekaboo).',
				'agent-desktop ran with zero retries and the lowest memory (15.2 MB); Peekaboo retried in 3/5 runs and neither agent-desktop nor Peekaboo applied the pop-up menu pick.'
			],
			caveats: [
				'Interceptor macos_tree included the global macOS Apple menu bar (Recent Items and user full name, 79 nodes / 967 tokens) inside the app tree, and its 43.3 MB standalone daemon runs alongside the 56.6 MB bridge.'
			]
		},
		signedIn: {
			heading: 'Signed-in profiles, 1Password & blind secret injection, and handoff',
			question:
				'How well do browsers keep signed-in sessions, work with 1Password and blind logins, block phishing decoys, and hand step-up checks to a human?',
			findings: [
				'Sixteen of 18 local browsers kept both session cookies and IndexedDB across all 5/5 profile restarts, led by Dia (96.3 ms), Crest (97.2 ms), Brave (101.8 ms), and Cra (104.2 ms), with Helium slowest at 930.8 ms. Safari wiped cookies when its session closed (0/5), and Ego Lite failed profile-only cookie restoration in a fresh home folder (0/5)*.',
				'With 1Password across all 18 browsers, 6 Chromium browsers (Brave, Chrome, Edge, Dia, Comet, Vivaldi), Safari, and Zen worked with built-in trust. Eight other notarised Chromium browsers required manual approval in 1Password settings, Yab had partial extension support (shipping its own user-confirmed blind login tools instead), and unsigned Chromium was rejected by Touch ID verification.',
				'For secret safety, native CDP accessibility trees (15/15) and Yab snapshots redacted filled password fields, whereas Playwrights ARIA snapshots leaked filled plaintext passwords across all 14 tested Chromium browsers. Only Cra and Crest disabled arbitrary page JavaScript execution by default.',
				'Yab was the only persistent local browser whose automation socket hid personal tabs from other contexts; raw protocol listings exposed separate-context tabs on all 15 CDP Chromium browsers and Zen. Cold sign-in ranged from 100.0 ms on Zen to 3,372.1 ms on Safari, with 70/75 virtual passkeys verified across 14 of 15 Chromium browsers.',
				'When a session cookie expired mid-task, nine browsers passed 5/5 on both Playwright and Raw CDP (7 to 12 ms detection over Raw CDP), while Helium timed out on Playwright and its Raw CDP warm-up. Follow-up runs added 5/5 on Zen (WebDriver BiDi, 49 ms) and on Chrome (608 ms) and Brave (607 ms) via Playwright MCP.'
			],
			caveats: [
				'Signed-in tests used an isolated local test site with no personal accounts touched, testing browser restarts rather than OS reboots or third-party 2FA prompts.',
				'Phishing decoys tested autofill refusal on wrong hosts, wrong ports, and downgraded text password fields. Cold sign-in times include page load, passkey setup where enabled, and password plus TOTP login.',
				'Mobile takeover (390 px viewport, 453 px on Vivaldi) checks responsive layout on desktop engines, not real iOS Safari behaviour.',
				'Crest MCP and Yab MCP stay blocked until a person approves agent access in browser settings.'
			]
		},
		cloudApis: {
			heading: 'Cloud microVMs, Stagehand v3 SDK, and extraction APIs',
			question:
				'How do cloud browsers, agent SDKs, and read-only extraction APIs trade speed, pass rate, and cost against local browsers?',
			findings: [
				'Kernel Cloud headless microVMs swept 35/35 tasks in 44.82 s median ($0.08 modelled per 100 runs* at $0.06/hr list rate*), passed remote upload, survived 5/5 synthetic cold-VM profile reboots plus attended real-SaaS cold reboots (3/3 on Cloudflare in 11.54 s with 0 2FA/Turnstile prompts, 2/3 on GitHub with 1 25 s timeout and 0 re-auth prompts), and returned a live-view URL in 575.9 ms* for visible sessions. Its live 1Password Managed Auth passed 5/5 demo logins (27.23 s median), authenticated 0/3 unlisted decoy domains, and signed into Cloudflare in 44.68 s.',
				'Aside 2.0s built-in subagent swept 21/21 tasks in 34.30 s median on a fresh agent profile (cost and tokens unreported*). That outpaced Stagehand v3 SDK on local headless Chrome, which scored 25/35 with GPT 6.2 Sol in 65.99 s ($14.50 modelled per 100 runs*).',
				'On the four read-only and PDF tasks, Jina Reader passed 20/20 in 4.71 s median (56,660 tokens, free at 20 requests/min*). Firecrawl passed 20/20 in 12.92 s uncached when paced to its 10 requests/min free limit* (111,132 estimated tokens, $2.13 modelled per 100 runs* at Hobby rates*), whereas an unpaced burst passed the first 10 scrapes and failed the rest with empty output (6/20 measured).',
				'Using a live 1Password vault, BrowserSkill with bsk-autofill on remote Helium passed 5/5 demo logins in 24.21 s median, refused 15/15 phishing decoys, leaked 0 credentials in tool output, and blind-filled Cloudflare login in 23.29 s*. Self-hosted Docker browsers (Steel, Browserless OSS, kernel-images) and unprovisioned cloud services (Browserbase, Browser Use Cloud, Hyperbrowser, E2B Desktop, Boat) were not tested.'
			],
			caveats: [
				'Kernel Cloud averaged 205.2 ms per round trip and 44.82 s across seven tasks versus 11.96 s on local Playwright CDP. Its launch timers stop at response headers (browser connection added 1,269.5 ms median), profile persistence was checked on example.com rather than third-party 2FA, one passive Cloudflare Turnstile check held on datacentre egress*, and the file download was cancelled when Playwright did not return it. Whole-run times include shutdown for Safari, Kernel Cloud, and Stagehand v3, while local Chrome stops before its 0.304 s teardown.',
				'Firecrawl and Jina Reader were scored only on the four read and PDF tasks, not interactive logins or forms. Rate-limit pacing pauses (3.1 s for Jina, 6.5 s for Firecrawl) are excluded from task times.',
				'Stagehand v3 ran with self-healing and server caching off and a fresh local cache per run, while allowing within-run action caching and provider prompt caching.'
			]
		}
	},
	candidates: {
		heading: 'Eighteen browsers measured',
		body: 'I measured 18 macOS browsers and marked every blocker with an asterisk (*). All 18 have scripted, feature, signed-in, 1Password, security, privacy, and network measurements. Thirteen ran through BrowserSkill (eight Remote plus Cra, Ardia, Aside, Ace, and Vivaldi in Local mode), while five ran over their native protocols: Crest (Playwright CDP, 35/35 in 13.18 s, Crest MCP held behind user consent*), Dia (Playwright CDP, 35/35 in 12.17 s, 96.3 ms warm sign-in), Safari (safaridriver, 35/35 in 12.36 s), Zen (WebDriver BiDi, 31/35 in 12.45 s, 3/3 PDF text), and Yab (Yab Exec CLI, 35/35 in 18.35 s, 3/3 PDF text, 0 personal-tab leak).'
	},
	method: {
		heading: 'How I ran it',
		paragraphs: [
			'Every local test ran sequentially on one Mac mini (Apple M6, 32 GB RAM, macOS) from 30 November to 13 December 2026 using isolated profiles and shipped defaults. All 18 browsers also went through local sign-in checks, 1Password and password-redaction checks, security patch and Safe Browsing audits, 10 s first-launch network captures, macOS memory footprint checks, and Speedometer 3.1.',
			'Scripted tasks ran one warm-up plus five repeats (three for feature checks and Safari) on fixed public sites. Model runs used a seven-task prompt with high reasoning except for GPT 6.3 Astra Low. Main confirmation used five repeats. Cra, Brave, GPT 6.1 Terra, Astra Low and the same-Mac driver tests used three. Stagehand v3 ran scripted calls.',
			'Browser-driver pairs have two scores: strict mode keeps defaults, while capability mode pre-approves location and reads downloaded PDFs. CLI scores count first tries. MCP scores count tasks completed before the next task starts. Both also count passes after retries.'
		]
	},
	next: {
		heading: 'What comes next',
		body: 'macOS results now cover all 18 local browsers across Scripting, Signed-In, Drivers, Memory, and Security & Privacy, alongside the Cra, Brave, and GPT 6.1 Terra model follow-up, same-Mac driver runs, mid-task session expiry and DOM edge cases, 1Password blind login, security audits, Speedometer 3.1, Kernel Cloud, Stagehand v3, Firecrawl, and Jina Reader. Next up: real-SaaS 2FA persistence, Linux Docker container restarts, prompt-injection tests, interactive Crest and Yab MCP gates, and native baselines on Ubuntu 24.04, Windows 11, and Omarchy.'
	}
} as const;
