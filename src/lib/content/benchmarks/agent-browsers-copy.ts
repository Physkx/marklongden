export const agentBrowsersCopy = {
	seo: {
		title: 'Browser Automation Benchmarks | Mark Longden',
		description:
			"14 browsers, 23 drivers, 2 desktop tools and 9 models tested for AI agents on macOS. Helium passed 315/315 tasks using less than half Chrome's peak memory."
	},
	hero: {
		eyebrow: 'Tested on macOS | Windows, Ubuntu, Omarchy next',
		title: 'Browser Automation Benchmarks',
		summary:
			'Which browser should you give to your AI agents?'
	},
	summary: {
		verdict: [
			{
				tab: 'models',
				label: 'For an AI agent: Helium.',
				text: 'Passed 315/315 tasks first time across 133 model-driven runs, with peak memory never above 2,048.3 MiB.'
			},
			{
				tab: 'machines',
				label: 'Fastest driver: the Playwright library.',
				text: 'Fastest on every browser it supported. Bundled Chromium had the lowest median task time at 2.39 s.'
			},
			{
				tab: 'models',
				label: 'Same-Mac agent driver: agent-browser.',
				text: 'Passed 62/63 tasks with retries across three models on Brave, at 92.1 s median per run. The Playwright library was as fast with the least driver output.'
			},
			{
				tab: 'models',
				label: 'Most failures: Chrome.',
				text: '6 of the 7 task failures in the model-driven runs, all on Codex, and the highest median peak memory at 4,140.4 MiB.'
			},
			{
				tab: 'browsers',
				label: 'Lightest: Ardia at idle, Helium on disk.',
				text: "Ardia idled at 809 MiB. Helium is the smallest install at 353 MiB, under a quarter of Chrome's 1,486 MiB."
			},
			{
				tab: 'bot-verification',
				label: 'Blocks trackers by default: Ardia, Brave and Helium.',
				text: 'Blocked tracking ads and invisible trackers with a randomised fingerprint in all three EFF runs.'
			}
		]
	},
	stages: {
		stage0: {
			heading: 'Setup, install size, and idle memory',
			question: 'How heavy is each browser before an agent even loads a page?',
			findings: [
				'All nine browsers paired with BrowserSkill passed 27/27 fresh starts (3 each). Every browser connected cleanly, sat idle for 60 seconds, and closed without leaving background processes behind.',
				'Seven browsers used a similar amount of idle memory, from 809 MiB (Ardia) to 1,094 MiB (Chromium). On disk, Helium was the smallest app at 353 MiB, less than a quarter the size of Chrome at 1,486 MiB.',
				'Opera (2,557 MiB across 16 processes) and Comet (2,579 MiB across 19 processes) used more than double the idle memory of the rest before opening a single test page.'
			],
			caveats: [
				'Start-up times were checked every 0.5 s, so the recorded times (953 ms to 980 ms) are upper limits. Because that 27 ms gap is smaller than the 0.5 s check interval, these tests cannot rank launch speed.',
				'Memory totals add up each browser process separately and can count shared memory more than once. Another Ego Lite window was already open during testing, so its fresh starts may have used already-cached files in macOS.'
			]
		},
		stage1: {
			heading: 'Scripted core tasks (T0 to T5)',
			question:
				'Without an AI model involved, which browsers finish core web tasks and fresh Cloudflare checks reliably?',
			findings: [
				'Five browsers scored 40/40 across the 360 scored BrowserSkill 0.6.0 tests (355/360 passed overall), clearing all 5/5 fresh private-window Cloudflare checks on T5: Brave, Chromium, Comet, Ego Lite, and Helium.',
				'Chrome, Edge, and Opera all finished at 39/40. Chrome and Edge each stalled on one private-window Cloudflare check, and Chrome also failed two runs of the unscored T2x click check. Opera failed one Daily Mail page check and needed a fallback on its first page load 14 times.',
				'Ardia finished last at 38/40 after losing the first TodoMVC item twice. Ignore its 12.88 s combined task time: it moved private tabs out of the agent window on every Cloudflare test and fell back to a normal browser session instead of a fresh private one.',
				'Estimated output tokens barely changed across browsers (87,251 on Chrome to 94,945 on Opera). Peak memory varied widely, from 2,298 MB on Brave to 7,825 MB on Ardia.'
			],
			caveats: [
				'Scripted token totals are estimates made by dividing raw character counts by four. The T4 token column was left out under our test rules because every browser landed within 5% of the others.',
				'Five repeats per task on live public sites show clear gaps in reliability and memory use, but they are too small a sample for fine speed rankings.'
			]
		},
		stage1b: {
			heading: 'Edge cases and browser features',
			question:
				'What breaks when an agent moves past simple forms to popups, nested frames, shadow DOM elements, browser dialogs, drag-and-drop, files, and ad-heavy pages?',
			findings: [
				'Seven browsers reached the 30/42 ceiling set by BrowserSkill 0.6.0 in Remote mode across 378 tests (253 passed overall): Brave, Chrome, Chromium, Comet, Edge, Ego Lite, and Helium.',
				'Every browser lost the same 12 tests because of BrowserSkill Remote mode limits rather than browser bugs. File uploads and downloads were unsupported in all 54 tests, location requests paused for human approval in 24/27 runs, and PDFs only returned a screenshot with no readable text.',
				'Opera (23/42) and Ardia (20/42) fell well behind. Opera failed every infinite-scroll and ad-heavy page test plus one page-reading test. Ardia failed every drag-and-drop test and dropped runs on popups, scrolling, dialogs, hover, and key presses.',
				'Built-in ad blockers cut network traffic sharply on the ad-heavy weather page (C13), dropping Helium to 41 responses compared with 200 on Chrome and Ego Lite. Full-page Wikipedia screenshots (C14) showed one quirk: Helium (20.3 MB) and Ardia (20.6 MB) produced PNG files about three times larger than the other browsers.'
			],
			caveats: [
				'Because BrowserSkill Remote mode blocks uploads, downloads, unapproved location prompts, and PDF text reading across the board, every browser is capped at 30/42 here.',
				'Agents could read popup windows in 25/27 tests, but closing a popup directly succeeded in 0/27 tests. Every browser session still shut down cleanly afterwards.',
				'BrowserSkill only reported the number of network requests, not their size in bytes, so total data downloaded on C13 was not measured.'
			]
		},
		stage1c: {
			heading: 'Bot detection and tracking checks',
			question: 'Do these browsers look like bots or leak tracking signals under BrowserSkill defaults?',
			findings: [
				'Under BrowserSkill defaults, every browser except Opera looked like a normal desktop browser across 189 checks. Each scored 0.9 on the reCAPTCHA v3 demo, had zero Sannysoft failures, got a Normal verdict from BrowserScan, and showed 0% headless and stealth flags on CreepJS.',
				'EFF Cover Your Tracks split the field on default privacy settings. Ardia, Brave, and Helium blocked tracking ads and invisible trackers with a randomised browser fingerprint in all three runs. Comet blocked trackers with a unique fingerprint, while Chrome, Chromium, Edge, Opera, and Ego Lite allowed both ads and trackers.',
				'All 27 WebRTC checks exposed a public IP address without leaking a local IP address. Opera accounted for all 11 incomplete readings in the set.'
			],
			caveats: [
				'Every bot and tracking check is unscored and recorded for information only. Google demo reCAPTCHA scores depend on session context, and AdBlockTest scores mix browser blockers with shared DNS and network behaviour.',
				"Results reflect one macOS machine on one network using each browser's default settings."
			]
		},
		security: {
			heading: 'Security and privacy: Checklist (in progress)',
			question:
				'Which browsers stay up to date on security patches, keep built-in AI off your tabs by default, and minimise data collection?',
			findings: [
				'This is a working 100-point checklist across nine categories, and many checks are still unfinished. Sandbox and site-isolation checks (10 points), business policy controls, and update checks are still open across the board. The chart shows confirmed minimum scores and possible maximums rather than a final ranking.',
				'Confirmed minimum scores currently top out with Helium (62-100) and sit lowest at 12-69 for the Chromium development snapshot, which has no automatic stable update channel. Chrome scored 39-81 because its initial test version (158.0.8127.37) trailed the main Chromium 158 stable security release before updating partway through the model-driven runs.',
				'Checks of vendor docs and installed builds already turned up real gaps. Comet shipped a major version behind on Chromium 157, and Opera shipped with ad and tracker blocking turned off. Ego Lite added agent skill links into local folders at launch without asking and documents optional analytics that can include URLs and page content. Dia documents proactive features that can send page context to AI partners without a chat prompt.'
			],
			caveats: [
				'Do not rank browsers by these partial score ranges. Unfinished checks can change the order once we verify them against the installed browsers.',
				'Release notes place Vivaldi 8.3.4191.47 on an older Chromium 156 extended-support base. Its first-run setup asks you to pick a blocker level, so it has no single fresh-install default to score.'
			]
		},
		stage2a: {
			heading: 'Nine-browser agent screening',
			question: 'When real coding agents drive all nine browsers, which three earn a full confirmation run?',
			findings: [
				'Across 27 screening runs (Opus 5.5 on Claude Code, Astra 6.2 on Codex, and Neon 4 on Antigravity at high effort), agents passed 188/189 ordinary tasks. The only miss was on Daily Mail using Opera with Astra 6.2.',
				'Three browsers passed all 21/21 ordinary tasks with the fastest median seven-task totals and moved on to the confirmation runs: Ego Lite (66.6 s), Helium (78.6 s), and Chrome (82.2 s).',
				'Memory use already showed where things were heading. Opera peaked at 9,183.1 MiB during screening, while Helium stayed between 2,272.3 MiB and 2,620.2 MiB peak memory across all three models.'
			],
			caveats: [
				'Each browser-and-model pair ran once for screening. Cloudflare T5 was dropped from the confirmation runs because Edge and Chrome left it out, Ardia fell back to normal sessions, and Neon 4 stopped early at the Cloudflare check screen three times.',
				'Resource logging for Comet stopped right after start-up, leaving no memory or CPU readings for its screening runs.',
				'Antigravity did not report provider token counts or a separate model ID for Neon 4.'
			]
		},
		stage2b: {
			heading: 'Model-driven confirmation (headline result)',
			question:
				'Across five repeated test runs with nine high-effort model and agent setups, which browser and agent combination holds up best?',
			findings: [
				'Helium 0.22.5.1 won outright across 133 completed runs. It passed 315/315 tasks on the first try, kept median CPU at 2.4%, and never went above 2,048.3 MiB peak memory.',
				'Ego Lite came second for reliability at 307/308 passed first time (passing its one miss on a retry) with a 115.7 s median total time. That speed came at a heavy hardware cost, pulling 20.6% median CPU and spiking to 5,435.2 MiB peak memory.',
				'Chrome had the fastest median total time at 113.7 s, yet finished third. It accounted for 6 of the 7 task failures in the dataset (302/308 passed first time, all six on Codex) and used the most memory at 4,140.4 MiB median peak memory.',
				'Among agent setups, Claude Sonnet 5.5 on Claude Code was fastest among those with a 100% first-try pass rate at 91.3 s median total time. Claude Mythos 5.2 was fastest overall at 84.7 s, with one miss fixed on retry. The agent app made a clear difference on Claude Opus 5.5 (120.7 s on Claude Code vs 162.7 s on Antigravity, where quota ran out twice), and all six Chrome failures came from Astra 6.2 and Sol 6.2 on Codex.'
			],
			caveats: [
				'The main 120-run set kept each browser open across eight runs in a row, while the 15 extra Sonnet 5.5 runs started a fresh browser each time. Sonnet speed and pass rates compare directly, while its lower 1,373.1 MiB median memory comes from those fresh launches.',
				'Two of the 120 main runs (Opus 5.5 on Antigravity in Repetition 5 for Chrome and Ego Lite) hit third-party Anthropic quota limits and stay recorded as out of quota with no swap-in. Three completed Ego Lite runs are left out of clean timing totals: two overlapped with another session, and one only had an approximate time from its log.',
				'Chrome and Ego Lite got minor updates partway through while Helium stayed on 0.22.5.1. Total run times also vary depending on whether a model works step by step or bundles commands into shell scripts.'
			]
		},
		stage3: {
			heading: 'Drivers compared (partial across the full set)',
			question:
				'How much do speed, response size, and feature limits change when you swap BrowserSkill for Playwright CDP, Playwright MCP, Chrome DevTools MCP, or agent-browser?',
			findings: [
				'Across the five browsers that finished all four launched drivers (Chrome, Brave, Helium, Chromium, and Opera, passing 140/140 each), Playwright over CDP spent the least time on the tasks themselves, at 12.15 s to 13.17 s. agent-browser came second on all five at 14.17 s to 15.52 s, while Playwright MCP and Chrome DevTools MCP took 17.46 s to 19.87 s. BrowserSkill MCP was quicker still on Chrome (11.26 s) and Helium (12.75 s), but slower on Brave (13.41 s). Edge passed 105/105 on three drivers after Playwright CDP repeatedly failed the demo login.',
				'Start-up and shutdown were small next to task time on every browser but one. Opening a fresh tab took 18 ms to 160 ms, and launching and connecting took 0.6 s to 0.9 s. Opera took about 2.5 s to close on every driver, against 0.15 s to 0.23 s for the others.',
				'Driver overhead showed up in both memory and response size. Across tested browsers, agent-browser kept driver peak memory at or below 143.7 MiB, compared with up to 404.0 MiB for Chrome DevTools MCP. Chrome DevTools MCP also sent back the largest responses at up to 1,142.7 KiB per run, versus 464.9 KiB max for Playwright MCP.',
				'Inside BrowserSkill 0.6.0, MCP beat CLI on all five tested browsers, with zero failures on either. On Chrome, median task time dropped from 11.98 s on CLI to 11.26 s on MCP, and compact task responses shrank from 377,196 B to 13,760 B.',
				'Unscored feature checks across six browsers uncovered file-handling bugs when driving a browser remotely. Playwright MCP handled uploads and infinite scroll on all six browsers. Chrome DevTools MCP had no scroll tool in its 31-tool catalogue, and agent-browser sent a zero-byte file on every remote upload. Playwright CDP saved the 31-byte download on all six browsers, yet the agent could not read any of the saved copies.'
			],
			caveats: [
				'Driver testing is only partly complete across the 15 browsers. BrowserSkill CLI vs MCP has no scored runs on Chromium, Opera, or Ardia (due to permission errors), or on Edge (failed pre-test check). CDP driver tests are still incomplete or unverified on Comet, Vivaldi, Ego Lite, Ardia, Dia, Zen, and Safari.',
				'Feature checks (C01 to C14) are single unscored runs rather than repeated benchmarks. Playwright CDP missed 3/6 first reads of the C02 editor, then passed 8/8 in a follow-up check once the editor was ready.',
				'Task time leaves out start-up and shutdown. BrowserSkill works inside a browser that is already open, so it has no cold start or shutdown time.',
				"Raw network byte counts were not available for Playwright CDP. Helium's four-driver timings also ran alongside report generation, which may have slowed them slightly."
			]
		},
		stage3b: {
			heading: 'More drivers on the same Mac',
			question: 'How do newer drivers compare with Playwright over CDP when the driver and browser share one Mac?',
			findings: [
				'All 15 routes passed 35/35 first time across seven tasks and five measured runs. Playwright over CDP on Chrome had the fastest seven-task time at 11.96 s, with the cdp-share relay (12.08 s), Patchright (12.15 s) and Aside (12.18 s) close behind. Zendriver took 12.59 s, Puppeteer 12.88 s, Scrapling 13.93 s, OpenCode Browse 14.42 s, Vibium 14.64 s, agent-chrome 15.19 s, Browser MCP 15.23 s, PinchTab 15.89 s, Ardia CLI 20.34 s, the Stagehand browse CLI 20.92 s, and Playwright CLI 49.64 s.',
				'All four scripting libraries finished within 2 s of a direct Playwright connection. Patchright, a patched Playwright build, was quickest of the four. Puppeteer (puppeteer-core 26.0.0) used the least browser memory of any route at 905.0 MiB peak and the fewest estimated tokens at 3,344 per run, with Scrapling (3,400) and Patchright (3,476) close behind.',
				'Vibium drove Chrome over WebDriver BiDi through chromedriver and took 14.64 s, with its daemon and chromedriver peaking at 53.4 MiB together. PinchTab took 15.89 s and was the slowest route to open a warm tab, at 2.13 s. Its server and bridge peaked at 75.3 MiB.',
				'Sharing Chrome through cdp-share cost very little. Against a direct connection to the same signed-out profile, it added 0.10 s to the seven tasks and 0.31 s to teardown, and the relay itself used about 85 MiB.',
				'Aside, measured here for the first time on a signed-out profile, ran within 0.22 s of Chrome on Playwright over CDP and peaked at 1,844.4 MiB browser memory. Its separate Aside Daemon process peaked at another 2,243.5 MiB.',
				'agent-chrome, a local proxy that opens new tabs in the background, opened and closed a warm tab faster than any other route (20 ms and 3 ms). Its seven tasks took 15.19 s, 3.23 s more than a direct connection, mostly on Daily Mail (4.82 s against 1.74 s). The proxy itself used about 43 MiB.',
				'The Stagehand browse CLI ran locally with no model, API key or Browserbase account, and opened no internet connections of its own across 54 checks. It took 3.82 s to attach, then 20.92 s for the seven tasks.',
				'Playwright CLI was the slowest and heaviest route. Every command runs as its own process and page reads took a median 0.63 s each, so Daily Mail alone took 20.25 s. Its whole-page snapshot on that task ran to about 355 KB, giving about 90,800 estimated tokens per run, and Chrome peaked at 5,508.5 MiB.',
				'Outside Playwright CLI, estimated tokens per run ranged from 3,344 on Puppeteer to 18,481 on the Stagehand browse CLI, with Ardia CLI at 12,811 and Browser MCP at 7,630 plus a single 291-token tool definition. OpenCode Browse had the highest browser peak after Playwright CLI at 2,609.1 MiB.',
				'On a separate harness, AXI with Chrome DevTools MCP and Browser Control over CDP both passed 35/35 in a rerun with two benchmark checks fixed, up from 29/35 and 14/35. Browser Control took 39.81 s for the seven tasks and AXI 89.85 s, with AXI peaking at 5,282.0 MiB.'
			],
			caveats: [
				'Each route had one warm-up and five measured runs, so small timing gaps are only a guide. Seven-task time counts only the tasks; whole-run time counts the full run.',
				'Each route ran in its own session. Only cdp-share ran in matched pairs with the direct connection, so other gaps against Playwright over CDP are unpaired.',
				"Ardia CLI ran on an isolated data folder and checked new tabs through Ardia's built-in Peek. It is a separate route from Ardia under BrowserSkill.",
				'Token counts are benchmark estimates of driver output. OpenCode Browse has no estimate, and one Stagehand run reached 365,609 after a 1.4 MB page snapshot.',
				"agent-chrome's own launcher cannot add the macOS mock-keychain flag and fixes its ports, so its proxy ran directly in read-write mode. The proxy has no client authentication and relies on listening on loopback only.",
				"The Stagehand browse CLI's force-stop and retry paths kill Chrome processes anywhere on the Mac whose command line contains the session name. The benchmark never used them.",
				"AXI and Browser Control ran on their own harness with different timing boundaries, so their times do not compare with the chart. AXI's Daily Mail task re-read the page three times after navigation reset it, without repeating any action.",
				"PinchTab's server stop force-kills any Chrome on the Mac whose command line matches its profile folder names, so it would also end a second PinchTab session. Its new tabs open hidden in the background and need a separate call to bring them forward.",
				"Vibium's own launcher only starts the unsigned Chrome for Testing build it downloads, so it connected to the signed Chrome through chromedriver 158.0.8127.107, one patch behind the browser. Its Daily Mail page map was read as soon as the headline appeared (978 bytes); a read of the fully loaded page was about 53 KB.",
				"Scrapling only drives a page inside its fetch callback, so it has no warm tab times and its task times include building each response. Zendriver turns off Chrome's site isolation by default, so its browser memory does not compare directly."
			]
		},
		stage4: {
			heading: 'Every browser and driver pairing',
			question:
				'Which browser and driver combination gives an agent the most capability, speed and reliability?',
			findings: [
				'Nine of 23 scored pairs reached 36/42 on strict rules and 42/42 on full capability. Seven used the Playwright library (bundled Chromium, Opera, Comet, Brave, Chrome, Helium, and WebKit), each passing 21/24 core tasks. Playwright MCP on WebKit and Firefox made up the other two.',
				'The Playwright library was the fastest driver on every browser it supported. Bundled Chromium had the lowest median task time at 2.39 s (90th percentile 7.50 s), just ahead of Opera at 2.43 s. MCP drivers ran between 3.03 s and 4.47 s, with 90th-percentile times up to 22.44 s. Vivaldi on Chrome DevTools MCP was slowest at 6.01 s and lowest at 23/42 on strict rules.',
				'Response size depended on the driver rather than the browser. Median output was 12 to 14 tokens per task on the Playwright library, about 2,000 on agent-browser, about 7,000 on Playwright MCP (plus 6,072 tokens of tool definitions), and about 9,200 on Chrome DevTools MCP (plus 8,102).',
				'Memory use depended on the browser. Median combined memory was lowest on WebKit (621 MiB), Brave (796 MiB), and bundled Chromium (841 MiB) with the Playwright library, and highest on Comet (2,263 MiB) and Opera (1,896 MiB).',
				'BrowserSkill in local mode lifted Helium, Ego Lite, and Chromium from 30/42 to 36/42 on strict rules by adding file upload and download, with 24/24 core tasks passing on each.',
				"The passive Cloudflare check (T5) failed in all 69 scored runs. In visible-window bot checks, all 25 pairs scored 0.9 on reCAPTCHA v3, all 25 were flagged as Robot by BrowserScan, and all 25 failed Sannysoft's WebDriver (New) check. WebKit was the only engine that did not expose a public IP address over WebRTC."
			],
			caveats: [
				"23 of 126 browser-and-driver combinations are scored. Four Edge combinations are on hold because we couldn't confirm the browser closed cleanly. Nine failed the C01 new-tab entry check, 42 are on hold at setup (macOS Gatekeeper security check, unconfirmed profile isolation, or no approved WebDriver BiDi driver), and 48 are not supported by those drivers. Chrome for Testing, chrome-headless-shell, Lightpanda, Obscura, Camoufox, BrowserOS neo, Opera Neon, Firefox Stable, Ego Lite, and Ardia have no scores here.",
				'Each pair had one warm-up and three measured runs, so small timing gaps are only a guide. Five pairs ran on the original test runner and 18 on a fixed build that repaired MCP tool-list reading; both used the same random seed and tasks.',
				'Browser memory could not be matched to a browser process on 205 of 1,656 scored task runs. Memory medians use only the runs where it was.',
				'Bot and tracking checks here are unscored and ran once per pair in a visible window.'
			]
		},
		stage4b: {
			heading: 'Agents on the same Mac',
			question: 'How do model-driven agents and agent frameworks do when the browser, driver, and agent all run on one Mac?',
			findings: [
				'Across 36 runs (four drivers, three models, three repeats; 252 tasks), agent-browser on Brave passed the most tasks: 52/63 first time and 62/63 with retries, at 92.1 s median per run and the lowest median memory (896.4 MiB). Its one miss was Mythos answering T2b with the option label instead of its value.',
				'The Playwright library matched that pace at 92.2 s with the shortest task time (20.5 s median, as agents batched steps into scripts) and the smallest driver output at 427 estimated tokens per run. It passed 52/63 first time and 59/63 with retries, but had the highest median peak memory at 2,283.8 MiB.',
				'Playwright MCP on WebKit had the best first-try score at 54/63 and cleaned up after all nine runs, but failed Daily Mail (T3) on every run and took 392.6 s median per run, over four times as long, plus 6,072 tokens of tool definitions.',
				'browser-use, where agents wrote their own CDP helpers, was the hardest driver: 36/63 first time and 54/63 with retries at 167.0 s median per run. GPT 6.2 Sol passed 7/21 first time there.',
				"Claude Sonnet 5.5 passed the most tasks (71/84 first time, 81/84 with retries) and Claude Mythos 5.2 was fastest at 92.7 s median per run. GPT 6.2 Sol took 216.7 s but was the only model to clean up fully after all 12 runs. Five of Mythos's misses were the same T2b slip: it chose the right option, then answered with its label instead of its value.",
				"Skyvern 1.0.58 on Chrome passed far fewer tasks. At low effort, GPT 6.2 Sol passed 20/35 and Claude Sonnet 5.5 passed 15/35, both taking about 116 s per run end to end. Both missed T2b, T3, and T4 on every run, and Sonnet also failed every T0 by returning the page's body text instead of its heading.",
				'Qwen3.8 Flash Next, running locally, passed 3/35 on Skyvern with most misses coming from Skyvern SDK errors.'
			],
			caveats: [
				'Playwright MCP on WebKit ran on the original harness (aeb18006). The other three drivers ran on an amended harness (daa0e451) that adds one Chromium launch flag, --use-mock-keychain, so a hidden macOS Keychain prompt no longer stalls page loads.',
				"With retries counts a task the agent passed after retrying. One Mythos pass on WebKit's Daily Mail after two retries was not accepted on review, because the headline it read was not confirmed as the top story.",
				"Eleven Claude Code runs ended with a teardown hold and still count. Six left only the agent's shell in the benchmark folder; five left an empty scope folder with no live processes or open files, removed before the next run. All 12 Sol runs and all nine WebKit runs cleaned up fully.",
				'Gemini 4 Hydrogen on Antigravity is held in all 12 slots, with no stand-in model. On WebKit its workspace never loaded the Playwright MCP tools, and on the other drivers its MCP helper held a macOS network socket that the frozen cleanup check does not allow.',
				'WebKit starts inside the first task, so its task total includes browser start-up and it has no separate start time. Keep these times apart from the scripted driver charts.',
				"Driver tokens are estimates of what the driver returned. agent-browser's full-page snapshots reached 458,608 in one Sol run. No provider token counts were recorded.",
				"Skyvern used a fresh signed-out Chrome profile in a visible window. Model calls and output tokens are totals across the measured runs. Sonnet's failed warm-up T0 was waived so its measured runs could go ahead; its measured T0 failures still count.",
				'Qwen3.8 Flash Next ran on a separate GPU machine. Four of five runs finished, and the fifth stopped early on a scope check, so treat it as a preliminary baseline.'
			]
		},
		extensions: {
			heading: 'Extension drivers on Helium',
			question: 'How do drivers that run inside a browser extension compare on the same Mac?',
			findings: [
				'Both extension drivers passed 35/35 first time on Helium 0.22.5.1. Chrome MCP Server took 15.51 s for the seven tasks and 18.52 s for the whole run. The Browser Control extension took 34.92 s and 37.78 s.',
				'Chrome MCP Server returned 8,881 estimated tokens per run, plus 8,302 tokens of definitions for its 27 tools. Browser Control returned 10,454 and has no tool definitions; its skill file adds about 4,324. Their bridge and daemon peaked at 117.6 MiB and 61.7 MiB.',
				"Browser Control's slowest tasks were the login form (8.80 s), where its batch fill stopped after the first field at a sign-in warning so each field was typed separately, and Daily Mail (9.79 s).",
				"OMP browser relay 19.4.3 is on hold. It installed cleanly with --no-chrome under an isolated home folder, but its default install edits the last-used Chrome profile, reads Chrome's keychain key and restarts Chrome, and only a model-driven omp session can drive it."
			],
			caveats: [
				'Signed Google Chrome 158 ignores the switch that loads an unpacked extension, so both drivers ran on Helium, a notarised Chromium build. Keep these times apart from the Chrome routes.',
				'Each driver had one warm-up and five measured runs on a fresh profile. Chrome MCP Server cannot open a blank tab, so its warm open loads the first test page.',
				"Chrome MCP Server's extra page read errored in 2 of 6 Daily Mail runs. As on every route, T3 is scored on the page itself; an earlier run that counted those errors as failures scored 31/35.",
				"Every Helium launch writes its update-check time into the main user's Helium settings, even with an isolated home folder. Nothing else outside the test folder changed."
			]
		},
		desktop: {
			heading: 'Desktop control tools',
			question: 'How quickly can desktop control tools read and operate a native app window on the same Mac?',
			findings: [
				'agent-desktop 1.4.0 and Peekaboo 4.9.10 both passed 5/5 runs on the same synthetic test window: list it, read its accessibility tree, take a screenshot, click a button, type text and toggle a checkbox, each checked with a fresh read.',
				"Peekaboo read the accessibility tree in 66 ms. agent-desktop's first full read took 2,294 ms and its follow-up reads about 200 ms, but its tree was smaller at 564 estimated tokens for 16 nodes, against 2,112 for Peekaboo's 15.",
				'agent-desktop was quicker to act, at 175 ms to click, 39 ms to type and 163 ms to toggle, against 235 ms, 375 ms and 231 ms for Peekaboo. It peaked at 15.2 MiB per call against 55.0 MiB.',
				'Peekaboo needed one retry in 3 of 5 measured runs after a stale snapshot or a missing window, and every retry passed. agent-desktop needed none.',
				'Neither tool picked from the pop-up menu in the background. agent-desktop refused under its policy, and Peekaboo clicked the menu item without changing the selection. Neither was retried in the foreground.',
				'Cua Driver 0.73.0 stays on hold, since its running daemon only accepts apps listed in a manifest approved at start-up. bb 0.51.0 and Codex Terra were not run: bb controls a browser only inside a prompted agent thread, and Codex in T3 Code offers no Terra model.'
			],
			caveats: [
				'These runs drive a native test window, not a browser, so keep their times apart from the browser driver results.',
				'agent-desktop captured the window at 932 x 756 pixels and Peekaboo at 420 x 332, so screenshot sizes and times do not compare directly.',
				"Memory is each tool's peak per call as reported by macOS when the process exits, not sampled like the browser routes. Peekaboo times after a retry use the final successful call."
			]
		}
	},
	candidates: {
		heading: 'Fifteen browsers tracked, nine completed screening',
		body: 'I tracked 15 desktop browsers on macOS and kept every dropped browser on the record rather than hiding awkward rows. Nine Chromium-based browsers paired cleanly with BrowserSkill 0.6.0 and completed the scripted core, feature, bot-check, and agent screening runs: Brave 1.100.59, Chrome 158.0.8127.37 (later 158.0.8127.107), Chromium 160.0.8194.0 (development snapshot), Comet 157.0.8103.366, Edge 158.0.4370.45, Ego Lite 0.6.4.22 (later 0.6.4.23), Helium 0.22.5.1, Opera 141.0.6089.33, and Ardia 0.2.49. Six others never reached the core BrowserSkill tests: Vivaldi 8.3.4191.47, Safari 27.2, Zen 1.25b, Dia 1.58.2, Aside 1.0.1125.1, and the discontinued Atlas.'
	},
	method: {
		heading: 'How I ran it',
		paragraphs: [
			"Every browser ran in a visible window on the same Mac mini (Apple M6, 32 GB RAM) running macOS, between 30 November and 5 December 2026. Only one measured test ran at a time, and each browser used its default settings (built-in ad blockers left on) with a signed-out test profile.",
			'Every test used the same fixed tasks on public websites, listed below. Scripted tasks ran once as a warm-up and then five times measured, and feature checks once plus three times measured. Warm-ups never count towards a score, and bot and tracking checks are recorded for information only.',
			"Model-driven runs used the same fixed seven-task prompt at high reasoning effort, with browser and model order randomised across five repeats. Memory and CPU were sampled across all of each browser's processes every two seconds, and log files were hash-checked once each browser closed. Two runs that hit a usage limit stay recorded as out of quota rather than being swapped for another setup.",
			'Every browser and driver pair is scored twice. The strict score sticks to default behaviour: a location prompt counts as needing a human, and PDF text only counts if the driver reads it straight from the browser. The capability score lets the driver pre-approve location access and read the PDF file itself. Headless runs are never ranked against visible-window runs on the Cloudflare or bot checks.'
		]
	},
	next: {
		heading: 'What comes next',
		body: 'macOS on Apple M6 is the first part of a series I will keep running on real hardware. Next up are Ubuntu 24.04, Windows 11, and Omarchy, along with finishing the open security checklist items and filling the remaining driver gaps once browser quirks stop getting in the way. The numbers on this page cover macOS from 30 November to 5 December 2026; each new operating system will land alongside it with its own full data.'
	}
} as const;
