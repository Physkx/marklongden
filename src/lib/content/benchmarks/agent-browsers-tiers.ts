export type TierRank = 'S' | 'A' | 'B' | 'C' | 'D';
export type TierListId =
	| 'overall-browser'
	| 'local-drivers'
	| 'signed-in-copilot'
	| 'token-diet'
	| 'models'
	| 'privacy'
	| 'security'
	| 'stealth-privacy';

export interface TierItem {
	readonly name: string;
	readonly logos: readonly string[];
	readonly note: string;
	readonly metric: string;
	readonly rationale: string;
	readonly color?: string;
	readonly href?: string;
	readonly parts: readonly NamePart[];
}

export interface NamePart {
	readonly text: string;
	readonly href?: string;
}

export interface Tier {
	readonly rank: TierRank;
	readonly items: readonly TierItem[];
}

export interface TierList {
	readonly id: TierListId;
	readonly name: string;
	readonly heading?: string;
	readonly leadingFootnotes?: readonly string[];
	readonly footnotes?: readonly string[];
	readonly omitPlatformNote?: boolean;
	readonly tiers: readonly Tier[];
}

const productLinks: Readonly<Record<string, string>> = {
	'Ace': 'https://ace.ai/',
	'agent-browser': 'https://github.com/vercel-labs/agent-browser',
	'Ardia': 'https://ardia.dev/',
	'Ardia CLI': 'https://ardia.dev/',
	'Ardia MCP': 'https://ardia.dev/',
	'Aside': 'https://aside.com/',
	'Aside 2.0': 'https://aside.com/',
	'Aside 2.0 exec': 'https://aside.com/',
	'Aside MCP': 'https://aside.com/',
	'Aside REPL CLI': 'https://aside.com/',
	'Brave': 'https://brave.com/',
	'Browser MCP': 'https://browsermcp.io/',
	'Browser Use*': 'https://browser-use.com/',
	'browser-use': 'https://github.com/browser-use/browser-use',
	'Browserbase*': 'https://www.browserbase.com/',
	'Browserless*': 'https://www.browserless.io/',
	'BrowserSkill': 'https://github.com/Tencent/BrowserSkill',
	'BrowserSkill CLI': 'https://github.com/Tencent/BrowserSkill',
	'BrowserSkill MCP': 'https://github.com/Tencent/BrowserSkill',
	'CDP': 'https://chromedevtools.github.io/devtools-protocol/',
	'Chrome': 'https://www.google.com/chrome/',
	'Chrome DevTools AXI': 'https://github.com/kunchenguid/chrome-devtools-axi',
	'Chrome DevTools MCP': 'https://github.com/ChromeDevTools/chrome-devtools-mcp',
	'Chrome MCP Server': 'https://github.com/hangwin/mcp-chrome',
	'Chromium': 'https://www.chromium.org/',
	'Classic WebDriver': 'https://www.w3.org/TR/webdriver2/',
	'Comet': 'https://www.perplexity.ai/comet',
	'Cra': 'https://crabrowser.app/',
	'Cra CLI': 'https://crabrowser.app/',
	'Cra MCP': 'https://crabrowser.app/',
	'Crest': 'https://crestbrowser.com/',
	'Dia': 'https://www.diabrowser.com/',
	'easi.run': 'https://docs.easi.run/',
	'Edge': 'https://www.microsoft.com/edge',
	'Ego Lite': 'https://lite.ego.app/',
	'Helium': 'https://helium.computer/',
	'Hyperbrowser*': 'https://www.hyperbrowser.ai/',
	'Kernel*': 'https://www.kernel.sh/',
	'OpenCode Browse': 'https://github.com/anomalyco/browse',
	'Opera': 'https://www.opera.com/',
	'Orca Browser': 'https://orca.dev/',
	'Patchright': 'https://github.com/Kaliiiiiiiiii-Vinyzu/patchright',
	'PinchTab': 'https://pinchtab.com/',
	'Playwright': 'https://playwright.dev/',
	'Playwright CLI': 'https://github.com/microsoft/playwright-cli',
	'Playwright extension': 'https://chromewebstore.google.com/detail/playwright-mcp-bridge/mmlmfjhmonkocbjadbfplnigmagldckm',
	'Playwright library': 'https://playwright.dev/',
	'Playwright MCP': 'https://github.com/microsoft/playwright-mcp',
	'Playwright over CDP': 'https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp',
	'Playwriter': 'https://github.com/remorses/playwriter',
	'Puppeteer': 'https://pptr.dev/',
	'Safari': 'https://www.apple.com/safari/',
	'safaridriver (W3C)': 'https://developer.apple.com/documentation/webkit/testing-with-webdriver-in-safari',
	'Scrapling': 'https://github.com/D4Vinci/Scrapling',
	'Selenium': 'https://www.selenium.dev/',
	'Skyvern': 'https://www.skyvern.com/',
	'Stagehand browse CLI': 'https://www.browserbase.com/browse-cli',
	'Stagehand v3 SDK': 'https://www.stagehand.dev/',
	'Standard CDP': 'https://chromedevtools.github.io/devtools-protocol/',
	'Steel': 'https://steel.dev/',
	'Tencent BrowserSkill (Remote)': 'https://github.com/Tencent/BrowserSkill',
	'Vibium': 'https://vibium.com/',
	'Vivaldi': 'https://vivaldi.com/',
	'WebDriver BiDi (Gecko)': 'https://firefox-source-docs.mozilla.org/remote/index.html',
	'WebKit (Playwright)': 'https://playwright.dev/docs/browsers#webkit',
	'Yab': 'https://yetanotherbrowser.com/',
	'Yab (embedded CEF)': 'https://yetanotherbrowser.com/',
	'Yab Exec CLI': 'https://yetanotherbrowser.com/',
	'Yab MCP': 'https://yetanotherbrowser.com/',
	'Zen': 'https://zen-browser.app/',
	'Zendriver': 'https://github.com/cdpdriver/zendriver'
};

const nameParts = (name: string): readonly NamePart[] =>
	name.split(/( [/+] )/).map((text) => ({ text, href: productLinks[text] }));

const item = (name: string, logos: readonly string[], note: string, metric: string, rationale: string, color?: string): TierItem => {
	const parts = nameParts(name);
	return { name, parts, href: parts.length > 1 ? undefined : productLinks[name], logos, note, metric, rationale, color };
};
const browser = (id: string): string => `var(--browser-${id})`;
const driver = (id: string): string => `var(--driver-${id})`;

export const tierLists: readonly TierList[] = [
	{
		id: 'overall-browser',
		name: 'Overall',
		heading: 'Best Browsers to give your AI Agent',
		leadingFootnotes: ['* Cloud browser'],
		footnotes: [
			'Firefox and other Gecko and WebKit browser testing is still in progress.',
			'DRM playback and Widevine support are not scored, since this benchmark rates browsers for agents to drive, not for people to watch video in.'
		],
		tiers: [
			{
				rank: 'S',
				items: [
					item('Brave', ['brave'], 'Top security score, strong default privacy, and high scores across all tests.', '98/100 sec & 88/100 priv', '35/35 7-task core (12.50 s, plus 5/5 Cloudflare checks), 62/63 same-Mac agent-browser (92.1 s), 20/20 signed-in checks (101.8 ms warm sign-in), built-in 1Password desktop trust, native Rust Shields, and proxied Safe Browsing.', browser('brave')),
					item('Cra', ['cra'], 'Lowest idle RAM, fastest at BrowserSkill, built-in CLI and MCP, JS off by default.', '10.77 s BSK core & 627 MB idle', 'MIT open-source Chromium 159.0.8154.74 (87/100 security, 75/100 privacy, 105.9 MB phys_footprint, 76.2 Speedometer 3.1) sweeping BSK Local core (35/35 in 10.77 s, plus 5/5 Cloudflare checks), BSK MCP (10.84 s), BSK CLI (11.11 s), CDP (11.86 s), native Cra MCP (16.47 s) and Cra CLI (16.80 s) with allowsScripts=false, and 20/20 signed-in checks (104.2 ms warm sign-in).', browser('cra'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Ardia', ['ardia'], 'Swept native MCP/CLI, CDP & privacy tests, rapid updates.', '35/35 Ardia MCP (11.45 s) & CDP', 'Ardia 0.2.51-nightly.5 swept native Ardia MCP (11.45 s and 329 response tokens via browser_repl) and Ardia CLI 0.8.0 (12.44 s), after 0.2.51-nightly.3 swept BSK MCP (11.39 s), BSK Local core (35/35 in 11.67 s, 32/42 features, 10 ad-page responses), BSK CLI (11.70 s), and CDP (13.54 s), held warm sign-in at 133.5 ms (1,010.8 ms on 0.2.49), and scored 82/100 privacy with 68/100 security on an ungoogled-chromium base.', browser('ardia')),
					item('Aside', ['aside'], 'Built-in vault, CLI, MCP and subagents.', '35/35 CDP (12.40 s) & 20/20 signed-in', 'Aside 2.0.2649.138 swept CDP (12.40 s), BSK Local core (35/35 in 13.28 s, 33/42 features), Aside MCP (13.43 s), Aside REPL (14.42 s), aside exec (21/21 in 34.30 s), and 20/20 signed-in checks, with 72/100 security and 47/100 privacy.', browser('aside')),
					item('Crest', ['crest'], 'Low memory, zero vendor telemetry, and fail-closed per-Space MCP with JS off.', '13.18 s CDP & 648 MB idle', 'Open-source Chromium 158.0.8127.108 + WebKit (71/100 security with Safe Browsing off by default, 71/100 privacy, 0 Crest telemetry hosts, 181.9 MB 60 s phys_footprint, 75.1 Speedometer 3.1) sweeping 7-task CDP (35/35 in 13.18 s, 32/42 features, 1,118.2 MB lowest CDP peak RSS) and 20/20 signed-in checks (97.2 ms warm sign-in).', browser('crest')),
					item('Helium', ['helium'], 'Best privacy score, strong tracker blocking, and a clean sweep of model tasks.', '315/315 strict (96/100 priv)', '96/100 privacy, 315/315 model tasks, and 35/35 7-task scripted core (12.45 s, 5/5 Cloudflare checks). Scored 25/25 for ad and tracker blocking and contacted zero outbound hosts on first launch before setup consent.', browser('helium')),
					item('Kernel*', ['kernel'], 'CAPTCHA solving, remote live view and official 1Password injection.', '35/35 cloud (58/76)', '44.82 s 7-task cloud microVM ($0.08/100 modelled*), 5/5 persistent profiles, 5/5 live 1Password Managed Auth (plus Cloudflare login), and LiveURL.', driver('kernel-cloud'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Browser Use*', ['browser-use'], 'Low-cost cloud CDP, 1Password and CAPTCHA solving.', '55/76 (doc audit*)', '$0.06/hr stealth cloud CDP with residential proxies ($5/GB), 1Password connector, CAPTCHA solver, and LiveURL (live tasks not yet measured*).'),
					item('Browserbase*', ['browserbase'], '1Password autofill and live view, though only an hour free.', '55/76 (doc audit*)', 'Cloud CDP with official 1Password autofill, live takeover, stealth, and saved contexts (1 hr/mo free cap, live tasks not yet measured*).'),
					item('Chrome', ['chrome'], 'Reliable, but stock Chrome ads drove 6 of 7 navigation failures.', '302/308 strict', '113.7 s wall, 6 of the 7 model-confirmation misses (all on Codex), 35/35 7-task scripted core (12.85 s, 4/5 Cloudflare checks), 91/100 security, and 41/100 privacy.', browser('chrome')),
					item('Comet', [], 'Perfect core run, but behind on Chromium updates.', '35/35 core (12.94 s)', '35/35 local CDP in 11.86 s and BSK Remote in 12.94 s (5/5 Cloudflare checks) on Chromium 157 (434 missing M158 fixes), with 63/100 security and 38/100 privacy.', browser('comet')),
					item('Dia', ['dia'], 'Fast CDP - 96 ms warm sign-in, 36/42 features, but weak privacy.', '35/35 CDP (12.17 s) & 96 ms warm sign-in', 'Upgraded to 1.60.1 (Chromium 158.0.8127.108, 0 missing CVEs, 85/100 security, 32/100 privacy, built-in 1Password desktop trust), sweeping 7-task CDP (12.17 s median sum, 12.26 s series), 36/42 features, 21/21 bot checks, and 20/20 signed-in checks (96.3 ms fastest warm sign-in).', browser('dia')),
					item('Edge', ['edge'], 'Clean local runs and strong security, paired with weak default privacy.', '35/35 core (14.64 s)', '35/35 on local CDP (11.64 s) and 7-task BrowserSkill (14.64 s, 4/5 Cloudflare checks), 96/100 security, and 37/100 privacy.', browser('edge')),
					item('Ego Lite', ['ego-lite'], 'Near-perfect pass rate, but weak on privacy and security.', '307/308 strict', '115.7 s wall, 35/35 7-task scripted core (12.95 s, 5/5 Cloudflare checks), 45/100 security, and 32/100 privacy.', browser('ego-lite'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Browserless*', ['browserless'], 'Touch-friendly live view, but self-hosting needs Enterprise.', '53/76 (doc audit*)', 'Hosted CDP/REST browser platform with mobile touch LiveURL and stealth, paid units and Enterprise-only self-hosting (live tasks not yet measured*).'),
					item('Chromium', ['chromium'], 'Perfect core run, but unsigned and never auto-updates.', '35/35 core (15.64 s)', '35/35 local CDP in 11.65 s and BSK Remote in 15.64 s (5/5 Cloudflare checks), but an unsigned snapshot with no auto-update (46/100 security, 55/100 privacy).', browser('chromium')),
					item('Hyperbrowser*', ['hyperbrowser'], 'Stealth cloud browser with live view, no password vault.', '54/76 (doc audit*)', 'Managed stealth cloud browsers with liveUrl takeover, CAPTCHA solver, and MCP, paid-only with no vault integration (live tasks not yet measured*).'),
					item('Safari', ['safari'], 'Clean WebDriver run, but no CDP or extension support.', '35/35 WebDriver (12.36 s)', '35/35 7-task safaridriver (12.36 s median sum, 12.85 s series, 30/42 features), 92/100 security, 77/100 privacy, and fresh-session cookie isolation (0/5 session restarts kept cookies), with no CDP or BrowserSkill extension.', browser('webkit')),
					item('Yab', ['yab'], 'Zero-schema CLI and blind sign_in, but hundreds of Chromium fixes behind.', '44/100 sec (229-737 CVEs)', 'Swept Yab Exec CLI (35/35 in 18.35 s median sum, 347 tokens, 21/42 features including 3/3 PDF text), Yab MCP (18.92 s), and 20/20 signed-in checks (0 personal-tab leak), but Stable yab.dmg and appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48, 737+ missing fixes + wild KEV CVE-2026-125350), tested 0.58.0 misses 229-230 fixes (21-22 Critical) with no CEF patch schedule (#341) and no Safe Browsing, and GUI launches send a non-opt-out first-name stamp.', browser('yab')),
					item('Zen', ['zen'], 'Native Firefox-engine automation that tied 36/42 features, including PDF text.', '31/35 BiDi & 36/42 features', 'Native Gecko WebDriver BiDi (12.45 s 7-task median sum, 36/42 features including 3/3 in-browser PDF text via pdf.js) with 88/100 security, 84/100 privacy, and 4 demo-login misses.', browser('zen'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Ace', ['ace'], 'Clean BrowserSkill and CDP runs undone by Chromium 150 and three wild 0-days.', '2,274 missing CVEs (3 KEVs)', 'Swept 35/35 BSK Local (12.79 s, 36/42 features), 35/35 CDP (12.36 s), and 20/20 signed-in checks, but ships on Chromium 150.0.7928.0 (eight milestones behind Chrome 158, 103 Critical fixes and 3 CISA KEV wild 0-days missing, 43/100 security, 29/100 privacy).', browser('ace')),
					item('Opera', ['opera'], 'Passed 34/35 7-task core runs, but only 23/42 features and weak on privacy.', '34/35 core, 23/42 features', '14 navigate fallbacks in the core run (5/5 Cloudflare checks), a 2.5 s close, 60/100 security, and 25/100 privacy.', browser('opera')),
					item('Vivaldi', ['vivaldi'], 'Old Chromium 156 base, 28/35 BSK Local core, and a broken pairing pop-up.', '28/35 BSK Local, 27/42 features', 'Chromium 156 extended-support base (71/100 security, 58/100 privacy), scoring 28/35 core (18.28 s, 10 fallbacks) and 27/42 features via BSK trust-local after its Remote pairing pop-up rejected paste (23/42 DevTools MCP).', browser('vivaldi'))
				]
			}
		]
	},
	{
		id: 'local-drivers',
		name: 'Drivers & MCPs',
		heading: 'Fastest and Most Reliable Browser Drivers and MCPs',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Ardia MCP', ['ardia'], 'Native two-tool MCP with a tiny schema, driving Ardia only.', '11.45 s 7-task', '35/35 on Ardia 0.2.51-nightly.5 with 329 response tokens plus 379 schema tokens via browser_repl (browser_act 11.85 s), drives Ardia only.', driver('ardia-cli')),
					item('Aside REPL CLI', ['aside'], 'Zero-schema incognito Playwright-style REPL inside Aside 2.0.', '14.42 s 7-task', '35/35 on Aside 2.0.2649.138 with 552 stdout tokens and zero schema.', driver('aside-repl')),
					item('BrowserSkill MCP', ['browserskill'], 'Fastest single run, perfect across nine browsers.', '10.84 s on Cra', '35/35 across 9 browsers (6 Remote plus Cra 0.1.67 at 10.84 s, Ardia 0.2.51-nightly.3 at 11.39 s, and Aside 2.0 at 12.79 s Local) with 13.7-15.9 KB compact replies.', driver('bsk-mcp')),
					item('Playwright library / CDP', ['playwright'], 'Fastest and leanest, perfect on every local browser.', '11.64-13.59 s 7-task', '35/35 across 11 local Chromium browsers (including Cra at 11.86 s, Dia 1.60.1 at 12.26 s, Ace at 12.36 s, and Crest at 13.59 s and 1,118.2 MB lowest CDP peak), 42/42 capability and 427 agent tokens.', driver('playwright-cdp'))
				]
			},
			{
				rank: 'A',
				items: [
					item('agent-browser', ['agent-browser'], 'Near-perfect agent pass rate on Brave.', '62/63 with retries', '52/63 first try, 92.1 s wall on Brave.', driver('agent-browser')),
					item('Ardia CLI', ['ardia'], 'Zero-schema native CLI with fast warm opens, driving Ardia only.', '12.44 s', '35/35 on Ardia 0.2.51-nightly.5 with CLI 0.8.0 (67 ms warm open vs 575 ms on nightly.3), drives Ardia only.', driver('ardia-cli')),
					item('Aside 2.0 exec', ['aside'], 'Built-in autonomous subagent that swept every task on Aside 2.0.', '21/21 in 34.30 s', 'Swept all 3 measured seven-task runs (32.56-40.00 s) on an empty agent profile, though --json omits token counts.', driver('aside-exec')),
					item('Aside MCP', ['aside'], 'Fast native 4-tool MCP on an isolated Aside agent profile.', '13.43 s 7-task', '35/35 on Aside 2.0.2649.138 with 734 response tokens plus 2,390 schema tokens (3,124 total).', driver('aside-mcp')),
					item('Browser MCP', ['browsermcp'], 'A tiny tool footprint for an MCP.', '15.23 s', 'Only 291 tool-definition tokens.', driver('browsermcp')),
					item('BrowserSkill CLI', ['browserskill'], 'Fast, with no tool definitions to load.', '10.77-15.64 s', '35/35 across 11 Stage 1 browsers (7 Remote plus Cra at 10.77 s, Ardia 0.2.51-nightly.3 at 11.67 s, Ace at 12.79 s, and Aside 2.0 at 13.28 s Local 7-task median sum) with zero tool-definition tokens.', driver('bsk-cli')),
					item('cdp-share', [], 'Shares a browser at almost no speed cost.', '12.08 s', 'Only +0.10 s relay overhead.', driver('cdp-share')),
					item('Cra CLI', ['cra'], 'Zero-schema built-in CLI over Cras local Unix socket with page JS off.', '16.80 s 7-task', '35/35 on Cra 0.1.67 with allowsScripts=false and zero schema tokens (15,521 stdout tokens, 829-token cra skill).', driver('cra-cli')),
					item('Cra MCP', ['cra'], 'Built-in local MCP with page JS and history search off by default.', '16.47 s 7-task', '35/35 on Cra 0.1.67 with allowsScripts=false (25.4 ms background tab open, 7,906 default schema tokens, 15,259 text output tokens).', driver('cra-mcp')),
					item('Patchright', ['patchright'], 'Fast stealth-patched Playwright with low token use.', '12.15 s 7-task', '3,476 tokens per run.', driver('patchright')),
					item('Puppeteer', ['puppeteer'], 'Passed all seven scripted tasks across five repeats.', '12.88 s', '3,344 estimated tokens.', driver('puppeteer')),
					item('safaridriver (W3C)', ['safari'], 'Perfect Safari run once Remote Automation is on.', '12.85 s on Safari', '35/35 tasks and 862 estimated W3C JSON tokens once Remote Automation is toggled.', driver('safaridriver')),
					item('Vibium', ['vibium'], 'Drives Chrome over WebDriver BiDi.', '14.64 s BiDi', '35/35 scripted tasks.', driver('vibium')),
					item('Yab Exec CLI', ['yab'], 'Zero-schema CLI over Yabs Unix socket with tiny 347-token replies.', '18.37 s 7-task', '35/35 on Yab 0.58.0 with 347 stdout tokens, zero tool schema (1,785-token yab skill), 85 ms cold socket launch, and 3/3 in-browser PDF text extraction.', driver('yab-exec')),
					item('Zendriver', ['zendriver'], 'Pure async CDP with no WebDriver binary to manage.', '12.59 s', 'Pure async CDP with no WebDriver binary.', driver('zendriver'))
				]
			},
			{
				rank: 'B',
				items: [
					item('agent-chrome', [], 'Opens background tabs in 20 ms.', '15.19 s', '20 ms background tab open.', driver('agent-chrome')),
					item('Chrome MCP Server', ['mcp-chrome'], 'Heavy tool definitions eat context before any work starts.', '15.51 s on Helium', '8,302 tool-definition tokens.', driver('mcp-chrome')),
					item('OpenCode Browse', ['opencode'], 'Mid-pack speed through an extension relay.', '14.42 s', 'Extension and loopback relay.', driver('opencode-browse')),
					item('PinchTab', ['pinchtab'], 'Quick warm opens at mid-pack speed.', '15.89 s', '2.13 s warm open.', driver('pinchtab')),
					item('Playwright MCP', ['playwright'], 'Perfect on WebKit and Firefox, but heavy on tool tokens.', '17.48-19.87 s', '42/42 on WebKit and Firefox, but 6,072 tool-definition tokens.', driver('playwright-mcp')),
					item('Scrapling', ['scrapling'], 'Decent speed, but pages are reachable only through callbacks.', '13.93 s', 'Callback-only page access.', driver('scrapling')),
					item('Stagehand browse CLI', ['stagehand'], 'Slow, but free when run locally.', '20.92 s', 'Zero cloud spend when run locally.', driver('stagehand-browse')),
					item('WebDriver BiDi (Gecko)', ['firefox'], 'Native Firefox-engine control with no geckodriver, but four misses.', '12.42 s on Zen', '31/35 core and 36/42 features (including 3/3 PDF text) over native W3C BiDi with no geckodriver.', driver('webdriver-bidi')),
					item('Yab MCP', ['yab'], 'Swept every task on Yab, but loads 79 tools and verbose replies.', '18.92 s 7-task', '35/35 on Yab 0.58.0, carrying 16,176 initial schema tokens across 79 tools and 45,894 response tokens.', driver('yab-mcp'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Browser Control CDP', [], 'Nearly 40 seconds for seven tasks over CDP.', '39.81 s', 'CDP daemon mode on Chrome.', driver('browser-control-extension')),
					item('Browser Control extension', [], 'Slow, even in native extension mode.', '34.92 s', 'Native extension mode on Helium.', driver('browser-control-extension')),
					item('browser-use', ['browser-use'], 'Passed most tasks only after retries.', '36/63 strict', '54/63 with retries in 167.0 s.', driver('browser-use')),
					item('Chrome DevTools MCP', ['chrome-devtools'], 'Slow, token-heavy and missing a scroll tool.', '17.46-19.88 s', '8,102 tool-definition tokens and no scroll tool.', driver('chrome-devtools-mcp'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Chrome DevTools AXI', ['chrome-devtools'], 'The slowest run here.', '89.85 s', '107.1 s for the whole test.'),
					item('Playwright CLI', ['playwright'], 'Slow, with a new process per call and huge token use.', '49.64 s', '90,828 tokens and a new process per call.', driver('playwright-cli')),
					item('Skyvern', ['skyvern'], 'Missed 15 of 35 tasks.', '20/35 Sol', '15/35 with Sonnet.'),
					item('Stagehand v3 SDK', ['stagehand'], 'Slow, prompt-hungry and weak on local models.', '25/35 Sol (65.99 s)', '18/35 on zero-spend local Qwen3.8 (257.93 s), sending 59,172 to 64,784 median prompt tokens per run.', driver('stagehand-sdk'))
				]
			}
		]
	},
	{
		id: 'signed-in-copilot',
		name: 'Signed-In & Handoff',
		heading: 'Best Browsers for Signed-In Sessions and Human Takeover',
		leadingFootnotes: ['* Cloud browser'],
		tiers: [
			{
				rank: 'S',
				items: [item('Tencent BrowserSkill (Remote)', ['browserskill'], 'Top score for takeover and blind password autofill, refusing every phishing decoy.', '65/76', 'Outbound WSS agent window, cooperative sync, 5/5 live 1Password bsk-autofill (15/15 cross-origin and type=text phishing decoys refused), and MCP plus CLI across coding agents.', driver('bsk-mcp'))]
			},
			{
				rank: 'A',
				items: [
					item('Aside', ['aside'], 'Swept all signed-in checks, built in Vault bundles a blind skill API.', '20/20 S0-S3 (202 ms S1)', 'Aside 2.0.2649.138 passed 5/5 across full-HOME (201.7 ms), in-place (191.8 ms), and profile-only (207.5 ms) S1 restarts plus S2 and S3, and bundles Aside Vault 2.26.1205.915 with a documented passwordManager skill API for signed-in non-incognito sessions (probed absent in incognito repl, signed-in autofill unexercised*).', browser('aside')),
					item('Cra', ['cra'], 'Swept all signed-in checks in 104 ms warm sign-in with clean isolation.', '20/20 S0-S3 (104 ms S1)', 'Cra 0.1.67 passed 20/20 across S0 to S3 (104.2 ms CRA_DATA_DIR warm auth, 15/15 phishing decoys refused, 5/5 virtual CTAP2 passkeys, 147.7 ms S3 alert) plus verified clean=true windowless cookie isolation.', browser('cra')),
					item('Crest', ['crest'], '97 ms warm sign-in, per-Space profiles, MCP strips form values with JS off.', '20/20 S0-S3 (97 ms S1)', 'Crest 0.12.0 passed 20/20 across S0 to S3 (97.2 ms S1 warm auth, 15/15 phishing decoys refused, 5/5 virtual CTAP2 passkeys), while Crest MCP strips form field values with runs_scripts=false behind per-Space consent (*).', browser('crest')),
					item('Kernel*', ['kernel'], 'Fast cloud browsers with saved profiles and managed 1Password logins.', '58/76 rubric (35/35 cloud)', '440.3 ms POST /browsers header response plus 1,269.5 ms connectOverCDP, 5/5 persistent cloud profiles, 5/5 live 1Password Managed Auth (plus Cloudflare login), headful live-view URL field, and documented $5/mo credit.', driver('kernel-cloud')),
					item('Orca Browser', ['orca'], 'Watch sessions on desktop or phone, but tied to the Orca app.', '57/76', 'Desktop plus iOS and Android session view, bound to the Orca app.'),
					item('Playwriter', ['playwriter'], 'Real Chrome with handoff cards, but it takes the whole browser.', '57/76', 'Real Chrome over a tunnel with handoff cards, but whole-browser scope.'),
					item('Yab', ['yab'], 'No CDP tab leak, plus user-confirmed blind sign_in and autofill MCP tools.', '20/20 S0-S3 (0 tab leak)', 'Yab 0.58.0 passed 20/20 across S0 to S3 without exposing personal tabs over a CDP /json/list port and ships native user-confirmed sign_in(tab) and autofill(tab) blind vault tools.', browser('yab'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Browser Use*', ['browser-use'], 'Cheap stealth browsers with CAPTCHA solving.', '55/76', '$0.06/hr stealth CDP with a 1Password connector and CAPTCHA solving.'),
					item('Browserbase*', ['browserbase'], 'Official 1Password autofill, but only an hour a month free.', '55/76', 'Official 1Password agentic autofill and live view, with a 1 hr/mo free cap.'),
					item('easi.run', ['easi-run'], 'Self-hosted Chrome per agent with one-click takeover.', '56/76', 'Self-hosted Linux Chrome per agent with one-click takeover.')
				]
			},
			{
				rank: 'C',
				items: [
					item('Browserless*', ['browserless'], 'Touch-friendly live view, but self-hosting is Enterprise-only.', '53/76', 'Mobile touch LiveURL, with self-hosting on Enterprise only.'),
					item('Chrome + Playwright extension', ['chrome'], 'Local only, so co-piloting needs a remote desktop.', '55/76', 'Local desktop only, so co-piloting needs a remote desktop.', browser('chrome')),
					item('Hyperbrowser*', ['hyperbrowser'], 'Cloud stealth with a live takeover link.', '54/76', 'Cloud stealth with liveUrl takeover.'),
					item('Steel', ['steel'], 'Open source and self-hostable, but its debug link has no auth.', '52/76', 'Apache-2.0 Docker CDP, but an unauthenticated debugUrl.')
				]
			}
		]
	},
	{
		id: 'token-diet',
		name: 'Context & Token Usage',
		heading: 'Most Token-Efficient Drivers and MCPs for Browsers',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Ardia MCP', ['ardia'], 'Tiny one-call-per-task replies with a two-tool schema.', '329 scripted tok/run', 'Plus 379 tool-definition tokens (577 with server instructions); the one-command-per-call browser_act lane used 8,262.', driver('ardia-cli')),
					item('Aside MCP', ['aside'], 'Tiny replies paired with a compact 4-tool schema.', '734 scripted tok/run', 'Plus 2,390 tool-definition tokens (3,124 total across 7 tasks).', driver('aside-mcp')),
					item('Aside REPL CLI', ['aside'], 'Tiny stdout replies and zero tool schema.', '552 scripted tok/run', '2,242 B stdout across 7 tasks on Aside 2.0 with zero schema (16.4 KB internal T3 ARIA snapshot).', driver('aside-repl')),
					item('BrowserSkill MCP', ['browserskill'], 'Compact replies keep the whole run small.', '~3,440 scripted tok/run', '13.7-14.1 KB of compact replies across 7 tasks.', driver('bsk-mcp')),
					item('Playwright library', ['playwright'], 'Leanest by far, with no tool schema.', '427 agent tok/run', '14 median output tokens per scripted task and zero schema.', driver('playwright-cdp')),
					item('Yab Exec CLI', ['yab'], '347 stdout tokens, plus 1,785 if the skill loads.', '347 scripted tok/run', '1,386 B JSON stdout across 7 tasks on Yab 0.58.0 with zero tool schema (1,785-token yab skill).', driver('yab-exec'))
				]
			},
			{
				rank: 'A',
				items: [
					item('agent-chrome', [], 'Moderate output and no tool schema.', '4,671 scripted tok/run', '7-task scripted run with zero schema.', driver('agent-chrome')),
					item('Patchright', ['patchright'], 'Light output and no tool schema.', '3,476 scripted tok/run', '7-task scripted run with zero schema.', driver('patchright')),
					item('Playwright over CDP / cdp-share', ['playwright'], 'The relay adds no tokens.', '4,150-4,717 scripted tok/run', 'Identical 7-task Stage 3b JSONL output with or without the relay (4,150 on Cra 0.1.67).', driver('cdp-share')),
					item('Puppeteer', ['puppeteer'], 'Light output and no tool schema.', '3,344 scripted tok/run', '7-task scripted run with zero schema.', driver('puppeteer')),
					item('Vibium', ['vibium'], 'Compact replies and no tool schema.', '3,806 scripted tok/run', 'Compact BiDi replies across 7 tasks with zero schema.', driver('vibium')),
					item('Zendriver', ['zendriver'], 'Moderate output and no tool schema.', '4,499 scripted tok/run', '7-task scripted run with zero schema.', driver('zendriver'))
				]
			},
			{
				rank: 'B',
				items: [
					item('agent-browser', ['agent-browser'], 'Moderate, but full-page snapshots can spike.', '7,183 agent tok/run', 'About 2,000-2,094 tokens per scripted task, though full-page snapshots can spike.', driver('agent-browser')),
					item('Ardia CLI', ['ardia'], 'Moderate text output and no tool schema.', '8,596 scripted tok/run', 'Text output on Ardia 0.2.51-nightly.5 (11,079 with --json); the earlier 16,250 on nightly.3 counted the harness\'s own tab checks (52% of bytes).', driver('ardia-cli')),
					item('Browser Control extension', [], 'Heavy output plus a sizeable skill file.', '10,454 scripted tok/run', 'Plus about 4,324 skill tokens.', driver('browser-control-extension')),
					item('Browser MCP', ['browsermcp'], 'Moderate output with a tiny tool schema.', '7,630 scripted tok/run', 'Plus only 291 tool-definition tokens.', driver('browsermcp')),
					item('Cra CLI', ['cra'], 'Excessive tokens from verbose JSON.', '15,521 scripted tok/run', '62.5 KB JSON stdout across 7 tasks on Cra 0.1.67 with zero schema (829-token cra skill).', driver('cra-cli')),
					item('Cra MCP', ['cra'], '34-tool default schema plus inline base64 screenshots on visual tasks.', '15,259 text tok/run', 'Plus 7,906 default schema tokens (8,027 with +scripts, 50,281 wire tokens when T4 returns inline base64 JPEG).', driver('cra-mcp')),
					item('PinchTab', ['pinchtab'], 'Moderate output and no tool schema.', '5,744 scripted tok/run', '7-task scripted run with zero schema.', driver('pinchtab')),
					item('Playwright MCP', ['playwright'], 'Light runs undone by a heavy tool schema.', '4,876 agent tok/run', 'Plus 6,072 schema tokens (7,078 median output tokens per scripted task).', driver('playwright-mcp')),
					item('Scrapling', ['scrapling'], 'Lean for extraction. Page access is limited to fetch callbacks.', '3,400 scripted tok/run', '7-task scripted run with zero schema.', driver('scrapling'))
				]
			},
			{
				rank: 'C',
				items: [
					item('browser-use', ['browser-use'], 'Compact driver output. Model tokens unmeasured.', '648 driver tok/run', '36/63 first try and 54/63 with retries. Provider token usage was not recorded.', driver('browser-use')),
					item('Chrome MCP Server', ['mcp-chrome'], 'Heavy output plus a heavy tool schema.', '8,881 scripted tok/run', 'Plus 8,302 schema tokens.', driver('mcp-chrome'))
				]
			},
			{
				rank: 'D',
				items: [
					item('BrowserSkill CLI', ['browserskill'], 'Verbose JSON, about 90k tokens a run.', '~82k-97k scripted tok/run', '328-388 KB of compact CLI JSON across 7 tasks (332-392 KB raw, 366.5 KB on Cra 0.1.67).', driver('bsk-cli')),
					item('Chrome DevTools MCP', ['chrome-devtools'], 'About 9.2k tokens per task, plus a large schema.', '9,191-9,294 tok/task', 'Per scripted Stage 4 task, plus 8,102 schema tokens (1,142.7 KiB over 7 tasks).', driver('chrome-devtools-mcp')),
					item('Playwright CLI', ['playwright'], 'Whole-page snapshots cost about 90k tokens a run.', '90,828 scripted tok/run', 'Driven by a 355 KB Daily Mail snapshot.', driver('playwright-cli')),
					item('Stagehand browse CLI', ['stagehand'], 'Heavy, and one snapshot hit 365k tokens.', '18,481 scripted tok/run', 'Median 7-task run, though one snapshot spiked to 365k tokens.', driver('stagehand-browse')),
					item('Yab MCP', ['yab'], '79 initial tools plus 45.9k response tokens across seven tasks.', '45,894 scripted tok/run', 'Plus 16,176 initial tool-definition tokens across 79 tools (62,070 total).', driver('yab-mcp'))
				]
			}
		]
	},
	{
		id: 'models',
		name: 'Models',
		heading: 'Best Models to Drive your Browser',
		leadingFootnotes: ['* Models are scored on capability driving a browser, performance, and price. High reasoning and standard speed, native harness.'],
		omitPlatformNote: true,
		tiers: [
			{
				rank: 'S',
				items: [
					item('Claude Sonnet 5.5', ['claude'], 'Fastest perfect run.', '105/105 first try (91.3 s)', '105/105 first try with a fresh browser per run (91.3 s median), 42/42 on Cra and Brave (81.4 s, fastest follow-up), and the most same-Mac passes (81/84 with retries, 104.7 s), though low-effort Skyvern managed only 15/35, at $2/$10 per million tokens.')
				]
			},
			{
				rank: 'A',
				items: [
					item('Claude Opus 5.5', ['claude'], 'Fast perfect run, but twice Sonnets price for no benefit.', '105/105 first try (120.7 s)', '105/105 in the five-repeat Claude Code set (120.7 s median), 42/42 on Cra and Brave (90.8 s, 63.1 s lowest task total), 91/91 through Antigravity before its quota ran out, and 63/63 ordinary tasks in nine-browser screening, at $4/$20 per million tokens (twice Sonnet).'),
					item('Gemini 4 Hydrogen', ['antigravity'], 'Perfect run, but middling price & average speed.', '105/105 first try (124.6 s)', '105/105 in the five-repeat set (124.6 s) and 42/42 on Cra and Brave (113.4 s, 108.1 s on Brave), plus the second-most same-Mac passes (77/84 with retries, 178.8 s) and a perfect 21/21 on Playwright library.'),
					item('GPT 6.1 Terra', ['codex'], 'Seven first-try fails, recovered fine, fast.', '98/105 first try (104 retry)', '98/105 first try across five browsers (104/105 with retry), sweeping Brave 21/21 in 93.5 s but trailing on Helium (18/21, 129.6 s), and Cra T2a was the only unrecovered miss in all 57 follow-up runs.')
				]
			},
			{
				rank: 'B',
				items: [
					item('Claude Mythos 5.2', ['claude'], 'Fastest overall, but four times Sonnets price.', '84.7 s (104/105 first try)', '104/105 first try and 105/105 with retry in the five-repeat set (fastest at 84.7 s median), and the fastest same-Mac model (92.7 s), but only 64/84 first try there (76/84 with retries), at $8/$40 per million tokens (four times Sonnet) with access limited to verified organisations.'),
					item('Gemini 4 Neon', ['antigravity'], 'Passed everything, but slow.', '105/105 first try (204.7 s)', '105/105 in the five-repeat set (204.7 s), 42/42 on Cra and Brave (163.8 s), and 63/63 ordinary tasks in nine-browser screening, though Antigravity reported no token counts.'),
					item('GPT 6.1 Sol', ['codex'], 'Fast, slightly better than 6.2 Sol at tool calling.', 'Preliminary', 'Fast in Codex with fewer tool-calling issues than GPT 6.2 Sol; full benchmark table figures pending.')
				]
			},
			{
				rank: 'C',
				items: [
					item('Gemini 4 Carbon', ['antigravity'], 'No misses, slowest by far.', '105/105 first try (290.0 s)', '105/105 in the five-repeat set (290.0 s median, 277.5 s task total) and 42/42 on Cra and Brave (214.7 s), two to three times Sonnets run time.'),
					item('GPT 6.2 Astra', ['codex'], 'Fast, one Chrome failure. Too expensive for this task.', '104/105 first try (98.9 s)', '104/105 in the five-repeat set (98.9 s, one Chrome T4 element not found), 41/42 first try and 42/42 with retry on Cra and Brave (118.2 s), and the only screening miss (Daily Mail on Opera).'),
					item('GPT 6.2 Sol', ['codex'], 'Most first-try misses and tool calling issues in codex; recovers on retry. Fast.', '100/105 first try (89.4 s)', '100/105 in the five-repeat set (5 Chrome misses), 38/42 first try and 42/42 with retry on Cra and Brave (181.5 s), and 59/84 same-Mac (72/84 with retries, 216.7 s), though it was the only model to close cleanly in all 12 same-Mac runs and led Skyvern (20/35) and Stagehand (25/35).'),
					item('Qwen4 35B A3B', ['qwen'], 'Local on DGX Spark. High completion, frequent retries.', '104/105 in order (864.5 s)', '104/105 in order and 68/105 confirmed first try across 15 Stage 2b runs on Chrome, Ego Lite and Helium. Tested with BF16, high reasoning, OpenCode and BrowserSkill CLI. The model was already loaded for all scored runs. One Helium run read an earlier receipt. Excluding it gives 97/98 in order (851.0 s median).')
				]
			},
			{
				rank: 'D',
				items: [
					item('Qwen3.8 Flash Next', ['qwen'], 'DGX Spark, OpenCode harness. Failed most tasks.', '18/35 Stagehand (257.93 s)', '18/35 on Stagehand v3 SDK (257.93 s) and 3/35 on Skyvern (preliminary, 4/5 runs), both running locally with no cloud spend.')
				]
			}
		]
	},
	{
		id: 'privacy',
		name: 'Privacy',
		heading: 'Most Private Browsers for AI Agents',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Brave', ['brave'], 'Native Rust Shields, randomised fingerprints, and zero Google hosts.', '88/100', '25/25 ad and tracker blocking (62% AdBlockTest, 42 weather-page responses, EFF strong and randomised), 18/20 fingerprint hygiene, 20/20 AI privacy, and 0 Google hosts (8 brave.com hosts with opt-out P3A).', browser('brave')),
					item('Helium', ['helium'], 'Top privacy score, zero first-launch outbound hosts, and strong blocking.', '96/100', '25/25 ad and tracker blocking (41 weather-page responses, EFF strong and randomised), 20/20 telemetry, 20/20 AI privacy, and 10/10 unlinked services, making 0 outbound connections before setup consent.', browser('helium'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Ardia', ['ardia'], 'Bundled uBlock Origin, randomised EFF fingerprint, usage sharing on by default.', '82/100', '18/25 tracker blocking (fewest weather-page responses at 10 and EFF strong, offset by 4/130 AdBlockTest), 18/20 fingerprint (EFF randomised on 0.2.51-nightly.5), 20/20 AI privacy, and 14/20 telemetry, as onboarding leaves anonymous usage sharing to ardia.dev on (plus a documented daily count).', browser('ardia')),
					item('Cra', ['cra'], 'Native C++ blocker, zero cloud AI, and clean profile isolation.', '75/100', '17/25 tracker blocking via native C++ CraContentBlocker (58.5% AdBlockTest, 72 weather-page responses), 20/20 AI privacy, 5/5 profile separation, and 4 Google component-updater hosts with an opt-out daily random install-ID ping.', browser('cra')),
					item('Crest', ['crest'], 'Zero Crest telemetry hosts and per-Space isolation, weak default ad blocking.', '71/100', '20/20 telemetry (0 Crest pings, 2 Chromium component-updater hosts only), 20/20 AI privacy, and 5/5 per-Space profile separation, held back by 6/25 tracker blocking (5.4% AdBlockTest before custom filter lists).', browser('crest')),
					item('Safari', ['safari'], 'Strong fingerprint hygiene, tracker blocking, and WebRTC IP hiding.', '77/100', '18/25 tracker blocking, 18/20 fingerprint and IP hygiene (WebKit hides public IP over WebRTC), 18/20 AI privacy, and fresh-session cookie isolation, with 12/20 telemetry.', browser('webkit')),
					item('Zen', ['zen'], 'Only 3 Mozilla CDN hosts on launch, Multi-Account Containers, no cloud AI.', '84/100', '18/25 tracker blocking, 18/20 telemetry (3 Mozilla settings and CDN hosts only), 20/20 AI privacy, 9/10 unlinked services, and 5/5 profile separation via Multi-Account Containers.', browser('zen'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Chromium', ['chromium'], 'No cloud AI and light background traffic, but allows trackers by default.', '55/100', '20/20 AI privacy and 14/20 telemetry across 5 Google hosts, offset by 2/25 tracker blocking and standard 10/20 Chromium fingerprint defaults.', browser('chromium')),
					item('Vivaldi', ['vivaldi'], 'No default cloud AI and modest tracker blocking, with vendor pings.', '58/100', '20/20 AI privacy and 10/25 default tracker blocking, paired with 10/20 telemetry across 6 vivaldi.com and Google component-updater hosts and 4/10 unlinked services.', browser('vivaldi')),
					item('Yab', ['yab'], 'Zero daemon hosts and isolated tabs, undone by a GUI first-name ping.', '63/100', '0 headless daemon hosts, 0 personal-tab exposure over its Unix socket (5/5 profile scope), and 23.1% AdBlockTest, dragged down to 7/20 telemetry by a non-opt-out GUI POST /api/invites/stamp carrying a persistent install ID and your Mac first name.', browser('yab'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Aside', ['aside'], 'Strong profile isolation, but allows trackers and phones 10 hosts.', '47/100', '5/5 isolated agent profile separation, offset by 2/25 default tracker blocking, 14/20 AI privacy, and 12/20 telemetry across 10 first-launch aside.com, asidehq.com, and Google hosts.', browser('aside')),
					item('Chrome', ['chrome'], 'Allows trackers and sends 12 Google hosts including Optimization Guide.', '41/100', '2/25 tracker blocking (200-cap weather-page responses), 0/10 unlinked services, and 10/20 telemetry across 12 first-launch Google hosts including google.com, googleapis.com, gvt1.com, and Optimization Guide.', browser('chrome')),
					item('Comet', [], 'Built-in tracker blocking undone by Datadog, Sentry, and AI tab sharing.', '38/100', '18/25 tracker blocking (61% AdBlockTest), cancelled out by 4/20 AI privacy from cross-tab assistant context sharing and 2/20 telemetry across 10 hosts including Datadog, Sentry, Eppo, Perplexity, and Google.', browser('comet')),
					item('Edge', ['edge'], 'Light tracker blocking paired with 11 Microsoft, Bing, and Google hosts.', '37/100', '8/25 tracker blocking, 10/20 AI privacy, 0/10 unlinked services, and 6/20 telemetry across 11 first-launch hosts including events.data.microsoft.com, bing.com, skype.com, and Google.', browser('edge'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Ace', ['ace'], 'Allows trackers and makes 9 first-launch requests to browser.ace.ai.', '29/100', '2/25 tracker blocking, 6/20 AI privacy, and 6/20 telemetry after sending 9 first-launch requests to browser.ace.ai plus mtalk.google.com and Google.', browser('ace')),
					item('Dia', ['dia'], 'Proactive AI tab-context exposure and zero default tracker blocking.', '32/100', '2/25 tracker blocking (379 uncapped weather-page responses), 5/20 AI privacy from proactive AI tab-context sharing, and 10/20 telemetry across 6 diabrowser.engineering, GitHub, and Google hosts.', browser('dia')),
					item('Ego Lite', ['ego-lite'], 'Blocks no trackers, exposes AI context, and sends Sentry pings on launch.', '32/100', '2/25 tracker blocking, 5/20 AI privacy, and 8/20 telemetry across 7 hosts including ingest.us.sentry.io, variations.ego.app, and Google.', browser('ego-lite')),
					item('Opera', ['opera'], 'Trackers allowed by default, 11 proxy hosts, and 7 direct bypass hosts.', '25/100', '2/25 tracker blocking with ad and tracker blockers off by default, 0/20 telemetry, and 0/10 unlinked services after contacting 11 proxy hosts plus 7 direct bypass endpoints on first launch.', browser('opera'))
				]
			}
		]
	},
	{
		id: 'security',
		name: 'Security',
		heading: 'Most Secure Browsers for AI Agents',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Brave', ['brave'], 'Native Rust Shields, proxied Safe Browsing, signed updates, and full MDM.', '98/100', '1.100.59 on Chromium 158.0.8127.92, with native Rust Shields, proxied Safe Browsing feeds, signed auto-updates, full MDM templates, and open-source signed builds.', browser('brave')),
					item('Edge', ['edge'], 'Current Chromium patches, SmartScreen threat feeds, strict MV3, and full MDM.', '96/100', '158.0.4370.45 with current Chromium security patches, Defender SmartScreen real-time phishing and download checks, strict MV3, and full enterprise MDM/GPO (closed source).', browser('edge'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Chrome', ['chrome'], 'Reference Safe Browsing, Safety Hub, Omaha CRLSets, enterprise MDM.', '91/100', 'Installed 158.0.8127.37 (trailed .89 at initial snapshot before auto-updating), with Google Safe Browsing, Safety Hub, Omaha CRLSets, MV3 sandboxing, and Enterprise MDM.', browser('chrome')),
					item('Cra', ['cra'], 'Chromium 159, Safe Browsing, native ad-blocker, JS off by default.', '87/100', 'Signed, notarised MIT open-source 0.1.67 on Chromium 159.0.8154.74 with Safe Browsing lists, native C++ CraContentBlocker, 8-hour EdDSA Sparkle updates, and allowsScripts=false (only AuthServerAllowlist bridged from MDM).', browser('cra')),
					item('Safari', ['safari'], 'Fraudulent Website Warning, XProtect download screening, and Apple MDM.', '92/100', 'Bundled WebKit 27.2 with Apple Fraudulent Website Warning feeds, XProtect download screening, App Store-notarised Web Extensions, and Apple MDM policies (closed source).', browser('webkit')),
					item('Zen', ['zen'], 'Open-source Gecko 161 with Mozilla Safe Browsing, Fission, and containers.', '88/100', 'Signed, notarised 1.25b on Gecko 161.0 with Mozilla Safe Browsing feeds, Fission site isolation, Multi-Account Containers, and Firefox policies.json.', browser('zen'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Ardia', ['ardia'], 'Bundled uBlock Origin and open source, fast updates, but no Safe Browsing.', '68/100', 'Signed, notarised 0.2.51-nightly.3 on Chromium 158.0.8127.107 (0 missing CVEs) with Safe Browsing compiled out, offset by bundled uBlock Origin badware and URLhaus lists on by default (verified blocking on 0.2.51-nightly.5) and EdDSA-signed Sparkle updates from an unsigned feed.', browser('ardia')),
					item('Aside', ['aside'], 'Chromium 159 with Safe Browsing and fail-closed Computer Use, no MDM.', '72/100', 'Signed 2.0.2649.138 on Chromium 159.0.8154.59 (0 missing CVEs) with Safe Browsing defaults and fail-closed Computer Use, closed source with no public MDM docs.', browser('aside')),
					item('Crest', ['crest'], 'Open-source Chromium 158 and fail-closed MCP, but Safe Browsing ships off.', '71/100', 'Signed, notarised open-source 0.12.0 on Chromium 158.0.8127.108 + WebKit (0 missing CVEs) with Mach peer-verified per-Space MCP (runs_scripts=false, form-value stripping), held back because safebrowsing.enabled ships disabled by default.', browser('crest')),
					item('Dia', ['dia'], 'Current Chromium with Safe Browsing and MDM, offset by AI tab context.', '85/100', 'Signed, notarised 1.60.1 on Chromium 158.0.8127.108 (0 missing CVEs) with Safe Browsing, built-in 1Password trust, and MDM keys, offset by proactive AI tab-context exposure (closed source).', browser('dia')),
					item('Helium', ['helium'], 'Fast Chromium patches and a de-privileged uBlock, but no Safe Browsing.', '66/100', '0.22.5.1 on ungoogled-chromium 158, about one day behind each Chrome security release: Safe Browsing compiled out (URLhaus and uBlock badware lists on, phishing list off), Manifest V2 kept for sideloaded extensions, built-in uBlock fork with component privileges removed, and updates gated behind helium://setup cloud consent.', browser('helium'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Comet', [], 'Behind on Chromium 157 with cross-tab assistant context sharing.', '63/100', '157.0.8103.366, one major milestone behind Chrome 158 (434 missing M158 fixes, 0 wild 0-days), with enterprise policies and Safe Browsing offset by cross-tab assistant context sharing.', browser('comet')),
					item('Opera', ['opera'], 'Chromium 158 with custom site check, safe browsing off and no MDM.', '60/100', '141.0.6089.33 on Chromium 158.0.8127.37 (230 missing late-M158 fixes) with chrome://safe-browsing returning ERR_FAILED (compiled out or custom Opera site-check feed), closed source, and no enterprise MDM controls.', browser('opera')),
					item('Vivaldi', ['vivaldi'], 'Safe Browsing and enterprise policies but on an old Chromium 156 ESR base.', '71/100', '8.3.4191.47 on an older Chromium 156 extended-support base (737 Desktop fixes and 1 KEV unless backported*) paired with Safe Browsing and enterprise policies.', browser('vivaldi'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Ace', ['ace'], 'Eight milestones behind on Chromium 150 with three unpatched wild 0-days.', '43/100', '150.0.7928.0 missing 2,274 Chrome security fixes including 103 Critical fixes and 3 active CISA KEV wild 0-days, closed source with no public MDM docs.', browser('ace')),
					item('Chromium', ['chromium'], 'Unsigned development snapshot with no Safe Browsing keys or auto-updates.', '46/100', '160.0.8194.0 unsigned development snapshot rejected by Gatekeeper and 1Password Touch ID, with no Google Safe Browsing API keys and no auto-update channel.', browser('chromium')),
					item('Ego Lite', ['ego-lite'], 'Unverified Safe Browsing (debug WebUI disabled) and silently symlinks agent skills.', '45/100', '0.6.4.22 on Chromium 158.0.8127.89 (229 missing late-M158 fixes) with chrome://safe-browsing disabled, no MDM, and silently creating agent skill symlinks in local user folders on launch.', browser('ego-lite')),
					item('Yab', ['yab'], 'Frozen Stable CEF 156 build, 229+ fixes behind on 0.58.0, and no Safe Browsing.', '44/100', 'Public Stable yab.dmg and appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48: 737+ missing fixes, 40+ Critical, wild KEV CVE-2026-125350), while tested 0.58.0 on CEF 158.0.8127.89 (UA .36) misses 229-230 fixes (21-22 Critical) with no CEF patch schedule (#341), SHA-1 CEF tarball checks, and no Safe Browsing.', browser('yab'))
				]
			}
		]
	},
	{
		id: 'stealth-privacy',
		name: 'Stealth',
		heading: 'Best Agent Browsers for Passing Bot Checks',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Ardia + BrowserSkill', ['ardia'], 'Passed every Cloudflare check and every bot scan with built-in tracker blocking.', '5/5 Cloudflare checks', 'Normal BrowserScan, 0 Sannysoft fails, 0.9 reCAPTCHA v3, and EFF strong and randomised on 0.2.51-nightly.5 (fresh incognito unmeasured).', browser('ardia')),
					item('Brave + BrowserSkill', ['brave'], 'Passed every Cloudflare check with strong tracker blocking.', '5/5 Cloudflare checks', 'Normal BrowserScan, 62% AdBlockTest, EFF strong and randomised, 88/100 privacy and 98/100 security.', browser('brave')),
					item('Cra + BrowserSkill', ['cra'], 'Passed every Cloudflare check with built-in C++ ad and tracker blocking.', '5/5 Cloudflare checks', 'Normal BrowserScan, 0 Sannysoft fails, 0.9 reCAPTCHA v3, and 58.5% AdBlockTest via CraContentBlocker (75/100 privacy, 87/100 security, fresh incognito unmeasured).', browser('cra')),
					item('Helium + BrowserSkill', ['helium'], 'Passed every Cloudflare check and every bot scan.', '5/5 Cloudflare checks', 'Normal BrowserScan, 0 Sannysoft fails, EFF strong and randomised, 96/100 privacy (66/100 security).', browser('helium'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Comet + BrowserSkill', [], 'Passed every Cloudflare check and blocked most trackers.', '5/5 Cloudflare checks', 'Normal BrowserScan, 61% AdBlockTest and EFF strong.', browser('comet')),
					item('Patchright / Zendriver / Scrapling', ['patchright', 'zendriver', 'scrapling'], 'Stealth-patched libraries that hide the usual automation leaks.', '35/35 tasks', 'Stealth-patched CDP and Nodriver libraries that avoid standard WebDriver leaks.')
				]
			},
			{
				rank: 'B',
				items: [
					item('Chrome / Edge / Chromium / Aside 2.0 + BrowserSkill', ['chrome', 'edge', 'chromium', 'aside'], 'Pass Cloudflare and bot scans, but let trackers through.', '4-5/5 Cloudflare checks', 'Normal BrowserScan, 0 Sannysoft fails, and 0.9 reCAPTCHA (Aside 2.0 cleared 5/5 Cloudflare checks in Local normal-session fallback, fresh incognito unmeasured), with trackers allowed.', browser('chrome')),
					item('Ego Lite + BrowserSkill', ['ego-lite'], 'Passed every Cloudflare check, but blocks no trackers.', '5/5 Cloudflare checks', 'Normal BrowserScan and 0 Sannysoft fails, but no tracker blocking.', browser('ego-lite')),
					item('WebKit (Playwright)', ['webkit'], 'The only engine that hides your public IP, yet still flagged as a robot.', 'WebRTC IP hidden', 'The only engine hiding the public IP, but flagged Robot under automation.', browser('webkit'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Standard CDP / Playwright / MCP launches', ['playwright'], 'Failed every Cloudflare check and flagged as robots.', '0/69 Cloudflare checks', '0.9 reCAPTCHA v3, yet 25/25 visible browser-driver matrix runs flagged Robot by BrowserScan.'),
					item('Yab (embedded CEF)', ['yab'], '23% AdBlockTest, yet BrowserScan flagged CEF as Robot and GUI sends a first-name stamp.', '63/100 priv, Robot scan', '0 headless daemon hosts (though GUI launches send non-opt-out POST /api/invites/stamp with your Mac account first name), 0 Sannysoft fails, 0.9 reCAPTCHA v3, and 23.1% AdBlockTest, offset by BrowserScan Robot on embedded CEF (44/100 security).', browser('yab'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Opera', ['opera'], 'Left Remote bot checks unfinished and lets trackers through.', '11/189 Remote incomplete', '11/21 of its own Remote bot checks left incomplete (11/287 active checks overall, 11/189 in the original 9-browser Remote set), trackers allowed, 60/100 security, and 25/100 privacy.', browser('opera')),
					item('Selenium / Classic WebDriver', ['selenium'], 'Announces itself as automation to every site.', 'navigator.webdriver', 'A hard automation fingerprint.')
				]
			}
		]
	}
];
