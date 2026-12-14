export type TierRank = 'S' | 'A' | 'B' | 'C' | 'D';
export type TierListId =
	| 'overall-browser'
	| 'local-drivers'
	| 'signed-in-copilot'
	| 'models'
	| 'privacy'
	| 'security'
	| 'stealth-privacy'
	| 'memory'
	| 'scripting';

export interface TierItem {
	readonly name: string;
	readonly logos: readonly string[];
	readonly note: string;
	readonly metric: string;
	readonly rates?: string;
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
	readonly ratesLabel?: string;
	readonly leadingFootnotes?: readonly string[];
	readonly footnotes?: readonly string[];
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
	'Crest MCP': 'https://crestbrowser.com/',
	'Dia': 'https://www.diabrowser.com/',
	'easi.run': 'https://docs.easi.run/',
	'Edge': 'https://www.microsoft.com/edge',
	'Ego Lite': 'https://lite.ego.app/',
	'Firefox': 'https://www.firefox.com/',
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

const anthropic = 'https://platform.claude.com/docs/en/about-claude/pricing';
const google = 'https://ai.google.dev/gemini-api/docs/pricing';
const openai = 'https://developers.openai.com/api/docs/pricing/';

const model = (name: string, logo: string, href: string, rates: string, metric: string, note: string, rationale: string): TierItem => ({
	...item(name, [logo], note, metric, rationale),
	href,
	rates
});

const browser = (id: string): string => `var(--browser-${id})`;
const driver = (id: string): string => `var(--driver-${id})`;

export const tierLists: readonly TierList[] = [
	{
		id: 'overall-browser',
		name: 'Overall',
		heading: 'Best Browsers to give your AI Agent',
		leadingFootnotes: ['* Cloud browser'],
		footnotes: [
			'Firefox and other Gecko and WebKit browser testing is still in progress.'
		],
		tiers: [
			{
				rank: 'S',
				items: [
					item('Brave', ['brave'], 'Top security score, strong default privacy, and high reliability across drivers.', '97/100 sec & 87/100 priv', '97/100 security, 87/100 privacy, built-in 1Password desktop trust, native Rust Shields (42 weather-page responses), proxied Safe Browsing, 101.8 ms warm sign-in, 5/5 Cloudflare checks, 58/60 with retries using same-Mac agent-browser, and 118/120 strict (120/120 with retry) in CLI follow-up runs.', browser('brave')),
					item('Cra', ['cra'], 'Lowest Chromium idle RAM, top Speedometer 3.1, built-in CLI and MCP, JS off by default.', '627 MB idle & 94/100 sec', 'MIT open-source Chromium 159.0.8154.74 (94/100 security, 78/100 privacy, 627 MB idle RSS, 105.9 MB settled footprint, 76.2 top Speedometer 3.1) with built-in Cra MCP (25.4 ms warm tab open) and Cra CLI running with allowsScripts=false, 30/39 BrowserSkill Local features plus native download and PDF export, 5/5 Cloudflare checks, and 104.2 ms warm sign-in.', browser('cra')),
					item('Firefox', ['firefox'], 'Preliminary result, testing still in progress.', 'Testing in progress', 'Preliminary result, testing still in progress.', browser('firefox'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Ardia', ['ardia'], 'Built-in MCP and CLI, strong tracker blocking, and rapid updates.', '81/100 priv & 10 ad hits', 'Ardia 0.2.51-nightly.5 ships native two-tool Ardia MCP and Ardia CLI 0.8.0 (67 ms warm open), scored 81/100 privacy (10 weather-page responses, EFF randomised) and 74/100 security on an ungoogled-chromium base, 29/39 BrowserSkill Local features, 5/5 Cloudflare checks, and 133.5 ms warm sign-in.', browser('ardia')),
					item('Aside', ['aside'], 'Built-in vault, CLI, MCP, and autonomous subagent.', '15/15 subagent & 30/39 feat', 'Aside 2.0.2649.138 ships Aside Vault, 4-tool Aside MCP, incognito Aside REPL, and aside exec (15/15 tasks), alongside 30/39 BrowserSkill Local features (3/3 upload and download), 5/5 Cloudflare checks, 79/100 security, and 52/100 privacy.', browser('aside')),
					item('Crest', ['crest'], 'Low idle memory, zero vendor telemetry, and fail-closed per-Space MCP with JS off.', '648 MB idle & 97 ms S1', 'Open-source Chromium 158.0.8127.108 + WebKit (80/100 security with Safe Browsing off by default, 75/100 privacy, 0 Crest telemetry hosts, 181.9 MB 60 s footprint, 75.1 Speedometer 3.1), 29/39 features, 97.2 ms warm sign-in, and Mach peer-verified per-Space MCP with runs_scripts=false.', browser('crest')),
					item('Helium', ['helium'], 'Best privacy score, strong tracker blocking, and zero misses in main model runs.', '225/225 strict (93/100 priv)', '93/100 privacy, 225/225 in-order main model confirmation tasks, 5/5 Cloudflare checks, 25/25 ad and tracker blocking (41 weather-page responses), and zero outbound hosts on first launch before setup consent; 74/100 security.', browser('helium')),
					item('Kernel*', ['kernel'], 'CAPTCHA handoff, remote live view, and official 1Password injection.', '58/76 rubric', 'Hosted cloud microVMs with 5/5 persistent cloud profiles, 5/5 live 1Password Managed Auth logins (plus Cloudflare login in 44.68 s), remote upload, and LiveURL (575.9 ms POST header response*).', driver('kernel-cloud'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Browser Use*', ['browser-use'], 'Stealth cloud CDP, 1Password connector, and CAPTCHA solving.', '55/76 (doc audit*)', 'Stealth cloud CDP with residential proxies, 1Password connector, CAPTCHA solver, and LiveURL (live tasks not yet measured*).'),
					item('Browserbase*', ['browserbase'], '1Password autofill and live view, though only an hour free.', '55/76 (doc audit*)', 'Cloud CDP with official 1Password autofill, live takeover, stealth, and saved contexts (1 hr/mo free cap, live tasks not yet measured*).'),
					item('Chrome', ['chrome'], 'Strong security and universal driver support, but five of the six main CLI misses occurred on Chrome.', '215/220 strict', '90/100 security, 42/100 privacy, 4/5 Cloudflare checks, and five missed tasks on Codex.', browser('chrome')),
					item('Dia', ['dia'], '96 ms fastest warm sign-in and 33/39 features, offset by weak privacy.', '33/39 feat & 96 ms S1', 'Upgraded to 1.60.1 (Chromium 158.0.8127.108, 0 missing CVEs, 81/100 security, 33/100 privacy, built-in 1Password desktop trust, 70.4 Speedometer 3.1), tying the top 33/39 features with 96.3 ms fastest warm sign-in.', browser('dia')),
					item('Edge', ['edge'], 'Strong security and built-in 1Password trust, paired with weak default privacy.', '95/100 sec & 38/100 priv', '95/100 security (SmartScreen threat feeds), 38/100 privacy, built-in 1Password desktop trust, and 4/5 Cloudflare checks.', browser('edge')),
					item('Zen', ['zen'], 'Native Firefox-engine automation that tied 33/39 features, including PDF text.', '21/25 BiDi & 33/39 feat', 'Native Gecko WebDriver BiDi tying 33/39 features (including 3/3 in-browser PDF text via pdf.js) with 91/100 security, 87/100 privacy, and four demo-login misses in scripted core.', browser('zen'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Browserless*', ['browserless'], 'Touch-friendly live view, but self-hosting needs Enterprise.', '53/76 (doc audit*)', 'Hosted CDP/REST browser platform with mobile touch LiveURL and stealth; Enterprise-only self-hosting (live tasks not yet measured*).'),
					item('Chromium', ['chromium'], 'Unsigned development snapshot that never auto-updates.', '45/100 sec & 56/100 priv', '5/5 Cloudflare checks and 33/39 BrowserSkill Local features, but an unsigned snapshot rejected by Gatekeeper and 1Password Touch ID with no auto-updater and 0/5 TodoMVC in Stage 3 BrowserSkill Remote.', browser('chromium')),
					item('Comet', [], 'Built-in tracker blocking, but behind on Chromium updates.', '57/100 sec (434 CVEs)', '5/5 Cloudflare checks and built-in 1Password trust, but trails on Chromium 157 (434 missing M158 fixes) with 57/100 security and 37/100 privacy.', browser('comet')),
					item('Ego Lite', ['ego-lite'], 'High model pass rate undone by profile restart failures, skill symlinks, and weak security.', '219/220 strict (46/100 sec)', '219/220 strict (220/220 with retry) in main model confirmation and 5/5 Cloudflare checks, but restored cookies on 0/5 profile-only restarts, silently symlinks agent skills, and scored 46/100 security and 30/100 privacy.', browser('ego-lite')),
					item('Hyperbrowser*', ['hyperbrowser'], 'Stealth cloud browser with live view, no password vault.', '54/76 (doc audit*)', 'Managed stealth cloud browsers with liveUrl takeover, CAPTCHA solver, and MCP; no vault integration (live tasks not yet measured*).'),
					item('Safari', ['safari'], 'Lowest idle RAM and strong security, but wipes session cookies and lacks CDP.', '279 MB idle & 0/5 S1', '92/100 security, 76/100 privacy, 279 MB idle RSS (86.9 MB 60 s footprint), and 27/39 features over safaridriver, but wipes session cookies on close (0/5 restarts), fails upload/download, and lacks CDP or BrowserSkill.', browser('webkit')),
					item('Yab', ['yab'], 'Zero CDP tab leak and blind sign_in tools, but hundreds of Chromium fixes behind.', '51/100 sec (229-737 CVEs)', '18/39 features including 3/3 in-browser PDF text, 0 personal-tab leak over its Unix socket, and blind sign_in(tab)/autofill(tab) tools, but Stable yab.dmg remains frozen on 0.51.0 (CEF 156, 737+ missing fixes + wild KEV CVE-2026-125350), tested 0.58.0 misses 229-230 fixes with no Safe Browsing or patch schedule, and GUI launches send a non-opt-out first-name ping.', browser('yab'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Ace', ['ace'], 'Tied top 33/39 features, undone by Chromium 150 and three wild 0-days.', '2,274 missing CVEs (3 KEVs)', '33/39 BrowserSkill Local features and 105.5 ms warm sign-in, but ships on Chromium 150.0.7928.0 (eight milestones behind Chrome 158, 103 Critical fixes and 3 CISA KEV wild 0-days missing, 47/100 security, 30/100 privacy).', browser('ace')),
					item('Opera', ['opera'], 'Missed Daily Mail in core and Stage 3, 20/39 features, and last on privacy.', '24/25 core & 20/39 feat', '5/5 Cloudflare checks, 2.5 s close, 68/100 security, and 26/100 privacy.', browser('opera')),
					item('Vivaldi', ['vivaldi'], 'Old Chromium 156 base, 18/25 BSK Local core, and a broken pairing pop-up.', '18/25 BSK Local & 24/39 feat', 'Chromium 156 extended-support base (71/100 security, 61/100 privacy), scoring 18/25 core and 24/39 features via BSK Local after its Remote pairing pop-up rejected paste.', browser('vivaldi'))
				]
			}
		]
	},
	{
		id: 'local-drivers',
		name: 'Drivers & MCPs',
		heading: 'Most Capable and Reliable Browser Drivers and MCPs',
		tiers: [
			{
				rank: 'S',
				items: [
					item('agent-browser', ['agent-browser'], 'Native Rust CLI with compact snapshots and top same-Mac retry reliability.', '58/60 with retries (Brave)', 'Led same-Mac agent retries on Brave (48/60 strict, 58/60 with retries across all 12 runs) with 124 to 129 ms remote attach and live-view handoff, though remote scripted checks uploaded zero-byte files.', driver('agent-browser')),
					item('BrowserSkill MCP', ['browserskill'], 'Drives real paired browsers cleanly past bot checks with compact replies.', '65/76 handoff & 5/5 T5', 'Clears passive Cloudflare and BrowserScan checks on paired browsers, keeps replies compact versus BrowserSkill CLI, and pairs with bsk-autofill for live 1Password logins; remote mode blocks file I/O by design.', driver('bsk-mcp')),
					item('Playwright library / CDP', ['playwright'], 'Highest local capability and lowest attach overhead.', '39/39 local cap (7 browsers)', 'Hit 33/39 strict and 39/39 capability across seven local browsers with 21 to 28 ms remote attach; standard launches trip BrowserScan without stealth patches and remote downloads saved unreadable 31-byte files.', driver('playwright-cdp')),
					item('Playwright MCP', ['playwright'], 'Cross-engine MCP passing remote uploads, scroll, and WebKit/Firefox capability.', '39/39 cap (WebKit & Firefox)', 'Passed remote upload and infinite scroll across all six browsers and hit 33/39 strict / 39/39 capability on WebKit and Firefox; missed Daily Mail on WebKit in same-Mac agent runs.', driver('playwright-mcp'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Ardia CLI', ['ardia'], 'Native CLI with 67 ms warm opens on Ardia 0.2.51-nightly.5.', '67 ms warm open', 'Native CLI 0.8.0 with a 67 ms warm open over --port DevTools on nightly.5 (575 ms on nightly.3) and 103 ms over the native socket on 0.2.51 (build 155), passing 25/25 on an idle Mac; drives Ardia only and the native socket needs one-time GUI consent.', driver('ardia-cli')),
					item('Ardia MCP', ['ardia'], 'Native two-tool stdio MCP (browser_repl and browser_act), driving Ardia only.', '2-tool native MCP', 'Compact two-tool MCP; on Ardia 0.2.51 (build 155) browser_repl passed 25/25 in 5.86 s across the five tasks with 329 task tokens per run, and browser_act passed 25/25 in 7.00 s; works exclusively with Ardia.', driver('ardia-cli')),
					item('Aside 2.0 exec', ['aside'], 'Built-in autonomous subagent that passed all 15/15 tasks.', '15/15 tasks', 'Passed all three measured autonomous runs on an empty dedicated Aside 2.0 agent profile.', driver('aside-exec')),
					item('Aside MCP', ['aside'], 'Native 4-tool stdio MCP on an isolated Aside agent profile.', '4-tool isolated MCP', 'Drives an isolated Aside 2.0 agent profile over stdio JSON-RPC (browser_profiles, repl, memory_search, exec); coupled to Aside.', driver('aside-mcp')),
					item('Aside REPL CLI', ['aside'], 'Incognito Playwright-style REPL bundled inside Aside 2.0.', 'Incognito REPL', 'Runs Playwright-style commands inside an incognito Aside 2.0 context; omits the Aside Vault passwordManager global.', driver('aside-repl')),
					item('BrowserSkill CLI', ['browserskill'], 'Same paired-browser stealth and handoff as MCP, with verbose JSON replies.', '5/5 T5 (paired browsers)', 'Shares BrowserSkill\'s paired-browser stealth and request-help handoff without MCP setup, but returns verbose JSON compared with BrowserSkill MCP.', driver('bsk-cli')),
					item('Cra CLI', ['cra'], 'Built-in CLI over Cra\'s 0700 Unix socket with page JS off by default.', 'allowsScripts=false', 'Runs over Cra\'s local Unix socket with 42 ms warm background tab opens, allowsScripts=false, native upload/download/PDF, and clean=true isolated tabs; macOS and Cra only.', driver('cra-cli')),
					item('Cra MCP', ['cra'], 'Built-in 34-tool local MCP with page JS and history search off by default.', '25 ms warm tab, JS off', 'Hardened default mode (allowsScripts=false, allowsHistory=false) with 25.4 ms warm background tab opens and native file/PDF support; macOS and Cra only.', driver('cra-mcp')),
					item('Patchright', ['patchright'], 'Drop-in Playwright fork patching CDP Runtime.enable leaks.', '44 ms warm open (stealth)', 'Stealth-patched Chromium CDP library with 44 ms warm tab opens; Chromium only.', driver('patchright')),
					item('Puppeteer', ['puppeteer'], 'Cross-engine Node CDP and BiDi library with fast warm opens.', '42 ms warm open', '42 ms warm tab open and 0.48 s teardown on Chrome; Chromium and Firefox only.', driver('puppeteer')),
					item('Vibium', ['vibium'], 'Go CLI and MCP speaking W3C WebDriver BiDi.', '92 ms warm open (BiDi)', 'W3C WebDriver BiDi CLI/MCP; vibium install strips macOS quarantine, so testing used chromedriver connect mode.', driver('vibium')),
					item('Yab Exec CLI', ['yab'], 'Unix-socket JS-batch CLI with 85 ms cold launch and zero CDP tab leak.', '85 ms cold & 3/3 PDF', '85 ms cold daemon socket launch, 0 personal-tab exposure, and 3/3 in-browser PDF text; 742 ms warm CEF tab open and Yab/macOS only.', driver('yab-exec')),
					item('Zendriver', ['zendriver'], 'Pure async Python CDP with no WebDriver binary, but disables site isolation.', '40 ms warm open (stealth)', '40 ms warm tab open over direct async CDP without WebDriver; AGPL-3.0 and disables Chrome site isolation by default.', driver('zendriver'))
				]
			},
			{
				rank: 'B',
				items: [
					item('agent-chrome', [], 'Opens background tabs in 20 ms, but transport-only and unauthenticated.', '20 ms warm tab', '20 ms warm tab open with isolated profiles, but listens unauthenticated on loopback with no snapshot CLI.', driver('agent-chrome')),
					item('Browser MCP', ['browsermcp'], 'Single-tool extension MCP, but attaches to your active personal profile.', '224 ms warm open', 'Single-tool MCP extension driving Chrome; shares personal cookies and open tabs with the agent.', driver('browsermcp')),
					item('cdp-share', [], 'Lightweight CDP multiplexer with no auth or pause controls.', '35 ms warm open', 'Shares one running Chrome over loopback or tunnel, but raw unauthenticated CDP with no audit log or secret isolation.', driver('cdp-share')),
					item('Chrome MCP Server', ['mcp-chrome'], '27-tool extension MCP on Helium; blocked by signed Chrome 158.', '293 ms warm open (Helium)', '9 ms tab close and strong per-task responsiveness on Helium (3.64 s login, 3.89 s headline), but cannot open a blank tab and signed Chrome blocks unpacked extensions.', driver('mcp-chrome')),
					item('Crest MCP', ['crest'], '3 ms warm opens and Mach peer-verified isolation, but no file-upload tool.', '3 ms warm open, JS off', '29-tool stdio MCP with runs_scripts=false and form-value stripping; fails closed behind per-Space consent and lacks a file-upload tool (0/3 iframe upload).', driver('crest-mcp')),
					item('OpenCode Browse', ['opencode'], 'MV3 extension and loopback CLI relay bound to its custom protocol.', '92 ms warm open', '92 ms warm tab open on Chrome via its extension relay; no standard MCP server.', driver('opencode-browse')),
					item('PinchTab', ['pinchtab'], 'Go CDP orchestrator, but 2.13 s warm opens and host-wide Chrome SIGKILL.', '2.13 s warm open', 'HTTP/CLI CDP orchestrator, but slow warm opens (2.13 s) and server stop SIGKILLs matching Chrome processes host-wide.', driver('pinchtab')),
					item('safaridriver (W3C)', ['safari'], 'Built-in Safari WebDriver, but wipes cookies on close and fails file I/O.', '9 ms warm open, 0/5 S1', '9 ms warm tab open once Remote Automation is enabled, but wipes session cookies on close (0/5 restarts) and fails upload/download.', driver('safaridriver')),
					item('Scrapling', ['scrapling'], 'Patchright-backed stealth session, but pages live only inside callbacks.', 'Callback-only access', 'Stealth Python scraping toolkit; callback-only page lifetime prevents persistent multi-turn warm tabs.', driver('scrapling')),
					item('Stagehand browse CLI', ['stagehand'], 'Offline local CLI over CDP, but 530 ms warm opens and host-wide --force kill.', '530 ms warm open', 'Standalone local CLI over Chrome CDP; --force can kill matching Chrome processes machine-wide.', driver('stagehand-browse')),
					item('WebDriver BiDi (Gecko)', ['firefox'], 'Native Firefox-engine control with 3/3 PDF text, but four demo-login misses.', '21/25 core & 33/39 feat', 'Native W3C BiDi with no geckodriver and 33/39 features (3/3 PDF text), but missed four demo-login redirects on Zen.', driver('webdriver-bidi')),
					item('Yab MCP', ['yab'], '79-tool stdio MCP with user-confirmed vault tools and slow warm tab opens.', '762 ms warm open (79 tools)', 'Ships user-confirmed sign_in(tab) and autofill(tab) tools with zero CDP tab leak; 762 ms warm CEF tab open and Yab/macOS only.', driver('yab-mcp'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Browser Control CDP', [], 'Slow warm opens and needed tab-close confirmation fixes.', '877 ms warm open', 'CDP daemon mode on Chrome; earlier runs failed tab-close checks before confirmation polling was added.', driver('browser-control-extension')),
					item('Browser Control extension', [], 'Much slower per-task responsiveness than Chrome MCP Server on Helium.', '8.06 s login / 11.53 s news', 'Native extension mode on Helium took 8.06 s on login, 11.53 s on Daily Mail headline, and 6.69 s on TodoMVC versus 3.64 s, 3.89 s, and 1.12 s on Chrome MCP Server.', driver('browser-control-extension')),
					item('browser-use', ['browser-use'], 'Low first-try pass rate in same-Mac agent runs; relies heavily on retries.', '29/60 strict (51/60 retry)', '29/60 strict and 51/60 with retries across all 12 same-Mac runs, and executes LLM-written Python in a live REPL.', driver('browser-use')),
					item('Chrome DevTools MCP', ['chrome-devtools'], 'Missing a scroll tool and trailed Playwright MCP on capability.', 'No scroll tool', '287 to 296 ms remote attach, lacks a mouse-wheel or scroll tool (0/6 infinite scroll), enables telemetry by default, and trailed Playwright MCP on Stage 4 capability.', driver('chrome-devtools-mcp')),
					item('Playwright CLI', ['playwright'], 'Spawns a new process per call with slow warm opens and heavy per-task waits.', '997 ms open / 20.25 s news', 'Per-call process spawns and 500 ms settle waits pushed Daily Mail headline to 20.25 s and TodoMVC to 8.72 s on Chrome.', driver('playwright-cli'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Chrome DevTools AXI', ['chrome-devtools'], '3.56 s warm opens and required four harness revisions.', '3.56 s warm open', 'CLI wrapper over Chrome DevTools MCP with 3.56 s warm opens and 1.00 s teardown; earlier runs dropped TodoMVC checks.', undefined),
					item('Skyvern', ['skyvern'], 'Missed 15 of 25 tasks at low effort on Chrome.', '10/25 Sol & Sonnet', 'Vision + LLM workflow loop scoring 10/25 on Chrome under both GPT 6.2 Sol and Claude Sonnet 5.5 at low effort.'),
					item('Stagehand v3 SDK', ['stagehand'], 'Missed Daily Mail headline on every run with GPT 6.2 Sol.', '20/25 Sol (0/5 headline)', 'Passed Wikipedia, demo login, dropdown, and TodoMVC 5/5 each on local headless Chrome with selfHeal=false, but missed Daily Mail headline on all five runs.', driver('stagehand-sdk'))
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
					item('Aside', ['aside'], 'Passed all restart modes and bundles Aside Vault with a blind skill API.', '202 ms warm sign-in', 'Aside 2.0.2649.138 passed all three restart modes across full-HOME (201.7 ms), in-place (191.8 ms), and profile-only (207.5 ms) restarts, and bundles Aside Vault 2.26.1205.915 with a documented passwordManager skill API for signed-in non-incognito sessions (probed absent in incognito repl, signed-in autofill unexercised*).', browser('aside')),
					item('Cra', ['cra'], '104 ms warm sign-in and clean windowless isolation.', '104 ms warm sign-in', 'Cra 0.1.67 kept cookies and IndexedDB across 5/5 CRA_DATA_DIR restarts (104.2 ms warm auth), verified 5/5 virtual CTAP2 passkeys, alerted in 147.7 ms, and supports clean=true windowless cookie isolation.', browser('cra')),
					item('Crest', ['crest'], '97 ms warm sign-in, per-Space profiles, and MCP form-value stripping with JS off.', '97 ms warm sign-in', 'Crest 0.12.0 kept cookies and IndexedDB across 5/5 restarts (97.2 ms warm auth), and verified 5/5 virtual CTAP2 passkeys, while Crest MCP strips form field values with runs_scripts=false behind per-Space consent (*).', browser('crest')),
					item('Kernel*', ['kernel'], 'Cloud microVMs with persistent profiles and official 1Password Managed Auth.', '58/76 rubric', '440.3 ms POST /browsers header response plus 1,269.5 ms connectOverCDP, 5/5 persistent cloud profiles, 5/5 live 1Password Managed Auth logins (plus Cloudflare login in 44.68 s), and headful LiveURL (575.9 ms POST header*).', driver('kernel-cloud')),
					item('Orca Browser', ['orca'], 'Watch sessions on desktop or phone, but tied to the Orca app.', '57/76', 'Desktop plus iOS and Android session view, bound to the Orca app.'),
					item('Playwriter', ['playwriter'], 'Real Chrome with handoff cards, but it takes the whole browser.', '57/76', 'Real Chrome over a tunnel with handoff cards, but whole-browser scope.'),
					item('Yab', ['yab'], 'No CDP tab leak, plus user-confirmed blind sign_in and autofill MCP tools.', '0 CDP tab leak', 'Yab 0.58.0 kept cookies across 5/5 restarts without exposing personal tabs over a CDP /json/list port and ships native user-confirmed sign_in(tab) and autofill(tab) blind vault tools.', browser('yab'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Browser Use*', ['browser-use'], 'Stealth cloud browsers with CAPTCHA solving and 1Password connector.', '55/76', 'Stealth cloud CDP with a 1Password connector, residential proxies, and CAPTCHA solving.'),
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
		id: 'models',
		name: 'Models',
		heading: 'Best Models to Drive your Browser',
		ratesLabel: 'USD per million tokens (input / output)',
		leadingFootnotes: [
			'API list prices as of 14 December 2026. * DeepSeek charges $0.30 / $1.20 at peak times. Haiku rates apply up to 100,000 input tokens.'
		],
		footnotes: [
			'High effort, in-order scores. S tier requires results across five CLI browsers and multiple local drivers. The MCP runs covered three browsers. Times are median sums of the five CLI tasks.',
			'GPT 6.1 Sol remains unranked with only preliminary results. GPT 6.3 Astra was tested separately at low effort.'
		],
		tiers: [
			{
				rank: 'S',
				items: [
					model('Claude Sonnet 5.5', 'claude', anthropic, '$2 / $10', 'CLI 105/105', '62 s median. Best local result with retries at 57/60.', 'Sonnet matched the best CLI score and had the fastest median among the perfect setups. Across four local drivers it passed 47/60 on the first attempt and 57/60 with retries.'),
					model('Gemini 4 Hydrogen', 'antigravity', google, '$1.50 / $7.50', 'CLI 105/105', '64 s median. Passed all 15 Playwright tasks.', 'Hydrogen has 25% lower input and output rates than Sonnet. It passed 53/60 with retries across four local drivers and closed all 12 runs cleanly.')
				]
			},
			{
				rank: 'A',
				items: [
					model('DeepSeek V4.1 Flash', 'opencode', 'https://api-docs.deepseek.com/quick_start/pricing/', '$0.15 / $0.60*', 'MCP 75/75', 'Best budget result. Every first attempt passed.', 'The only model in the four-way MCP comparison with 75 confirmed first-attempt passes. Peak rates are twice the off-peak rates.'),
					model('Claude Haiku 5.5', 'claude', anthropic, '$0.10 / $0.50', 'MCP 75/75', 'All passed in order. 22 first attempts were unclear.', 'Haiku matched Luna on price and completed two more tasks. Of 75 first attempts, 52 passed, one failed and 22 were unclear.'),
					model('GPT 6 Luna', 'codex', openai, '$0.10 / $0.50', 'MCP 73/75', 'Budget Codex pick. Both misses came in one Ego Lite run.', 'Luna costs one twentieth as much per token as GPT 6.2 Sol. It missed the Wikipedia read and login in the same run and retried neither.'),
					model('Claude Opus 5.5', 'claude', anthropic, '$4 / $20', 'CLI 105/105', '69 s median. Matched Sonnet at twice the price per token.', 'Opus completed all five tasks in order across five browsers in Claude Code. Sonnet achieved the same score seven seconds faster at the median.')
				]
			},
			{
				rank: 'B',
				items: [
					model('MiniMax M3.1 Flash', 'opencode', 'https://platform.minimax.io/docs/pricing/overview', '$0.15 / $0.60', 'MCP 75/75', 'Low rates, but one run stalled for 36 minutes.', 'MiniMax passed 74 tasks on the first attempt with one unclear. A Helium run stalled while closing an extension window before recovering.'),
					model('GPT 6.1 Terra', 'codex', openai, '$1 / $5', 'CLI 68/75', 'Recovered six of seven misses at half the rates of Sol.', 'Terra reached 74/75 with retries. It passed all 15 tasks on Brave but never recovered the missed login on Cra.'),
					model('Gemini 4 Neon', 'antigravity', google, '$3 / $15', 'CLI 105/105', '108 s median. Same score as Hydrogen at twice the rates.', 'Neon also passed all 45 screening tasks across nine browsers. Hydrogen was 44 seconds faster at the median in the CLI comparison.')
				]
			},
			{
				rank: 'C',
				items: [
					model('GPT 6.2 Sol', 'codex', openai, '$2 / $10', 'CLI 97/105', 'Four misses remained after retries at Sonnet rates.', 'Sol recovered all four misses on Brave and Cra but left four Chrome tasks incomplete. Sonnet finished all 105 in order.'),
					model('GPT 6.2 Astra', 'codex', 'https://developers.openai.com/api/docs/models/gpt-6.2-astra', '$8 / $40', 'CLI 104/105', '76 s median. One miss at four times Sonnet rates.', 'Astra missed TodoMVC on Chrome. Sonnet and Hydrogen both finished every task in order at lower rates and with shorter median task totals.'),
					model('Claude Mythos 5.2', 'claude', anthropic, '$8 / $40', 'CLI 74/75', '63 s median. Close to Sonnet at four times the rates.', 'Mythos recovered its missed headline on retry. It reached 52/60 with retries on local drivers, five fewer passes than Sonnet.'),
					model('Gemini 4 Carbon', 'antigravity', google, '$4 / $20', 'CLI 105/105', '195 s median. Slowest CLI setup despite a perfect score.', 'Carbon matched Hydrogen on all five browsers but took over three times as long at the median and has higher token rates.')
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
					item('Brave', ['brave'], 'Native Rust Shields, randomised fingerprints, and zero Google hosts.', '87/100', '25/25 ad and tracker blocking (62% AdBlockTest, 42 weather-page responses, EFF strong and randomised), 9/10 fingerprint hygiene, 20/20 AI privacy, and 0 Google hosts (8 brave.com hosts with opt-out P3A).', browser('brave')),
					item('Helium', ['helium'], 'Top privacy score, zero first-launch outbound hosts, and strong blocking.', '93/100', '25/25 ad and tracker blocking (41 weather-page responses, EFF strong and randomised), 20/20 telemetry, 20/20 AI privacy, and 10/10 unlinked services, making 0 outbound connections before setup consent.', browser('helium')),
					item('Zen', ['zen'], 'Only 3 Mozilla CDN hosts on launch, Multi-Account Containers, no cloud AI.', '87/100', '18/25 tracker blocking, 18/20 telemetry (3 Mozilla settings and CDN hosts only), 20/20 AI privacy, 9/10 unlinked services, and 15/15 profile separation via Multi-Account Containers.', browser('zen'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Ardia', ['ardia'], 'Bundled uBlock Origin, randomised EFF fingerprint, usage sharing on by default.', '81/100', '18/25 tracker blocking (fewest weather-page responses at 10 and EFF strong, offset by 4/130 AdBlockTest), 9/10 fingerprint (EFF randomised on 0.2.51-nightly.5), 20/20 AI privacy, and 14/20 telemetry, as onboarding leaves anonymous usage sharing to ardia.dev on (plus a documented daily count).', browser('ardia')),
					item('Cra', ['cra'], 'Native C++ blocker, zero cloud AI, and clean profile isolation.', '78/100', '17/25 tracker blocking via native C++ CraContentBlocker (58.5% AdBlockTest, 72 weather-page responses), 20/20 AI privacy, 15/15 profile separation, and 4 Google component-updater hosts with an opt-out daily random install-ID ping.', browser('cra')),
					item('Crest', ['crest'], 'Zero Crest telemetry hosts and per-Space isolation, weak default ad blocking.', '75/100', '20/20 telemetry (0 Crest pings, 2 Chromium component-updater hosts only), 20/20 AI privacy, and 15/15 per-Space profile separation, held back by 6/25 tracker blocking (5.4% AdBlockTest before custom filter lists).', browser('crest')),
					item('Safari', ['safari'], 'Strong fingerprint hygiene, tracker blocking, and WebRTC IP hiding.', '76/100', '18/25 tracker blocking, 9/10 fingerprint and IP hygiene (WebKit hides public IP over WebRTC), 18/20 AI privacy, and fresh-session cookie isolation, with 12/20 telemetry.', browser('webkit'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Chromium', ['chromium'], 'No cloud AI and light background traffic, but allows trackers by default.', '56/100', '20/20 AI privacy and 14/20 telemetry across 5 Google hosts, offset by 2/25 tracker blocking and standard 5/10 Chromium fingerprint defaults.', browser('chromium')),
					item('Vivaldi', ['vivaldi'], 'No default cloud AI and modest tracker blocking, with vendor pings.', '61/100', '20/20 AI privacy and 10/25 default tracker blocking, paired with 10/20 telemetry across 6 vivaldi.com and Google component-updater hosts and 4/10 unlinked services.', browser('vivaldi')),
					item('Yab', ['yab'], 'Zero daemon hosts and isolated tabs, undone by a GUI first-name ping.', '67/100', '0 headless daemon hosts, 0 personal-tab exposure over its Unix socket (15/15 profile scope), and 23.1% AdBlockTest, dragged down to 7/20 telemetry by a non-opt-out GUI POST /api/invites/stamp carrying a persistent install ID and your Mac first name.', browser('yab'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Aside', ['aside'], 'Strong profile isolation, but allows trackers and phones 10 hosts.', '52/100', '15/15 isolated agent profile separation, offset by 2/25 default tracker blocking, 14/20 AI privacy, and 12/20 telemetry across 10 first-launch aside.com, asidehq.com, and Google hosts.', browser('aside')),
					item('Chrome', ['chrome'], 'Allows trackers and sends 12 Google hosts including Optimization Guide.', '42/100', '2/25 tracker blocking (200-cap weather-page responses), 0/10 unlinked services, and 10/20 telemetry across 12 first-launch Google hosts including google.com, googleapis.com, gvt1.com, and Optimization Guide.', browser('chrome')),
					item('Comet', [], 'Built-in tracker blocking undone by Datadog, Sentry, and AI tab sharing.', '37/100', '18/25 tracker blocking (61% AdBlockTest), cancelled out by 4/20 AI privacy from cross-tab assistant context sharing and 2/20 telemetry across 10 hosts including Datadog, Sentry, Eppo, Perplexity, and Google.', browser('comet')),
					item('Edge', ['edge'], 'Light tracker blocking paired with 11 Microsoft, Bing, and Google hosts.', '38/100', '8/25 tracker blocking, 10/20 AI privacy, 0/10 unlinked services, and 6/20 telemetry across 11 first-launch hosts including events.data.microsoft.com, bing.com, skype.com, and Google.', browser('edge'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Ace', ['ace'], 'Allows trackers and makes 9 first-launch requests to browser.ace.ai.', '30/100', '2/25 tracker blocking, 6/20 AI privacy, and 6/20 telemetry after sending 9 first-launch requests to browser.ace.ai plus mtalk.google.com and Google.', browser('ace')),
					item('Dia', ['dia'], 'Proactive AI tab-context exposure and zero default tracker blocking.', '33/100', '2/25 tracker blocking (379 uncapped weather-page responses), 5/20 AI privacy from proactive AI tab-context sharing, and 10/20 telemetry across 6 diabrowser.engineering, GitHub, and Google hosts.', browser('dia')),
					item('Ego Lite', ['ego-lite'], 'Blocks no trackers, exposes AI context, and sends Sentry pings on launch.', '30/100', '2/25 tracker blocking, 5/20 AI privacy, and 8/20 telemetry across 7 hosts including ingest.us.sentry.io, variations.ego.app, and Google.', browser('ego-lite')),
					item('Opera', ['opera'], 'Trackers allowed by default, 11 proxy hosts, and 7 direct bypass hosts.', '26/100', '2/25 tracker blocking with ad and tracker blockers off by default, 0/20 telemetry, and 0/10 unlinked services after contacting 11 proxy hosts plus 7 direct bypass endpoints on first launch.', browser('opera'))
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
					item('Brave', ['brave'], 'Native Rust Shields, proxied Safe Browsing, signed updates, and open-source builds.', '97/100', '1.100.59 on Chromium 158.0.8127.92, with native Rust Shields, proxied Safe Browsing feeds, signed auto-updates, and open-source signed builds.', browser('brave')),
					item('Edge', ['edge'], 'Current Chromium patches, SmartScreen threat feeds, and strict MV3.', '95/100', '158.0.4370.45 with current Chromium security patches, Defender SmartScreen real-time phishing and download checks, and strict MV3 (closed source).', browser('edge'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Chrome', ['chrome'], 'Reference Safe Browsing, Safety Hub, Omaha CRLSets, and MV3 sandboxing.', '90/100', 'Installed 158.0.8127.37 (trailed .89 at initial snapshot before auto-updating), with Google Safe Browsing, Safety Hub, Omaha CRLSets, and MV3 sandboxing.', browser('chrome')),
					item('Cra', ['cra'], 'Chromium 159, Safe Browsing, native ad-blocker, JS off by default.', '94/100', 'Signed, notarised MIT open-source 0.1.67 on Chromium 159.0.8154.74 with Safe Browsing lists, native C++ CraContentBlocker, 8-hour EdDSA Sparkle updates, and allowsScripts=false.', browser('cra')),
					item('Safari', ['safari'], 'Fraudulent Website Warning, XProtect download screening, and no in-browser agent.', '92/100', 'Bundled WebKit 27.2 with Apple Fraudulent Website Warning feeds, XProtect download screening, and App Store-notarised Web Extensions (closed source).', browser('webkit')),
					item('Zen', ['zen'], 'Open-source Gecko 161 with Mozilla Safe Browsing, Fission, and containers.', '91/100', 'Signed, notarised 1.25b on Gecko 161.0 with Mozilla Safe Browsing feeds, Fission site isolation, and Multi-Account Containers.', browser('zen'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Ardia', ['ardia'], 'Bundled uBlock Origin and open source, fast updates, but no Safe Browsing.', '74/100', 'Signed, notarised 0.2.51-nightly.3 on Chromium 158.0.8127.107 (0 missing CVEs) with Safe Browsing compiled out, offset by bundled uBlock Origin badware and URLhaus lists on by default (verified blocking on 0.2.51-nightly.5) and EdDSA-signed Sparkle updates from an unsigned feed.', browser('ardia')),
					item('Aside', ['aside'], 'Chromium 159 with Safe Browsing and fail-closed Computer Use.', '79/100', 'Signed 2.0.2649.138 on Chromium 159.0.8154.59 (0 missing CVEs) with Safe Browsing defaults and fail-closed Computer Use (closed source).', browser('aside')),
					item('Crest', ['crest'], 'Open-source Chromium 158 and fail-closed MCP, but Safe Browsing ships off.', '80/100', 'Signed, notarised open-source 0.12.0 on Chromium 158.0.8127.108 + WebKit (0 missing CVEs) with Mach peer-verified per-Space MCP (runs_scripts=false, form-value stripping), held back because safebrowsing.enabled ships disabled by default.', browser('crest')),
					item('Dia', ['dia'], 'Current Chromium with Safe Browsing, offset by AI tab context.', '81/100', 'Signed, notarised 1.60.1 on Chromium 158.0.8127.108 (0 missing CVEs) with Safe Browsing and built-in 1Password trust, offset by proactive AI tab-context exposure (closed source).', browser('dia')),
					item('Helium', ['helium'], 'Fast Chromium patches and a de-privileged uBlock, but no Safe Browsing.', '74/100', '0.23.1.1 on ungoogled-chromium 159.0.8154.58 (0 missing CVEs), about one day behind each Chrome security release: Safe Browsing compiled out (URLhaus and uBlock badware lists on, phishing list off), Manifest V2 kept for sideloaded extensions, built-in uBlock fork with component privileges removed, and updates gated behind helium://setup cloud consent.', browser('helium'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Comet', [], 'Behind on Chromium 157 with cross-tab assistant context sharing.', '57/100', '157.0.8103.366, one major milestone behind Chrome 158 (434 missing M158 fixes, 0 wild 0-days), with Safe Browsing offset by cross-tab assistant context sharing.', browser('comet')),
					item('Opera', ['opera'], 'Chromium 158 with a custom site check and Safe Browsing off.', '68/100', '141.0.6089.33 on Chromium 158.0.8127.37 (230 missing late-M158 fixes) with chrome://safe-browsing returning ERR_FAILED (compiled out or custom Opera site-check feed) in a closed-source build.', browser('opera')),
					item('Vivaldi', ['vivaldi'], 'Safe Browsing and no built-in AI, but on an old Chromium 156 ESR base.', '71/100', '8.3.4191.47 on an older Chromium 156 extended-support base (737 Desktop fixes and 1 KEV unless backported*) paired with Safe Browsing.', browser('vivaldi')),
					item('Yab', ['yab'], 'Frozen Stable CEF 156 build, 229+ fixes behind on 0.58.0, and no Safe Browsing.', '51/100', 'Public Stable yab.dmg and appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48: 737+ missing fixes, 40+ Critical, wild KEV CVE-2026-125350), while tested 0.58.0 on CEF 158.0.8127.89 (UA .36) misses 229-230 fixes (21-22 Critical) with no CEF patch schedule (#341), SHA-1 CEF tarball checks, and no Safe Browsing.', browser('yab'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Ace', ['ace'], 'Eight milestones behind on Chromium 150 with three unpatched wild 0-days.', '47/100', '150.0.7928.0 missing 2,274 Chrome security fixes including 103 Critical fixes and 3 active CISA KEV wild 0-days (closed source).', browser('ace')),
					item('Chromium', ['chromium'], 'Unsigned development snapshot with no Safe Browsing keys or auto-updates.', '45/100', '160.0.8194.0 unsigned development snapshot rejected by Gatekeeper and 1Password Touch ID, with no Google Safe Browsing API keys and no auto-update channel.', browser('chromium')),
					item('Ego Lite', ['ego-lite'], 'Unverified Safe Browsing (debug WebUI disabled) and silently symlinks agent skills.', '46/100', '0.6.4.22 on Chromium 158.0.8127.89 (229 missing late-M158 fixes) with chrome://safe-browsing disabled and silently creating agent skill symlinks in local user folders on launch.', browser('ego-lite'))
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
					item('Brave + BrowserSkill', ['brave'], 'Passed every Cloudflare check with strong tracker blocking.', '5/5 Cloudflare checks', 'Normal BrowserScan, 62% AdBlockTest, EFF strong and randomised, 87/100 privacy and 97/100 security.', browser('brave')),
					item('Cra + BrowserSkill', ['cra'], 'Passed every Cloudflare check with built-in C++ ad and tracker blocking.', '5/5 Cloudflare checks', 'Normal BrowserScan, 0 Sannysoft fails, 0.9 reCAPTCHA v3, and 58.5% AdBlockTest via CraContentBlocker (78/100 privacy, 94/100 security, fresh incognito unmeasured).', browser('cra')),
					item('Helium + BrowserSkill', ['helium'], 'Passed every Cloudflare check and every bot scan.', '5/5 Cloudflare checks', 'Normal BrowserScan, 0 Sannysoft fails, EFF strong and randomised, 93/100 privacy (74/100 security).', browser('helium'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Comet + BrowserSkill', [], 'Passed every Cloudflare check and blocked most trackers.', '5/5 Cloudflare checks', 'Normal BrowserScan, 61% AdBlockTest and EFF strong.', browser('comet')),
					item('Patchright / Zendriver / Scrapling', ['patchright', 'zendriver', 'scrapling'], 'Stealth-patched libraries that hide the usual automation leaks.', 'Stealth CDP libraries', 'Stealth-patched CDP and Nodriver libraries that avoid standard WebDriver leaks.')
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
					item('Yab (embedded CEF)', ['yab'], '23% AdBlockTest, yet BrowserScan flagged CEF as Robot and GUI sends a first-name stamp.', '67/100 priv, Robot scan', '0 headless daemon hosts (though GUI launches send non-opt-out POST /api/invites/stamp with your Mac account first name), 0 Sannysoft fails, 0.9 reCAPTCHA v3, and 23.1% AdBlockTest, offset by BrowserScan Robot on embedded CEF (51/100 security).', browser('yab'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Opera', ['opera'], 'Left Remote bot checks unfinished and lets trackers through.', '11/189 Remote incomplete', '11/21 of its own Remote bot checks left incomplete (11/287 active checks overall, 11/189 in the original 9-browser Remote set), trackers allowed, 68/100 security, and 26/100 privacy.', browser('opera')),
					item('Selenium / Classic WebDriver', ['selenium'], 'Announces itself as automation to every site.', 'navigator.webdriver', 'A hard automation fingerprint.')
				]
			}
		]
	},
	{
		id: 'memory',
		name: 'Memory',
		heading: 'Best Browsers for Memory Usage',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Safari', ['safari'], 'Lowest idle RAM of any browser tested, but no CDP or extension support.', '279 MB idle', '279 MB median idle RSS across 6 processes, 86.9 MB 60 s macOS memory footprint and 90.0 MB settled at 10 s, summed across safaridriver and Safari/WebKit processes.', browser('safari')),
					item('Cra', ['cra'], 'Lowest idle RAM and smallest settled footprint of the Chromium browsers.', '627 MB idle', '627 MB median idle RSS across 5 processes and a 105.9 MB settled macOS memory footprint.', browser('cra'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Crest', ['crest'], 'Close behind Cra, with the fewest processes of any browser tested.', '648 MB idle', '648 MB median idle RSS across 4 processes and a 181.9 MB 60 s footprint once initial helper processes exited (414.1 MB settled at 10 s).', browser('crest')),
					item('Ardia', ['ardia'], 'Light at idle, with a heavier settled footprint on the newer nightly.', '809 MB idle', '809 MB median idle RSS across 7 processes on 0.2.49; 0.2.51-nightly.3 settled at a 479.0 MB footprint.', browser('ardia')),
					item('Brave', ['brave'], 'Under 900 MB idle with a small settled footprint.', '877 MB idle', '877 MB median idle RSS across 7 processes and a 192.2 MB settled footprint.', browser('brave')),
					item('Edge', ['edge'], 'Just under 1 GB idle.', '902 MB idle', '902 MB median idle RSS across 7 processes and a 301.8 MB settled footprint.', browser('edge'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Yab', ['yab'], 'Headless daemon settles at 98 MB before a tab opens, then about 1 GB with one tab.', '1,005 MB idle', 'Headless daemon settled at a 98.0 MB footprint before opening a tab; 322.0 MB footprint and 1,005 MB idle RSS across 7 processes with one CEF tab.', browser('yab')),
					item('Ego Lite', ['ego-lite'], 'Around 1 GB idle, with the largest settled footprint in this tier.', '1,035 MB idle', '1,035 MB median idle RSS across 10 processes and an 813.4 MB settled footprint on 0.6.4.28. An open Ego Lite window may have warmed the macOS file cache.', browser('ego-lite')),
					item('Aside', ['aside'], 'Around 1 GB idle with a heavy settled footprint.', '1,039 MB idle', '1,039 MB median idle RSS across 9 processes, a 462.3 MB 60 s footprint and an 875.0 MB settled footprint.', browser('aside')),
					item('Helium', ['helium'], 'Around 1 GB idle, with a settled footprint that grew on 0.23.', '1,040 MB idle', '1,040 MB median idle RSS across 8 processes on 0.22.5.1 (347.0 MB settled footprint); 0.23.1.1 settled at 711.0 MB, with repeats at 634 MB and 724 MB.', browser('helium')),
					item('Ace', ['ace'], 'Around 1 GB idle.', '1,049 MB idle', '1,049 MB median idle RSS across 8 processes, a 318.0 MB 60 s footprint and a 325.0 MB settled footprint.', browser('ace')),
					item('Chrome', ['chrome'], 'Around 1 GB idle with a moderate settled footprint.', '1,058 MB idle', '1,058 MB median idle RSS across 10 processes and a 272.0 MB settled footprint.', browser('chrome')),
					item('Chromium', ['chromium'], 'Around 1.1 GB idle.', '1,094 MB idle', '1,094 MB median idle RSS across 10 processes and a 280.5 MB settled footprint.', browser('chromium')),
					item('Dia', ['dia'], 'Highest idle RAM in this tier.', '1,142 MB idle', '1,142 MB median idle RSS across 10 processes, a 387.7 MB 60 s footprint and a 296.1 MB settled footprint.', browser('dia'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Vivaldi', ['vivaldi'], 'About 1.4 GB idle.', '1,433 MB idle', '1,433 MB median idle RSS across 8 processes, a 672.8 MB 60 s footprint and a 726.0 MB settled footprint.', browser('vivaldi'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Opera', ['opera'], 'Over 2.5 GB idle across 16 processes.', '2,557 MB idle', '2,557 MB median idle RSS across 16 processes and a 677.0 MB settled footprint.', browser('opera')),
					item('Comet', [], 'Over 2.5 GB idle across the most processes of any browser tested.', '2,579 MB idle', '2,579 MB median idle RSS across 19 processes and a 562.8 MB settled footprint.', browser('comet')),
					item('Zen', ['zen'], 'Highest idle RAM of any browser tested.', '2,983 MB idle', '2,983 MB median idle RSS across 12 processes, an 877.0 MB 60 s footprint and a 667.0 MB settled footprint.', browser('zen'))
				]
			}
		]
	},
	{
		id: 'scripting',
		name: 'Scripting',
		heading: 'Best Browsers for Scripted Automation',
		tiers: [
			{
				rank: 'S',
				items: [
					item('Cra', ['cra'], 'Fastest scripted core run, with 30/39 features and built-in ad blocking.', '25/25 core & 5.11 s', '25/25 core tasks with the fastest sum of task medians (5.11 s) over BrowserSkill Local, 1.12 s demo login, 5/5 Cloudflare checks, 30/39 feature passes, and 72 weather-page responses. Its custom download handler blocked BrowserSkill\'s download hook, though its native MCP and CLI passed download and PDF export.', browser('cra')),
					item('Ardia', ['ardia'], 'Second-fastest core run and the fewest ad-page network responses.', '25/25 core & 5.98 s', '25/25 core tasks in 5.98 s over BrowserSkill Local, 5/5 Cloudflare checks, 29/39 feature passes, and 10 weather-page network responses.', browser('ardia')),
					item('Dia', ['dia'], 'Tied top feature score with a fast core run over Playwright CDP.', '25/25 core & 33/39 feat', '25/25 core tasks in 6.42 s and 33/39 feature passes over Playwright CDP, with a 0.16 s TodoMVC median.', browser('dia'))
				]
			},
			{
				rank: 'A',
				items: [
					item('Ace', ['ace'], 'Tied top feature score, with upload and download unlocked.', '25/25 core & 33/39 feat', '25/25 core tasks in 7.07 s and 33/39 feature passes over BrowserSkill Local, which unlocked file upload and isolated download.', browser('ace')),
					item('Aside', ['aside'], 'Clean core run and 30/39 features, a little slower.', '25/25 core & 30/39 feat', '25/25 core tasks in 7.42 s over BrowserSkill Local, 5/5 Cloudflare checks, and 30/39 feature passes with file upload and isolated download unlocked.', browser('aside')),
					item('Crest', ['crest'], 'Clean core run and 29/39 features over Playwright CDP.', '25/25 core & 29/39 feat', '25/25 core tasks in 6.93 s and 29/39 feature passes over Playwright CDP.', browser('crest'))
				]
			},
			{
				rank: 'B',
				items: [
					item('Helium', ['helium'], 'Fast core run, but six features unsupported over BrowserSkill Remote.', '25/25 core & 27/39 feat', '25/25 core tasks in 6.61 s over BrowserSkill Remote, 5/5 Cloudflare checks, 27/39 feature passes (6 unsupported), 41 weather-page responses, and 6/9 DOM friction checks headless after aborting the cascading-select submit (9/9 headful).', browser('helium')),
					item('Brave', ['brave'], 'Fast core run and strong ad blocking, with 27/39 features.', '25/25 core & 27/39 feat', '25/25 core tasks in 6.70 s over BrowserSkill Remote, 5/5 Cloudflare checks, 27/39 feature passes (6 unsupported), and 42 weather-page responses.', browser('brave')),
					item('Zen', ['zen'], 'Tied top feature score with readable PDF text, but missed four demo logins.', '21/25 core & 33/39 feat', '21/25 core tasks in 6.87 s over WebDriver BiDi, missing four demo logins, with 33/39 feature passes, the fastest TodoMVC median (0.10 s), and readable in-browser PDF text (3/3 in 1.58 s).', browser('zen')),
					item('Safari', ['safari'], 'Fastest Daily Mail headline, with 27/39 features over safaridriver.', '25/25 core & 27/39 feat', '25/25 core tasks in 6.99 s over safaridriver, the fastest Daily Mail headline median (1.49 s), and 27/39 feature passes (3 unsupported).', browser('safari')),
					item('Comet', [], 'Clean core run and 27/39 features over BrowserSkill Remote.', '25/25 core & 27/39 feat', '25/25 core tasks in 6.99 s over BrowserSkill Remote, 5/5 Cloudflare checks, and 27/39 feature passes (6 unsupported).', browser('comet')),
					item('Chrome', ['chrome'], 'Clean core run, but cleared only 4/5 Cloudflare checks.', '25/25 core & 27/39 feat', '25/25 core tasks in 7.07 s over BrowserSkill Remote, 4/5 Cloudflare checks, and 27/39 feature passes (6 unsupported).', browser('chrome')),
					item('Ego Lite', ['ego-lite'], 'Clean core run at 7.15 s, with 27/39 features.', '25/25 core & 27/39 feat', '25/25 core tasks in 7.15 s over BrowserSkill Remote, 5/5 Cloudflare checks, and 27/39 feature passes (6 unsupported).', browser('ego-lite'))
				]
			},
			{
				rank: 'C',
				items: [
					item('Edge', ['edge'], 'Clean core run, but slow at 8.82 s with 4/5 Cloudflare checks.', '25/25 core & 8.82 s', '25/25 core tasks in 8.82 s over BrowserSkill Remote, 4/5 Cloudflare checks, and 27/39 feature passes (6 unsupported).', browser('edge')),
					item('Chromium', ['chromium'], 'Clean core run, but the slowest Daily Mail headline.', '25/25 core & 9.87 s', '25/25 core tasks in 9.87 s over BrowserSkill Remote, 5/5 Cloudflare checks, 27/39 feature passes (6 unsupported), and the slowest Daily Mail headline median (6.01 s).', browser('chromium')),
					item('Opera', ['opera'], 'Missed one Daily Mail check and passed only 20/39 features.', '24/25 core & 20/39 feat', '24/25 core tasks in 7.29 s over BrowserSkill Remote, missing one Daily Mail headline check, with 5/5 Cloudflare checks and 20/39 feature passes.', browser('opera'))
				]
			},
			{
				rank: 'D',
				items: [
					item('Vivaldi', ['vivaldi'], 'Missed seven core runs and trailed on features.', '18/25 core & 24/39 feat', '18/25 core tasks in 9.91 s over BrowserSkill Local, missing three demo logins and four TodoMVC runs, with 24/39 feature passes and 6/9 DOM friction checks on Raw CDP after missing iframe upload.', browser('vivaldi')),
					item('Yab', ['yab'], 'Slowest core run and fewest features, despite readable PDF text.', '25/25 core & 18/39 feat', '25/25 core tasks in the slowest 11.88 s over Yab Exec CLI, with the slowest demo login (4.21 s) and TodoMVC (1.80 s) medians, 18/39 feature passes, and readable in-browser PDF text (3/3 in 0.56 s).', browser('yab'))
				]
			}
		]
	}
];
