export const agentBrowsersCopy = {
	seo: {
		title: 'Which Browser Should You Give an AI Agent? | Mark Longden',
		description:
			"18 browsers, 9 model routes, and 5 drivers benchmarked for AI agents on macOS. Helium hit 315/315 passes at under half Chrome's peak RAM."
	},
	hero: {
		eyebrow: 'macOS Apple M6 | 30 Nov to 3 Dec 2026',
		title: 'Stop giving AI agents Chrome',
		verdict:
			'Helium won my macOS benchmark with 315/315 strict passes across 45 model-driven batteries on under half the peak RAM of Chrome and Ego Lite. Chrome posted the fastest median wall time (113.7 s vs 135.6 s for Helium) and still accounted for 6 of the 7 failures across 931 confirmation tasks.'
	},
	verdict: {
		heading: 'The short answer',
		points: [
			'Run Helium 0.22.5.1 as your default agent browser on macOS. Across 45 Stage 2b batteries it cleared 315/315 tasks in strict order, held median CPU to 2.4%, and capped peak RSS at 2,048.3 MiB.',
			'Skip Chrome and Ego Lite unless raw battery speed matters more than stability and headroom. Chrome peaked at 5,443.3 MiB and accounted for 6 of the 7 Stage 2b failures; Ego Lite cleared 307/308 strict tasks while burning 20.6% median CPU and spiking to 5,435.2 MiB.',
			'Pick Claude Sonnet 5.5 on Claude Code (105/105 strict, 91.3 s median) for the best mix of speed and reliability, or Claude Mythos 5.2 (84.7 s, 104/105 strict) if raw speed comes first. The harness matters just as much as the model. Claude Opus 5.5 took 162.7 s median on Antigravity against 120.7 s on Claude Code and hit third-party quota limits in two cells.',
			'Use Playwright over CDP when you want the speed floor (13.13 s to 17.21 s across five browsers), and pick BrowserSkill MCP over CLI for the extension route. BrowserSkill MCP matched CLI reliability (35/35 on all five measured browsers) while cutting compact task replies on Chrome from 377,196 B down to 13,760 B.',
			'Run the driver on the same Mac as the browser if you can. Local Playwright lifted strict coverage from the 30/42 remote ceiling to 36/42 on Chrome, Brave, Helium, Opera, Comet, bundled Chromium and WebKit, with 42/42 under the capability score, at a 2.39 s to 2.89 s median per task. No local route got past the passive Cloudflare check in 69 scored trials.'
		]
	},
	stages: {
		stage0: {
			heading: 'Stage 0: Setup, install footprint, and idle RAM',
			question: 'How heavy is each browser before an agent even loads a page?',
			findings: [
				'All nine BrowserSkill-paired browsers passed 27/27 process-cold starts (3 each), connected cleanly, held a 60-second idle window, and disconnected without stragglers.',
				'Seven browsers sat in a tight idle band from 809 MiB (Ardia) to 1,094 MiB (Chromium). On disk, Helium was the smallest app bundle at 353 MiB, less than a quarter of Chrome at 1,486 MiB.',
				'Opera (2,557 MiB across 16 processes) and Comet (2,579 MiB across 19 processes) ate more than double the idle RAM of the rest before opening a single test page.'
			],
			caveats: [
				'Launch-to-connect upper bounds spanned 953 ms to 980 ms across all nine browsers, a 27 ms spread inside a 0.5 s polling interval, so Stage 0 gives no launch-speed ranking.',
				'RSS sums per-process memory and can double-count shared pages. A non-benchmark Ego Lite session was already running during the batch, so its cold starts may have hit warm OS caches.'
			]
		},
		stage1: {
			heading: 'Stage 1: Scripted core tasks (T0 to T5)',
			question:
				'With the model removed from the loop, which browsers finish core web tasks and cold Cloudflare checks reliably?',
			findings: [
				'Five browsers went 40/40 across the 360 scored BrowserSkill 0.6.0 trials, clearing all 5/5 cold incognito Cloudflare checks on T5: Brave, Chromium, Comet, Ego Lite, and Helium (355/360 passed overall).',
				'Chrome, Edge, and Opera all finished at 39/40. Chrome and Edge each stalled out on one incognito Cloudflare check, Chrome also dropped two runs on the unscored T2x click probe, and Opera failed a Daily Mail sync while needing 14 first-navigate fallbacks.',
				'Ardia finished last at 38/40 after dropping the first TodoMVC item twice. Ignore its 12.88 s task-median sum: it evicted incognito tabs from the Agent Window on every Cloudflare trial and fell back to a warm normal session.',
				'Scripted output tokens barely moved across browsers (87,251 on Chrome to 94,945 on Opera), whereas peak RAM ran from 2,298 MB on Brave to 7,825 MB on Ardia.'
			],
			caveats: [
				'Stage 1 token totals use a labelled characters-divided-by-four approximation, and the T4 token column was dropped by protocol rule because every browser landed within 5%.',
				'Five repeats per task on live public sites establish reliability gaps and memory spread rather than a fine-grained speed ranking.'
			]
		},
		stage1b: {
			heading: 'Stage 1b: Edge-case and capability coverage',
			question:
				'What breaks when an agent moves past simple forms to popups, nested frames, shadow DOM, dialogs, drag-and-drop, files, and ad-heavy pages?',
			findings: [
				'Seven browsers hit the 30/42 ceiling set by BrowserSkill 0.6.0 Remote mode across 378 coverage trials (253 passed overall): Brave, Chrome, Chromium, Comet, Edge, Ego Lite, and Helium.',
				'Every browser lost the same 12 trials to BrowserSkill Remote limits rather than browser bugs: file uploads and downloads returned unsupported across all 54 trials, geolocation paused for human approval in 24/27 runs, and PDFs exposed a viewport PNG with zero extractable text.',
				'Opera (23/42) and Ardia (20/42) fell well behind the pack. Opera failed every infinite-scroll and ad-heavy page trial plus one observation run; Ardia failed every drag-and-drop trial and dropped runs across popups, scroll, dialogs, hover, and key presses.',
				'Built-in blockers gutted network chatter on the ad-heavy weather page (C13), cutting Helium to 41 responses against 200 on Chrome and Ego Lite. Full-page Wikipedia screenshots (C14) exposed one quirk, with Helium (20.3 MB) and Ardia (20.6 MB) writing roughly triple the PNG size of the rest.'
			],
			caveats: [
				'Shared BrowserSkill Remote refusals on uploads, downloads, unapproved geolocation, and PDF text cap every browser at 30/42 regardless of browser quality.',
				'Popup content was readable in 25/27 trials, while explicit popup close succeeded in 0/27 under this route even though every owned session stopped cleanly.',
				'BrowserSkill network listings exposed request counts without byte totals, so C13 network payload bytes remain unmeasured.'
			]
		},
		stage1c: {
			heading: 'Stage 1c: Bot and fingerprint diagnostics',
			question: 'Do these browsers look like bots or leak tracking signals under BrowserSkill defaults?',
			findings: [
				'Under BrowserSkill defaults, every browser except Opera looked like a normal desktop session across 189 diagnostic trials: 0.9 on the reCAPTCHA v3 demo, zero Sannysoft failures, a Normal BrowserScan verdict, and 0% headless and stealth on CreepJS.',
				'EFF Cover Your Tracks split the field on shipped privacy defaults. Ardia, Brave, and Helium blocked tracking ads and invisible trackers with a randomised fingerprint in all three repeats; Comet blocked trackers with a unique fingerprint; Chrome, Chromium, Edge, Opera, and Ego Lite allowed both ads and trackers.',
				'All 27 WebRTC checks reported a public candidate with no local IP leak. Opera supplied all 11 incomplete readings in the batch.'
			],
			caveats: [
				'Every Stage 1c probe is an unscored diagnostic. Google demo reCAPTCHA scores depend on session context, and the AdBlockTest score mixes browser filters with shared DNS and network behaviour.',
				'Results reflect one macOS machine on one network under shipped default profiles.'
			]
		},
		security: {
			heading: 'Security and privacy: Static checklist (in progress)',
			question:
				'Which browsers stay current on security patches, keep built-in AI off your tabs by default, and minimise telemetry?',
			findings: [
				'This is a working 100-point static rubric across nine categories with large unresolved weights still open. Sandbox and site-isolation checks (10 points), enterprise policy controls, and update verification remain open across the table, so the chart shows verified floors and ceilings rather than a final rank.',
				'Verified floors currently top out with Helium (62-100) and bottom out at 12-69 for the Chromium development snapshot, which lacks an automatic stable update channel. Chrome sat at 39-81 because its initial test build (158.0.8127.37) trailed the wider M158 stable security release before updating mid-Stage 2b.',
				'Primary-source checks already turned up real product gaps. Comet shipped a milestone behind on Chromium 157, and Opera shipped with ad and tracker blocking switched off. Ego Lite dropped agent skill links into local skill folders at launch without asking and documents optional analytics that can include URLs and page content, while Dia documents proactive features that can send page context to AI partners without a chat prompt.'
			],
			caveats: [
				'Do not rank browsers by these partial intervals; unresolved categories can shift standings once corroborated against installed builds.',
				'Vivaldi 8.3.4191.47 sits on an M156 extended-stable base per source notes, and its onboarding blocker choice leaves the universal fresh-install default unresolved.'
			]
		},
		stage2a: {
			heading: 'Stage 2a: Nine-browser model screening',
			question: 'When real coding agents drive all nine browsers, which three earn a full confirmation run?',
			findings: [
				'Across 27 screening batteries (Opus 5.5 on Claude Code, Astra 6.2 on Codex, and Neon 4 on Antigravity at high effort), agents passed 188/189 ordinary tasks. Opera with Astra 6.2 accounted for the lone ordinary miss on Daily Mail.',
				'Three browsers cleared 21/21 ordinary tasks with the fastest median seven-task sums and advanced to Stage 2b: Ego Lite (66.6 s), Helium (78.6 s), and Chrome (82.2 s).',
				'Memory behaviour already gave away the ending. Opera peaked at 9,183.1 MiB during screening, while Helium stayed between 2,272.3 MiB and 2,620.2 MiB peak RSS across all three models.'
			],
			caveats: [
				'Each cell is a single screening battery. Cloudflare T5 was dropped before Stage 2b because Edge and Chrome omitted it, Ardia fell back to normal sessions, and Neon 4 stopped early at the interstitial three times.',
				'Comet resource sampling stopped after four startup rows, leaving zero battery RAM or CPU samples for Comet in Stage 2a.',
				'Antigravity did not expose provider token counts or a separate executed model ID for Neon 4.'
			]
		},
		stage2b: {
			heading: 'Stage 2b: Model-driven confirmation (headline result)',
			question:
				'Under five repeated batteries across nine high-effort model and harness routes, which browser and agent setup holds up?',
			findings: [
				'Helium 0.22.5.1 won outright across 133 completed batteries. It went 315/315 strict, held median CPU to 2.4%, and never crossed 2,048.3 MiB max peak RSS.',
				'Ego Lite took second on reliability at 307/308 strict (passing its lone miss on retry) with a 115.7 s median wall time. It paid for that speed in hardware, pulling 20.6% median CPU and spiking to 5,435.2 MiB peak RSS.',
				'Chrome posted the fastest median wall time at 113.7 s and still finished third. It produced 6 of the 7 task failures in the dataset (302/308 strict, all six on Codex routes) while carrying the heaviest memory footprint at 4,140.4 MiB median peak RSS.',
				'Among routes, Claude Sonnet 5.5 on Claude Code led the 100% strict field at 91.3 s median wall time, while Claude Mythos 5.2 ran fastest overall at 84.7 s with one retried miss. The harness split showed up cleanly on Claude Opus 5.5 (120.7 s on Claude Code vs 162.7 s on Antigravity, where quota ran out twice), and on Codex all six Chrome failures came from Astra 6.2 and Sol 6.2.'
			],
			caveats: [
				'The frozen 120-cell matrix kept each browser open across an 8-cell block, whereas the 15-cell Sonnet 5.5 addendum launched a fresh browser per cell; Sonnet speed and pass rates compare directly, while its lower 1,373.1 MiB median RSS reflects fresh launches.',
				'Two of 120 frozen cells (Opus 5.5 on Antigravity in Repetition 5 Chrome and Ego Lite) hit third-party Anthropic quota limits and stay recorded as allowance-exhausted with no substitution; three completed Ego Lite batteries are excluded from clean wall-time aggregates (two overlap cells, one bounded receipt).',
				'Chrome and Ego Lite received minor point updates mid-run while Helium stayed on 0.22.5.1, and battery wall times vary with whether a model steps interactively or batches commands into shell scripts.'
			]
		},
		stage3: {
			heading: 'Stage 3: Drivers compared (partial across the full matrix)',
			question:
				'How much do speed, payload size, and capability limits shift when you swap BrowserSkill for Playwright CDP, Playwright MCP, Chrome DevTools MCP, or agent-browser?',
			findings: [
				'Across the five browsers with complete four-driver cohorts (Chrome, Brave, Helium, Chromium, and Opera; 140/140 passed on each), Playwright over CDP always set the speed floor at 13.13 s to 17.21 s, with agent-browser second on all five. Playwright MCP and Chrome DevTools MCP trailed behind, while Edge finished 105/105 on the other three drivers after Playwright CDP reproduced a demo-login failure.',
				'Driver overhead showed up in both memory and payload size. Across measured cohorts, agent-browser capped driver peak RSS at 143.7 MiB against up to 404.0 MiB for Chrome DevTools MCP, which also returned the heaviest native payloads at up to 1,142.7 KiB per battery versus 464.9 KiB max for Playwright MCP.',
				'Inside BrowserSkill 0.6.0, MCP beat CLI on all five measured browsers with zero failures on either transport. On Chrome, median wall time dropped from 12.719 s on CLI to 11.934 s on MCP, and compact task replies shrank from 377,196 B to 13,760 B.',
				'Unscored capability pilots across six browsers exposed cross-host file I/O traps. Playwright MCP cleared uploads and infinite scroll on all six browsers, whereas Chrome DevTools MCP had no scroll tool in its 31-tool catalogue and agent-browser failed every cross-host upload with a zero-byte file. Playwright CDP saved 31-byte downloads on the browser host across all six browsers while returning artifact_unreadable on the driver host.'
			],
			caveats: [
				'Stage 3 is partial across the 15-browser roster. BrowserSkill CLI vs MCP has zero measured scores on Chromium, Opera, Ardia (permission denials), and Edge (preflight denial), and CDP cohorts remain incomplete or unverified on Comet, Vivaldi, Ego Lite, Ardia, Aside, Dia, Zen, and Safari.',
				'Capability pilots (C01 to C14) are single-run unscored observations rather than repeated measured scores; Playwright CDP missed 3/6 initial C02 editor reads before passing 8/8 in a paired readiness diagnostic.',
				'Direct Playwright CDP wire bytes were unavailable, and Helium four-driver timings ran alongside report-writing load on the driver host.'
			]
		},
		stage4: {
			heading: 'Stage 4: Driver and browser on the same Mac',
			question:
				'Once the driver runs on the same machine as the browser, which combination gives an agent the most capability, speed and reliability?',
			findings: [
				'Nine of 23 scored pairs reached 36/42 strict and 42/42 capability. Seven of them used the Playwright library (bundled Chromium, Opera, Comet, Brave, Chrome, Helium and WebKit), each with 21/24 core tasks. Playwright MCP on WebKit and on Firefox made up the other two.',
				'The Playwright library was the fastest route on every browser it reached. Bundled Chromium posted the lowest median task time at 2.39 s (p90 7.50 s), ahead of Opera at 2.43 s. MCP routes sat between 3.03 s and 4.47 s with p90 times up to 22.44 s. Vivaldi on Chrome DevTools MCP was slowest at 6.01 s and lowest at 23/42 strict.',
				'Payload size followed the driver, not the browser. Median output was 12 to 14 tokens per task on the Playwright library, about 2,000 on agent-browser, about 7,000 on Playwright MCP plus 6,072 tokens of tool definitions, and about 9,200 on Chrome DevTools MCP plus 8,102.',
				'Memory followed the browser. Median combined RSS was lowest on WebKit (621 MiB), Brave (796 MiB) and bundled Chromium (841 MiB) with the Playwright library, and highest on Comet (2,263 MiB) and Opera (1,896 MiB).',
				'BrowserSkill in local mode moved Helium, Ego Lite and Chromium from 30/42 to 36/42 strict by gaining upload and download, with 24/24 core tasks on each.',
				"The passive Cloudflare check (T5) failed in all 69 scored trials. In the headed diagnostics, all 25 pairs scored 0.9 on reCAPTCHA v3, all 25 were rated Robot by BrowserScan and all 25 failed sannysoft's WebDriver (New) row. WebKit was the only engine that exposed no public address over WebRTC."
			],
			caveats: [
				"23 of 126 matrix rows are scored. Four Edge routes are held because teardown could not be verified, nine failed the C01 eligibility check, 42 are held at setup (Gatekeeper assessment, unverified profile isolation, or no approved BiDi driver) and 48 are outside the drivers' reach. Chrome for Testing, chrome-headless-shell, Lightpanda, Obscura, Camoufox, BrowserOS neo, Opera Neon, Firefox Stable, Ego Lite and Ardia have no Stage 4 scores.",
				'Each pair has one warm-up and three measured runs, so small timing gaps are descriptive. Five pairs ran on the original harness and 18 on a corrected build that fixed MCP tool-list parsing; both used the same seed and tasks.',
				'Browser memory was not attributed on 205 of 1,656 scored task rows; memory medians use only the rows where it was.',
				'Stage 4.3 diagnostics are a single headed run per pair and unscored.'
			]
		}
	},
	candidates: {
		heading: 'Fifteen browsers tracked, nine through the full gauntlet',
		body: 'I tracked 15 desktop browsers on macOS and kept every disqualification on the record rather than hiding awkward rows. Nine Chromium-family browsers paired cleanly with BrowserSkill 0.6.0 and completed scripted core, coverage, diagnostic, and screening runs: Brave 1.100.59, Chrome 158.0.8127.37 (later 158.0.8127.107), Chromium 160.0.8194.0 (development snapshot), Comet 157.0.8103.366, Edge 158.0.4370.45, Ego Lite 0.6.4.22 (later 0.6.4.23), Helium 0.22.5.1, Opera 141.0.6089.33, and Ardia 0.2.49. Six others never reached core BrowserSkill trials: Vivaldi 8.3.4191.47, Safari 27.2, Zen 1.25b, Dia 1.58.2, Aside 1.0.1125.1, and the discontinued Atlas.'
	},
	method: {
		heading: 'How I ran it',
		paragraphs: [
			'Every browser ran headed on a Mac mini (Apple M6, 32 GB RAM) running macOS. Stages 0 to 3 drove it over the local network from a separate Ubuntu 24.04 PC between 30 November and 2 December 2026, and Stage 4 ran the driver on the same Mac on 3 December. Only one measured workload ran at a time. Each browser used its shipped defaults (including built-in content blockers) and a signed-out benchmark profile.',
			'Tasks T0 through T4 cover ordinary public pages: title read (example.com), Wikipedia infobox lookup, demo login, dropdown selection, delayed dynamic text, Daily Mail top headline extraction, and a multi-step React TodoMVC workflow. T5 adds a cold incognito Cloudflare managed challenge, Stage 1b adds 14 capability checks (popups, nested frames, shadow DOM, dialogs, hover, drag, keys, upload, download, infinite scroll, permissions, PDF, an ad-heavy weather page, and observation modes), and Stage 1c logs seven unscored bot and fingerprint diagnostics.',
			'Every Stage 2b confirmation battery ran from the same frozen seven-task prompt at high reasoning effort, with browser and model order randomised across five repetitions. Resource traces sampled each scoped browser process tree every two seconds and were hash-checked across both machines after teardown. When Antigravity hit its third-party Anthropic quota in Repetition 5, I left those two cells recorded as allowance-exhausted rather than substituting another route or paying for overage.',
			'Stage 4 scores every pair twice. The strict score keeps the published rules: a C11 geolocation prompt counts as needs-human, and C12 PDF text counts only through observation. The capability score lets the driver pre-grant geolocation and fetch and parse the PDF. C08 upload and C09 download use the same local action under both. Headless rows are never ranked against headed rows on T5 or diagnostics.'
		]
	},
	next: {
		heading: 'What comes next',
		body: 'macOS on Apple M6 is the first phase of a series I will keep running on real hardware. Next up are Ubuntu 24.04, Windows 11, and Omarchy, plus closing the open security-rubric checks and filling the remaining Stage 3 driver cells once browser-specific quirks stop getting in the way. The numbers on this page stand for macOS on 30 November to 2 December 2026; each new OS phase will land alongside it with its own receipts.'
	}
} as const;
