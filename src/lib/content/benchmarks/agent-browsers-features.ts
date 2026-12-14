export type PricingTierId = 'free-oss' | 'free-app' | 'free-credit' | 'paid-cloud';
export type ExecutionLocationId = 'local' | 'remote-bridge' | 'self-hosted' | 'cloud-vm';
export type FeatureCategoryId =
	| 'cloud'
	| 'remote'
	| 'self-hosted'
	| 'local-browser'
	| 'local-driver'
	| 'testing-stealth'
	| 'agent-desktop';

export type SolutionInterface =
	| 'MCP'
	| 'CLI'
	| 'CDP'
	| 'BiDi'
	| 'WebDriver'
	| 'SDK'
	| 'REST API'
	| 'Extension'
	| 'Desktop app';

export type CaptchaHandling =
	| 'Human handoff pause*'
	| 'Built-in paid solver*'
	| 'Stealth patch only*'
	| 'Real browser profile*'
	| 'None*';

export type SecretInjection =
	| '1Password 5/5 + CF pass'
	| 'bsk-autofill 5/5 (15/15 decoys)'
	| '1Password LLM-blind*'
	| '1Password partner*'
	| '1Password built-in*'
	| 'Aside Vault (exec)*'
	| 'Yab sign_in (confirm)*'
	| 'Keychain + JS off'
	| 'Keychain vault (--secret)*'
	| 'Crest Vault + JS off*'
	| 'Hardware vault*'
	| 'Origin-locked CLI'
	| 'LLM-blind %var%*'
	| 'Cookies / profile'
	| 'None*'
	| 'None';

export type TestedStatus = 'Measured' | 'Doc audit*';

export interface FilterDimension<T extends string> {
	readonly id: T;
	readonly name: string;
	readonly shortName: string;
}

export interface FeatureCategory {
	readonly id: FeatureCategoryId;
	readonly name: string;
}

export interface Solution {
	readonly id: string;
	readonly name: string;
	readonly pricingTier: PricingTierId;
	readonly pricingCost: string;
	readonly location: ExecutionLocationId;
	readonly category: FeatureCategoryId;
	readonly interfaces: readonly SolutionInterface[];
	readonly fastLatency: string;
	readonly tokenDiet: string;
	readonly botVerification: string;
	readonly captchaHandling: CaptchaHandling;
	readonly secretInjection: SecretInjection;
	readonly remoteAccess: string;
	readonly takeoverMobile: string;
	readonly fileIsolation: string;
	readonly testedStatus: TestedStatus;
	readonly summary: string;
	readonly tradeoff: string;
	readonly color?: string;
}

export const pricingTiers: readonly FilterDimension<PricingTierId>[] = [
	{ id: 'free-oss', name: 'Free & Open Source', shortName: 'Free OSS' },
	{ id: 'free-app', name: 'Free App (Proprietary)', shortName: 'Free app' },
	{ id: 'free-credit', name: 'Free Credit Tier', shortName: 'Free credit' },
	{ id: 'paid-cloud', name: 'Paid Cloud / Enterprise', shortName: 'Paid cloud' }
];

export const executionLocations: readonly FilterDimension<ExecutionLocationId>[] = [
	{ id: 'local', name: 'Local (Same Host)', shortName: 'Local' },
	{ id: 'remote-bridge', name: 'Remote Bridge (Agent -> Your Desktop)', shortName: 'Remote bridge' },
	{ id: 'self-hosted', name: 'Self-Hosted Container', shortName: 'Self-hosted' },
	{ id: 'cloud-vm', name: 'Managed Cloud / API', shortName: 'Cloud / API' }
];

export const featureCategories: readonly FeatureCategory[] = [
	{ id: 'cloud', name: 'Cloud & VM Sandboxes' },
	{ id: 'remote', name: 'Remote Co-Pilots' },
	{ id: 'self-hosted', name: 'Self-Hosted Containers' },
	{ id: 'local-browser', name: 'Local Browsers' },
	{ id: 'local-driver', name: 'Local CLI & MCP Drivers' },
	{ id: 'testing-stealth', name: 'Testing & Stealth Libraries' },
	{ id: 'agent-desktop', name: 'Agent & Desktop Loops' }
];

const ossLocalBrowser = {
	pricingTier: 'free-oss',
	location: 'local',
	category: 'local-browser',
	tokenDiet: 'Driver-dependent',
	captchaHandling: 'Real browser profile*',
	remoteAccess: 'Loopback (or BSK)',
	takeoverMobile: 'Native desktop',
	fileIsolation: 'Local I/O + 0700 profile',
	testedStatus: 'Measured'
} as const;

const propLocalBrowser = {
	...ossLocalBrowser,
	pricingTier: 'free-app'
} as const;

const ossLaunchedDriver = {
	pricingTier: 'free-oss',
	location: 'local',
	category: 'local-driver',
	captchaHandling: 'None*',
	secretInjection: 'None',
	remoteAccess: 'Loopback only',
	takeoverMobile: 'None',
	fileIsolation: 'Local I/O + 0700 profile',
	testedStatus: 'Measured'
} as const;

const ossExtensionDriver = {
	pricingTier: 'free-oss',
	location: 'local',
	category: 'local-driver',
	botVerification: 'Inherits real browser',
	captchaHandling: 'Real browser profile*',
	secretInjection: 'Cookies / profile',
	remoteAccess: 'Loopback only',
	takeoverMobile: 'Native desktop',
	fileIsolation: 'Local I/O + real profile',
	testedStatus: 'Measured'
} as const;

const ossLibrary = {
	pricingTier: 'free-oss',
	location: 'local',
	category: 'testing-stealth',
	secretInjection: 'None',
	remoteAccess: 'Loopback only',
	takeoverMobile: 'None',
	fileIsolation: 'Local I/O + 0700 profile',
	testedStatus: 'Measured'
} as const;

export const solutions: readonly Solution[] = [
	{
		id: 'kernel',
		name: 'Kernel',
		pricingTier: 'free-credit',
		pricingCost: '$5/mo credit*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CDP', 'REST API'],
		fastLatency: '440 ms POST* + 1.27 s CDP, 205 ms RTT',
		tokenDiet: 'CDP / REST payload',
		botVerification: 'Normal scan, 0/1 T5*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: '1Password 5/5 + CF pass',
		remoteAccess: 'Cloud WSS / HTTPS',
		takeoverMobile: 'LiveURL field (576 ms POST)*',
		fileIsolation: 'C08 up pass, 5/5 S1 profile',
		testedStatus: 'Measured',
		summary: 'Hosted microVM Chromium (plus documented MCP/CLI/SDK*) passing 25/25 interactive tasks (440.3 ms POST /browsers create-header response* plus 1,269.5 ms connectOverCDP, 205.2 ms CDP evaluate RTT), 5/5 persistent cloud profile reboots, and 5/5 live 1Password Managed Auth logins (plus Cloudflare login in 44.68 s).',
		tradeoff: '205.2 ms trans-Pacific WebSocket round trip, held at passive Cloudflare T5 on datacentre egress*, and cancelled raw CDP download.saveAs.',
		color: 'var(--driver-kernel-cloud)'
	},
	{
		id: 'jina-reader',
		name: 'Jina Reader',
		pricingTier: 'free-credit',
		pricingCost: 'Free 20 RPM tier, then paid*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['REST API'],
		fastLatency: '1.15 s Wiki, 3.14 s news, 0.38 s PDF',
		tokenDiet: 'Markdown API response',
		botVerification: 'Managed reader proxy*',
		captchaHandling: 'None*',
		secretInjection: 'None*',
		remoteAccess: 'Cloud HTTPS',
		takeoverMobile: 'None*',
		fileIsolation: 'C12 PDF pass (I/O unprobed)*',
		testedStatus: 'Measured',
		summary: 'Zero-setup URL-prefix reader API passing 15/15 across Wikipedia (1.15 s), Daily Mail headline (3.14 s), and PDF (0.38 s) on the documented 20 RPM unauthenticated tier*.',
		tradeoff: 'Scored on three read and PDF tasks only (interactive login, dropdown, and TodoMVC excluded), with unauthenticated requests paced for the documented 20 RPM free-tier limit*.',
		color: 'var(--driver-jina-reader)'
	},
	{
		id: 'firecrawl',
		name: 'Firecrawl',
		pricingTier: 'free-credit',
		pricingCost: 'Free credits, then paid*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['REST API'],
		fastLatency: '1.08 s Wiki, 8.20 s news, 0.92 s PDF',
		tokenDiet: 'Markdown API response',
		botVerification: 'Managed scrape proxy*',
		captchaHandling: 'None*',
		secretInjection: 'None*',
		remoteAccess: 'Cloud HTTPS',
		takeoverMobile: 'None*',
		fileIsolation: 'C12 PDF pass (I/O unprobed)*',
		testedStatus: 'Measured',
		summary: 'Cloud HTML and PDF-to-Markdown scrape API (plus documented MCP/CLI/SDK*) passing 15/15 uncached across Wikipedia (1.08 s), Daily Mail headline (8.20 s), and PDF (0.92 s) when paced to its free-tier rate limit.',
		tradeoff: 'Scored on three read and PDF tasks only (interactive login, dropdown, and TodoMVC excluded), and unpaced bursts failed with empty output after hitting the documented 10 scrapes/min free-tier limit*.',
		color: 'var(--driver-firecrawl)'
	},
	{
		id: 'browserbase',
		name: 'Browserbase',
		pricingTier: 'free-credit',
		pricingCost: '1 hr/mo free, then $20/mo*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CDP', 'MCP', 'SDK'],
		fastLatency: 'Unmeasured (cloud VM)*',
		tokenDiet: 'CDP / MCP*',
		botVerification: 'Doc: Stealth + proxies*',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: '1Password LLM-blind*',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Upload/dl + cloud VM*',
		testedStatus: 'Doc audit*',
		summary: 'Cloud CDP browsers with official 1Password agentic autofill, per-tab live takeover URLs, uploads, and saved session contexts.',
		tradeoff: 'The free tier caps at one hour a month with 15-minute session limits.*'
	},
	{
		id: 'browser-use-cloud',
		name: 'Browser Use Cloud',
		pricingTier: 'free-credit',
		pricingCost: '$1 credit, $0.06/hr + proxy*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CDP', 'MCP', 'SDK'],
		fastLatency: 'Unmeasured (cloud VM)*',
		tokenDiet: 'Agent / MCP*',
		botVerification: 'Doc: Residential proxy*',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: '1Password LLM-blind*',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Upload/dl + cloud VM*',
		testedStatus: 'Doc audit*',
		summary: 'Pay-as-you-go stealth Chromium with residential proxies, optional CAPTCHA solver toggle, a 1Password connector, and MCP.',
		tradeoff: 'Residential proxies bill per gigabyte on top of hourly browser compute.*'
	},
	{
		id: 'hyperbrowser',
		name: 'Hyperbrowser',
		pricingTier: 'paid-cloud',
		pricingCost: 'Paid credit packs*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CDP', 'MCP', 'SDK'],
		fastLatency: 'Unmeasured (cloud VM)*',
		tokenDiet: 'CDP / MCP*',
		botVerification: 'Doc: Stealth profile*',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: 'None',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Upload/dl + cloud VM*',
		testedStatus: 'Doc audit*',
		summary: 'Managed stealth cloud browsers with liveUrl takeover, built-in CAPTCHA solving, file APIs, and an MCP server.',
		tradeoff: 'No password-manager vault integration, and every session runs on vendor infrastructure.*'
	},
	{
		id: 'browserless',
		name: 'Browserless',
		pricingTier: 'paid-cloud',
		pricingCost: 'Paid units (SSPL Docker)*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CDP', 'REST API'],
		fastLatency: 'Unmeasured (cloud/REST)*',
		tokenDiet: 'REST / CDP payload*',
		botVerification: 'Doc: Stealth route*',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL + mobile touch*',
		fileIsolation: 'Upload/dl + cloud VM*',
		testedStatus: 'Doc audit*',
		summary: 'Hosted CDP and REST browser platform whose LiveURL hands a live session to an operator with mobile touch support.',
		tradeoff: 'Self-hosting the full commercial feature set requires an Enterprise licence.*'
	},
	{
		id: 'e2b-desktop',
		name: 'E2B Desktop',
		pricingTier: 'free-credit',
		pricingCost: '$100 starter credit, metered*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['SDK', 'REST API'],
		fastLatency: 'Unmeasured (Firecracker)*',
		tokenDiet: 'Screenshot + action*',
		botVerification: 'Doc: Datacentre IP*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Upload/dl + microVM*',
		testedStatus: 'Doc audit*',
		summary: 'Firecracker Linux desktop sandboxes streaming a full GUI and browser with file upload/download and live web view.',
		tradeoff: 'Pixel computer-use loops add visual-turn overhead and datacentre egress IP friction.*'
	},
	{
		id: 'boat',
		name: 'Boat (@boatdotdev)',
		pricingTier: 'paid-cloud',
		pricingCost: 'Paid cloud VM*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CLI', 'MCP', 'SDK'],
		fastLatency: 'Unmeasured (cloud VM)*',
		tokenDiet: 'A11y + screenshot*',
		botVerification: 'Doc: Datacentre IP*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Upload/dl + cloud VM*',
		testedStatus: 'Doc audit*',
		summary: 'Remote Ubuntu desktop VMs built for coding agents to inspect, drive, and stream full desktop and browser sessions.',
		tradeoff: 'Not yet tested: a paid cloud VM with full-VM boot and hourly billing.*'
	},
	{
		id: 'browserskill',
		name: 'Tencent BrowserSkill',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'remote-bridge',
		category: 'remote',
		interfaces: ['MCP', 'CLI', 'Extension'],
		fastLatency: '48-142 ms warm start, 24.21 s 1P',
		tokenDiet: 'Compact MCP / verbose CLI JSON',
		botVerification: '5/5 T5, 0.9 v3 (7/9)',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'bsk-autofill 5/5 (15/15 decoys)',
		remoteAccess: 'Tailscale WSS',
		takeoverMobile: 'Agent Window (desktop)',
		fileIsolation: 'Blocked remotely + Agent Win',
		testedStatus: 'Measured',
		summary: 'Rust daemon plus MV3 extension over outbound WebSocket so remote Linux agents drive your desktop browser with request-help pauses and live 1Password bsk-autofill (5/5 Herokuapp in 24.21 s, 15/15 cross-origin and type=text phishing decoys refused, plus Cloudflare blind fill in 23.29 s).',
		tradeoff: 'Blocks remote file upload/download by design and offers no mobile touch takeover URL.',
		color: 'var(--driver-bsk-mcp)'
	},
	{
		id: 'playwriter',
		name: 'Playwriter',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'remote-bridge',
		category: 'remote',
		interfaces: ['MCP', 'CLI', 'Extension'],
		fastLatency: 'Unmeasured*',
		tokenDiet: 'Playwright snapshot*',
		botVerification: 'Doc: Real profile*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Cloudflare tunnel*',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Local I/O + real profile',
		testedStatus: 'Doc audit*',
		summary: 'Extension plus Playwright MCP and CLI that drives your real Chrome over loopback or a Cloudflare tunnel with handoff cards.',
		tradeoff: 'Unsandboxed whole-browser profile scope with usage telemetry enabled by default.*'
	},
	{
		id: 'cdp-share',
		name: 'cdp-share',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'remote-bridge',
		category: 'remote',
		interfaces: ['CDP'],
		fastLatency: '35 ms warm open, 0.61 s teardown',
		tokenDiet: 'Direct CDP relay',
		botVerification: 'Inherits host Chrome',
		captchaHandling: 'None*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback / tunnel relay',
		takeoverMobile: 'None',
		fileIsolation: 'Local I/O + real profile',
		testedStatus: 'Measured',
		summary: 'Lightweight CDP multiplexer letting multiple local or tunnelled agents share one running Chrome with 35 ms warm tab opens.',
		tradeoff: 'Raw unauthenticated CDP relay with no pause controls, audit log, or secret isolation.',
		color: 'var(--driver-cdp-share)'
	},
	{
		id: 'orca',
		name: 'Orca Browser',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'remote-bridge',
		category: 'remote',
		interfaces: ['Desktop app'],
		fastLatency: 'Unmeasured*',
		tokenDiet: 'Internal app loop*',
		botVerification: 'Doc: Real webview*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Companion relay*',
		takeoverMobile: 'Mobile app + desktop*',
		fileIsolation: 'Local I/O + app profile',
		testedStatus: 'Doc audit*',
		summary: 'Browser webview inside the Orca desktop workspace with iOS and Android companion apps for watching and steering live sessions.',
		tradeoff: 'Coupled to the Orca app rather than exposing a general MCP or CLI for external coding agents.*'
	},
	{
		id: 'easi-run',
		name: 'easi.run',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (AGPL-3.0)',
		location: 'self-hosted',
		category: 'self-hosted',
		interfaces: ['MCP'],
		fastLatency: 'Unmeasured (Docker)*',
		tokenDiet: 'MCP snapshot*',
		botVerification: 'Doc: Persistent Chrome*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Container port*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Local container volume*',
		testedStatus: 'Doc audit*',
		summary: 'Runs an isolated persistent Chrome container per agent on a Linux host over MCP with one-click takeover and webhook alerts.',
		tradeoff: 'Early single-maintainer AGPL-3.0 codebase with undocumented mobile touch ergonomics.*'
	},
	{
		id: 'steel',
		name: 'Steel',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (Apache-2.0)',
		location: 'self-hosted',
		category: 'self-hosted',
		interfaces: ['CDP', 'REST API', 'SDK'],
		fastLatency: 'Unmeasured (Docker)*',
		tokenDiet: 'CDP / REST payload*',
		botVerification: 'Doc: Stealth container*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Container port*',
		takeoverMobile: 'View only',
		fileIsolation: 'Upload/dl + Docker*',
		testedStatus: 'Doc audit*',
		summary: 'Self-hostable Docker browser API with CDP attachment, session recording, file handling, and an embeddable debug viewer.',
		tradeoff: 'Self-hosted debugUrl embeds carry no built-in auth, so the viewer must stay on a private tailnet.*'
	},
	{
		id: 'kernel-images',
		name: 'kernel-images',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (Apache-2.0)',
		location: 'self-hosted',
		category: 'self-hosted',
		interfaces: ['CDP'],
		fastLatency: 'Unmeasured (Docker)*',
		tokenDiet: 'Raw CDP*',
		botVerification: 'Doc: Standard Chromium*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Container port*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Local container volume*',
		testedStatus: 'Doc audit*',
		summary: 'Open-source Docker builds of the Kernel Chromium image with CDP and WebRTC live view on your own Linux server.',
		tradeoff: 'Omits Kernel Cloud 1Password Managed Auth, microVM standby pausing, and fleet scaling.*'
	},
	{
		id: 'helium',
		name: 'Helium',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (GPL-3.0)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '262 ms cold, 931 ms S1 warm',
		botVerification: '5/5 T5, randomises FP',
		secretInjection: 'Cookies / profile',
		summary: 'Lightweight privacy-hardened Chromium leading privacy (93/100) and passing 225/225 tasks in order in the main CLI runs, with 74/100 on security and 33/39 features in BrowserSkill Local.',
		tradeoff: 'Compiles out Safe Browsing on its ungoogled-chromium base (URLhaus and uBlock badware lists stay on), keeps Manifest V2 for sideloaded extensions, failed headless C16 cascading-select submit (passed headful), and gates browser and CRLSet updates behind helium://setup cloud consent.',
		color: 'var(--browser-helium)'
	},
	{
		id: 'brave',
		name: 'Brave',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (MPL-2.0)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '287 ms cold, 102 ms S1 warm',
		botVerification: '5/5 T5, randomises FP',
		secretInjection: 'Cookies / profile',
		summary: 'Privacy-first Chromium blocking ads, trackers, and fingerprinting by default, leading security (97/100) alongside 87/100 privacy, built-in 1Password trust, 101.8 ms S1 warm auth, 58/60 with retries using same-Mac agent-browser, and 120/120 with retry in follow-up CLI runs.',
		tradeoff: 'Ships wallet, rewards, and Leo AI surfaces that require admin policies or flags to suppress.',
		color: 'var(--browser-brave)'
	},
	{
		id: 'cra',
		name: 'Cra',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CDP', 'MCP', 'CLI', 'Extension'],
		fastLatency: '369 ms start, 25 ms MCP tab, 104 ms S1',
		tokenDiet: '34-tool MCP / JSON CLI',
		botVerification: '5/5 T5 BSK*, 58% AdBlock, 0.9 v3',
		secretInjection: 'Keychain + JS off',
		takeoverMobile: 'Native Cmd+. pill*',
		fileIsolation: '5/5 S1, clean=true + native PDF/dl',
		summary: 'MIT open-source Swift + Chromium 159.0.8154.74 macOS browser (0.1.67, 94/100 security, 78/100 privacy, 627 MB lowest Chromium Stage 0 idle RSS, 105.9 MB settled footprint, 76.2 top Speedometer 3.1) with hardened allowsScripts=false native Cra MCP (25.4 ms warm tab) and Cra CLI, plus 104.2 ms S1 warm auth.',
		tradeoff: 'macOS only, requires manual Add Browser in 1Password.app, bridges only AuthServerAllowlist from MDM, sends an opt-out daily random install-ID ping by default, and scored 30/39 under BrowserSkill Local (though native Cra MCP/CLI passed windowless download and PDF export).*',
		color: 'var(--browser-cra)'
	},
	{
		id: 'crest',
		name: 'Crest',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (pauldavis/crest)',
		interfaces: ['CDP', 'MCP', 'Extension'],
		fastLatency: '488 ms start, 3 ms MCP tab, 97 ms S1',
		tokenDiet: '29-tool MCP / CDP',
		botVerification: 'Normal scan, 0.9 v3, 0 pings',
		secretInjection: 'Crest Vault + JS off*',
		fileIsolation: '5/5 S1, per-Space profiles',
		summary: 'Open-source macOS Swift + Chromium 158.0.8127.108 + WebKit browser (0.12.0, 0 missing CVEs, 0 Crest telemetry hosts, 648 MB Stage 0 idle RSS, 181.9 MB 60 s footprint, 75.1 Speedometer 3.1), 29/39 browser features, and 97.2 ms S1 warm auth.',
		tradeoff: 'Ships safebrowsing.enabled disabled by default (80/100 security), needs manual Add Browser in 1Password.app, blocks 5.4% on AdBlockTest before custom filter lists (75/100 privacy), and gates its 29-tool Crest MCP behind interactive per-Space consent.*',
		color: 'var(--browser-crest)'
	},
	{
		id: 'yab',
		name: 'Yab',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '139 ms start, 85 ms daemon, 742 ms tab',
		tokenDiet: 'JS-batch CLI / 79-tool MCP',
		botVerification: '0.9 v3, 23% AdBlock, CEF Robot',
		secretInjection: 'Yab sign_in (confirm)*',
		remoteAccess: 'Local Unix socket only',
		fileIsolation: '5/5 S1, 0 CDP tab leak',
		summary: 'Apache-2.0 open-source macOS browser (0.58.0, embedded CEF 158.0.8127.89 [UA .36] + WebKit, 98.0 MB daemon / 322.0 MB 1-tab footprint, 73.6 Speedometer 3.1, 51/100 security, 67/100 privacy) with zero /json/list personal-tab exposure, 3/3 in-browser PDF text, and native blind sign_in(tab) / autofill(tab) tools.',
		tradeoff: 'Public Stable download and appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48, missing 737+ fixes and wild KEV CVE-2026-125350), even 0.58.0 misses 229 to 230 fixes (21 to 22 Critical) with no CEF patch schedule (#341), SHA-1 CEF tarball checks, and no Safe Browsing, scored 18/39 features, partial CEF MV3 skips 1Password, and GUI launches send a non-opt-out POST /api/invites/stamp with your Mac account first name.*',
		color: 'var(--browser-yab)'
	},
	{
		id: 'chromium',
		name: 'Chromium',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (BSD-3-Clause)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '193 ms cold, 50 ms warm tab',
		botVerification: '5/5 T5, 0.9 v3',
		secretInjection: 'Cookies / profile',
		summary: 'Upstream Blink 160 snapshot passing 33/39 browser features in BrowserSkill Local and 5/5 Cloudflare checks (56/100 privacy).',
		tradeoff: 'Unsigned development snapshot rejected by Gatekeeper and 1Password Touch ID, no Safe Browsing keys, no auto-updater (45/100 security), and missed TodoMVC in Stage 3 BrowserSkill Remote.',
		color: 'var(--browser-chromium)'
	},
	{
		id: 'ardia',
		name: 'Ardia',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (GPL-3.0)',
		interfaces: ['CDP', 'Extension', 'CLI', 'MCP'],
		fastLatency: '265 ms cold, 67 ms CLI tab, 134 ms S1',
		tokenDiet: '2-tool MCP / native CLI',
		botVerification: '5/5 T5 BSK*, EFF strong, randomised FP',
		secretInjection: 'Cookies / profile',
		summary: 'Open-source GPUI Chromium 158.0.8127.107 browser (Helium base, 81/100 privacy, 74/100 security, 10 weather-page responses) with native two-tool Ardia MCP and Ardia CLI 0.8.0 (67 ms warm open on 0.2.51-nightly.5), 29/39 features in BrowserSkill Local, and 133.5 ms S1 warm auth.',
		tradeoff: 'Inherits Helium\'s Safe-Browsing-free ungoogled-chromium base (74/100 security), requires ARDIA_DATA_DIR for isolated profiles, ran T5 in a normal session under unpacked BSK Local (fresh incognito unmeasured), hung on virtual CTAP2 passkeys after S2 decoy runs (5/5 password + TOTP in 928.9 ms), and took about 400 ms per loopback fixture navigation.*',
		color: 'var(--browser-ardia)'
	},
	{
		id: 'zen',
		name: 'Zen',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (MPL-2.0)',
		interfaces: ['BiDi'],
		fastLatency: '487 ms start, 54 ms warm tab, 100 ms S2',
		botVerification: 'Gecko BiDi, 91/100 sec',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback BiDi only',
		summary: 'Firefox-based Gecko 161 browser speaking native W3C WebDriver BiDi without geckodriver, tying top 33/39 features (including 3/3 in-browser PDF text), 91/100 security, 87/100 privacy, and 100.0 ms fastest cold sign-in.',
		tradeoff: 'No CDP or MV3 BrowserSkill extension, 2,983 MB highest Stage 0 idle RSS, and four T2a redirect misses (21/25 scripted core).*',
		color: 'var(--browser-zen)'
	},
	{
		id: 'aside',
		name: 'Aside',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'MCP', 'CLI', 'Extension'],
		fastLatency: '269 ms start, 202 ms S1 warm',
		tokenDiet: '4-tool MCP / REPL CLI',
		botVerification: '5/5 T5 BSK*, Normal, 0.9 v3',
		secretInjection: 'Aside Vault (exec)*',
		fileIsolation: '5/5 S1, 3/3 BSK C08 & C09',
		summary: 'AI Chromium 159 browser with Aside Vault 2.26.1205.915 and native CLI, 4-tool MCP, and autonomous subagent tools (15/15 tasks on aside exec), plus 30/39 features in BrowserSkill Local (3/3 upload and download) and 5/5 restart survival across all modes.',
		tradeoff: 'Closed source (79/100 security), allows trackers by default (52/100 privacy), held on Speedometer 3.1 due to unwindowed signed-out launches, and documents its blind passwordManager API for signed-in non-incognito Aside Agent sessions (unexercised in signed-out tests).*',
		color: 'var(--browser-aside)'
	},
	{
		id: 'ego-lite',
		name: 'Ego Lite',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '200 ms cold, 108 ms warm tab',
		botVerification: '5/5 T5, allows trackers',
		secretInjection: 'Cookies / profile',
		summary: 'Agent-first Chromium passing 33/39 features in BrowserSkill Local and 219/220 in order (220/220 with retry) main model-driven tasks.',
		tradeoff: 'Symlinks agent skills on launch, failed S1 authenticated cookie restoration (0/5) when copying --user-data-dir alone into a fresh HOME, blocks no trackers, and scores 46/100 security and 30/100 privacy.',
		color: 'var(--browser-ego-lite)'
	},
	{
		id: 'chrome',
		name: 'Chrome',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '270 ms cold, 35 ms warm tab, 117 ms S1',
		botVerification: '4/5 T5, allows trackers',
		secretInjection: 'Cookies / profile',
		summary: 'Reference Chromium build (90/100 security) with built-in 1Password trust and universal driver compatibility, passing 215/220 tasks in order in the main CLI runs.',
		tradeoff: 'Accounted for 5 of 6 Stage 2b main model failures (all on Codex), blocks unpacked extensions on M158, and scores 42/100 on privacy.',
		color: 'var(--browser-chrome)'
	},
	{
		id: 'edge',
		name: 'Edge',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '259 ms cold, 71 ms warm tab, 114 ms S1',
		botVerification: '4/5 T5, 0.9 v3',
		secretInjection: 'Cookies / profile',
		summary: 'Microsoft Chromium with SmartScreen real-time threat feeds (95/100 security), built-in 1Password trust, and 4/5 Cloudflare checks.',
		tradeoff: 'Scores 38/100 on privacy (allows ad trackers, Copilot sidebar), dropped to 20/25 on Stage 3 local Playwright CDP, and hit post-run helper-drain holds in Stage 4 supervisor runs.*',
		color: 'var(--browser-edge)'
	},
	{
		id: 'comet',
		name: 'Comet',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '233 ms cold, 125 ms warm tab, 109 ms S1',
		botVerification: '5/5 T5, blocks trackers',
		secretInjection: '1Password partner*',
		summary: 'Perplexity\'s assistant Chromium and official 1Password agentic autofill partner with 5/5 Cloudflare checks and 61% AdBlockTest blocking.',
		tradeoff: 'Trails on Chromium 157 (434 missing M158 fixes, 57/100 security), phones Datadog and Sentry, and sends active tab context to its assistant (37/100 privacy).',
		color: 'var(--browser-comet)'
	},
	{
		id: 'opera',
		name: 'Opera',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '268 ms cold, 2.50 s close, 115 ms S1',
		botVerification: '5/5 T5, 11 incomplete checks',
		secretInjection: 'Cookies / profile',
		summary: 'Consumer Chromium browser passing 39/39 capability on local Playwright library and 71.8 on Speedometer 3.1.',
		tradeoff: 'Takes 2.5 s to close, scored 24/25 core and 20/39 features, missed Daily Mail in Stage 3 BrowserSkill, scores 68/100 on security, and finishes last on privacy (26/100).',
		color: 'var(--browser-opera)'
	},
	{
		id: 'vivaldi',
		name: 'Vivaldi',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '229 ms cold, 129 ms S1, 208 ms S2',
		botVerification: 'Robot flagged (DevTools MCP)',
		secretInjection: 'Cookies / profile',
		summary: 'Customisable Chromium browser with no built-in AI (71/100 security, 61/100 privacy), built-in 1Password trust, and 24/39 features via BrowserSkill Local.',
		tradeoff: 'Chromium 156 ESR base (737 missing fixes unless backported*), 18/25 BSK Local core, unattached <webview> UI targets stall Playwright connectOverCDP(), and its macOS pairing pop-up rejected paste.*',
		color: 'var(--browser-vivaldi)'
	},
	{
		id: 'safari',
		name: 'Safari',
		...propLocalBrowser,
		pricingCost: 'Bundled (macOS)',
		interfaces: ['WebDriver'],
		fastLatency: '517 ms start, 9 ms warm tab, 3.37 s S2',
		tokenDiet: 'W3C WebDriver JSON',
		botVerification: 'Robot flagged (safaridriver)',
		secretInjection: 'Origin-locked CLI',
		remoteAccess: 'Loopback safaridriver',
		takeoverMobile: 'Native desktop*',
		fileIsolation: 'Fresh session (C09 iso unsupported)*',
		testedStatus: 'Measured',
		summary: 'Apple\'s bundled WebKit 27.2 browser (92/100 security, 76/100 privacy*, 279 MB lowest idle RSS, 86.9 MB 60 s footprint), passing 27/39 browser feature checks over safaridriver.',
		tradeoff: 'No CDP or BrowserSkill extension*, fresh safaridriver sessions wiped cookies across 5/5 restarts (0/5 S1), and C08/C09 file I/O failed or lacked isolated capture.',
		color: 'var(--browser-webkit)'
	},
	{
		id: 'dia',
		name: 'Dia',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '295 ms start, 84 ms warm tab, 96 ms S1',
		botVerification: 'Normal scan, 0.9 v3, allows ads',
		secretInjection: '1Password built-in*',
		testedStatus: 'Measured',
		summary: 'The Browser Company\'s AI-native Chromium 158.0.8127.108 browser (1.60.1, 0 missing CVEs, 81/100 security, built-in 1Password desktop trust, 70.4 Speedometer 3.1), tying top 33/39 features with 96.3 ms fastest S1 warm auth.',
		tradeoff: 'Scores 33/100 on privacy (allows ad trackers by default, 379 uncapped weather-page responses, proactive AI tab context) and omits the Chrome NativeMessagingHosts fallback path.*',
		color: 'var(--browser-dia)'
	},
	{
		id: 'ace',
		name: 'Ace',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '341 ms cold, 14 ms warm tab, 106 ms S1',
		botVerification: 'Normal scan, 0.9 v3, allows ads',
		secretInjection: 'Cookies / profile',
		testedStatus: 'Measured',
		summary: 'Proprietary AI Chromium browser (150.0.7928.0) tying top 33/39 features in BrowserSkill Local with 105.5 ms S1 warm auth.',
		tradeoff: 'Ships on Chromium 150.0.7928.0 (eight major milestones behind Chrome 158 Stable, missing 2,274 Chrome security fixes including 103 Critical fixes and 3 active CISA KEV wild 0-days, 47.2 Speedometer 3.1, 47/100 security, and 30/100 privacy with 9 first-launch browser.ace.ai pings).',
		color: 'var(--browser-ace)'
	},
	{
		id: 'agent-browser',
		name: 'agent-browser',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'CDP', 'BiDi'],
		fastLatency: '22-73 ms local warm start, 124-129 ms remote attach',
		tokenDiet: 'Compact @e1 snapshots, CLI',
		botVerification: 'Robot flagged (visible CDP)',
		captchaHandling: 'Human handoff pause*',
		takeoverMobile: 'Streamed web URL',
		summary: 'Native Rust CLI and daemon over CDP/BiDi with compact @e1 snapshots, leading same-Mac agent runs with retries at 58/60 on Brave (48/60 strict).',
		tradeoff: 'Uploaded zero-byte files in Stage 3 remote checks (0/6 confirmed) and can expand snapshots on heavy unpruned DOMs.',
		color: 'var(--driver-agent-browser)'
	},
	{
		id: 'playwright-mcp',
		name: 'Playwright MCP',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['MCP', 'Extension'],
		fastLatency: '28-50 ms warm start, 206-216 ms attach',
		tokenDiet: 'Multi-tool MCP + ARIA snapshots',
		botVerification: 'Robot flagged (visible CDP)',
		summary: 'Microsoft\'s cross-engine MCP server passing remote uploads and scroll across all six browsers and hitting 33/39 strict / 39/39 capability on both WebKit and Firefox.',
		tradeoff: 'Large upfront tool catalogue and missed Daily Mail on WebKit across all 12 same-Mac agent runs (0/12).',
		color: 'var(--driver-playwright-mcp)'
	},
	{
		id: 'chrome-devtools-mcp',
		name: 'Chrome DevTools MCP',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['MCP', 'CLI'],
		fastLatency: '142-160 ms warm start, 287-296 ms attach',
		tokenDiet: '31-tool MCP + verbose DOM replies',
		botVerification: 'Robot flagged (visible CDP)',
		summary: 'Google\'s official Puppeteer and DevTools MCP/CLI with performance traces, network inspection, and lazy per-page attachment.',
		tradeoff: 'Large tool catalogue, verbose replies, telemetry on unless disabled, no scroll tool (0/6 infinite scroll), and trailed Playwright MCP on capability.',
		color: 'var(--driver-chrome-devtools-mcp)'
	},
	{
		id: 'browsermcp',
		name: 'Browser MCP',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['MCP', 'Extension'],
		fastLatency: '224 ms warm open, 0.96 s teardown',
		tokenDiet: 'Single-tool MCP + snapshot',
		summary: 'Chrome extension plus single-tool MCP server driving an open Chromium profile over a minimal tool surface.',
		tradeoff: 'Attaches directly to your active profile, sharing personal cookies and open tabs with the agent.',
		color: 'var(--driver-browsermcp)'
	},
	{
		id: 'mcp-chrome',
		name: 'Chrome MCP Server',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['MCP', 'Extension'],
		fastLatency: '293 ms warm open, 9 ms close',
		tokenDiet: '27-tool extension MCP',
		summary: 'Extension-backed 27-tool MCP server on Helium with fast closes (9 ms) and responsive per-task timings (3.64 s login, 3.89 s headline, 1.12 s TodoMVC).',
		tradeoff: 'Large 27-tool catalogue, cannot open a blank tab, and signed Chrome 158 ignored unpacked load flags.',
		color: 'var(--driver-mcp-chrome)'
	},
	{
		id: 'opencode-browse',
		name: 'OpenCode Browse',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI', 'Extension'],
		fastLatency: '92 ms warm open, 0.71 s teardown',
		tokenDiet: 'Minimal CLI stdout',
		summary: 'OpenCode\'s MV3 extension, loopback relay, and CLI driving Chrome with 92 ms warm tab opens.',
		tradeoff: 'Bound to its custom extension relay rather than exposing a standard MCP server.',
		color: 'var(--driver-opencode-browse)'
	},
	{
		id: 'pinchtab',
		name: 'PinchTab',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI', 'REST API', 'CDP'],
		fastLatency: '2.13 s warm open, 0.79 s teardown',
		tokenDiet: 'HTTP / CLI over CDP',
		botVerification: 'Standard CDP',
		summary: 'Go HTTP/CLI orchestrator driving Chrome over CDP with structured snapshot commands.',
		tradeoff: 'server stop SIGKILLs Chrome host-wide by command-line match, and warm opens take 2.13 s.',
		color: 'var(--driver-pinchtab)'
	},
	{
		id: 'vibium',
		name: 'Vibium',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'MCP', 'BiDi'],
		fastLatency: '92 ms warm open, 0.75 s teardown',
		tokenDiet: 'BiDi CLI / MCP',
		botVerification: 'WebDriver BiDi flags',
		summary: 'Go CLI and MCP speaking W3C WebDriver BiDi with 92 ms warm tab opens.',
		tradeoff: 'vibium install strips macOS quarantine attributes, so testing used connect mode via chromedriver.',
		color: 'var(--driver-vibium)'
	},
	{
		id: 'agent-chrome',
		name: 'agent-chrome',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CDP'],
		fastLatency: '20 ms warm tab, 0.37 s teardown',
		tokenDiet: 'Transport only (CDP)',
		botVerification: 'Standard CDP',
		summary: 'Focus-safe local Python CDP proxy with isolated profile management and 20 ms warm background tab opens.',
		tradeoff: 'Listens unauthenticated on loopback and provides transport only with no snapshot CLI of its own.',
		color: 'var(--driver-agent-chrome)'
	},
	{
		id: 'stagehand-browse',
		name: 'Stagehand browse CLI',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI'],
		fastLatency: '530 ms warm open, 0.59 s teardown',
		tokenDiet: 'CLI snapshots (can spike on heavy DOMs)',
		botVerification: 'Standard CDP',
		summary: 'Browserbase\'s standalone browse CLI run offline against local Chrome over CDP.',
		tradeoff: '530 ms warm opens, large snapshots on heavy DOMs, and --force can kill Chrome host-wide.',
		color: 'var(--driver-stagehand-browse)'
	},
	{
		id: 'playwright-cli',
		name: 'Playwright CLI',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI'],
		fastLatency: '997 ms warm open, 20.25 s news',
		tokenDiet: 'Full-page CLI snapshots',
		botVerification: 'Standard CDP',
		summary: 'Microsoft\'s CLI + Skills package attaching to Chrome over CDP.',
		tradeoff: 'Per-call process spawns and 500 ms settle waits pushed warm opens to 997 ms, Daily Mail headline to 20.25 s, and TodoMVC to 8.72 s.',
		color: 'var(--driver-playwright-cli)'
	},
	{
		id: 'ardia-cli',
		name: 'Ardia CLI & MCP',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '491 ms cold, 67 ms CLI warm open',
		tokenDiet: '2-tool MCP / text or JSON CLI',
		fileIsolation: 'Local I/O + ARDIA_DATA_DIR',
		summary: 'Ardia\'s Command Line 0.8.0 plugin, with a native CLI (67 ms warm open over --port on 0.2.51-nightly.5 and 103 ms over the native socket on 0.2.51 build 155, vs 575 ms on nightly.3) and a two-tool stdio MCP server (browser_repl and browser_act, both 25/25 on build 155), driving Ardia over --port DevTools or its native control socket.',
		tradeoff: 'Works exclusively with Ardia, and the native control socket needs a one-time GUI consent click in a fresh data dir.',
		color: 'var(--driver-ardia-cli)'
	},
	{
		id: 'aside-cli-mcp',
		name: 'Aside CLI & MCP',
		pricingTier: 'free-app',
		pricingCost: 'Bundled with Aside',
		location: 'local',
		category: 'local-driver',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '0.61 s Wiki, 1.28 s news (MCP)',
		tokenDiet: '4-tool MCP / REPL CLI',
		botVerification: 'Inherits Aside 2.0',
		captchaHandling: 'Real browser profile*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback daemon',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Dedicated agent profile',
		testedStatus: 'Measured',
		summary: 'Aside 2.0\'s bundled CLI (1.26.1126.1735) exposing a 4-tool stdio MCP server (browser_profiles, repl, memory_search, exec) on an empty agent profile and an incognito Playwright-style REPL CLI.',
		tradeoff: 'Coupled to a running Aside 2.0 instance, and CLI incognito repl omits the Aside Vault passwordManager global.',
		color: 'var(--driver-aside-mcp)'
	},
	{
		id: 'cra-cli-mcp',
		name: 'Cra CLI & MCP',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT, bundled with Cra)',
		location: 'local',
		category: 'local-driver',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '25 ms MCP / 42 ms CLI warm tab',
		tokenDiet: '34-tool MCP / JSON CLI',
		botVerification: 'Inherits Cra 0.1.67',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Cookies / profile',
		remoteAccess: '0700 Unix socket',
		takeoverMobile: 'Native Cmd+. pill',
		fileIsolation: 'Upload, dl, PDF & clean=true',
		testedStatus: 'Measured',
		summary: 'Cra 0.1.67\'s built-in 34-tool stdio MCP bridge (25.4 ms warm background tab open) and JSON CLI (42.1 ms warm tab), both completing tasks with arbitrary page JS disabled (allowsScripts=false) and passing native file upload, windowless download, PDF export, and clean=true isolated tabs.',
		tradeoff: 'macOS and Cra only, exposes 34 default MCP tools, and returns inline base64 JPEG bytes on MCP page_screenshot calls (CLI writes screenshots to temp files).',
		color: 'var(--driver-cra-mcp)'
	},
	{
		id: 'yab-cli-mcp',
		name: 'Yab CLI & MCP',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (Apache-2.0, bundled with Yab)',
		location: 'local',
		category: 'local-driver',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '85 ms daemon cold, 742-762 ms tab',
		tokenDiet: 'JS-batch CLI / 79-tool MCP',
		botVerification: 'Inherits Yab CEF (Robot)',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Yab sign_in (confirm)*',
		remoteAccess: 'Local Unix socket',
		takeoverMobile: 'Native handoff / ask',
		fileIsolation: '0 CDP tab leak + local I/O',
		testedStatus: 'Measured',
		summary: 'Yab 0.58.0\'s JavaScript-batch command line (yab exec --json, 85 ms cold socket launch) and 79-tool stdio MCP server (yab mcp), including user-confirmed sign_in(tab), autofill(tab), and handoff tools.',
		tradeoff: 'macOS and Yab only, warm CEF tab opens take 742 to 762 ms, and Yab MCP loads 79 tools.',
		color: 'var(--driver-yab-exec)'
	},
	{
		id: 'crest-mcp',
		name: 'Crest MCP',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (bundled with Crest)',
		location: 'local',
		category: 'local-driver',
		interfaces: ['MCP'],
		fastLatency: '3 ms warm open, 73 ms close',
		tokenDiet: '29-tool stdio MCP',
		botVerification: 'Inherits Crest 0.12.0*',
		captchaHandling: 'Real browser profile*',
		secretInjection: 'Crest Vault + JS off*',
		remoteAccess: 'Mach peer-verified socket',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Per-Space consent + form strip',
		testedStatus: 'Measured',
		summary: 'Crest 0.12.0\'s built-in 29-tool stdio MCP bridge (3 ms warm open, 0.77 s Daily Mail headline) with runs_scripts=false by default, read_page_text form-value stripping, 5/5 auth-loss detection (1,190 ms), and Mach LOCAL_PEERTOKEN peer verification over com.pauldavis.crest.sock.',
		tradeoff: 'Fails closed until a human explicitly approves the calling agent binary per Space in Crest Settings > Agents, and exposes no file-upload tool (6/9 DOM friction: 6/6 on C16-C17, 0/3 on C15).*',
		color: 'var(--driver-crest-mcp)'
	},
	{
		id: 'browser-control',
		name: 'Browser Control',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI', 'CDP', 'Extension'],
		fastLatency: '287 ms ext / 877 ms CDP warm open',
		tokenDiet: 'Daemon CLI + skill',
		summary: 'Local daemon driving Helium via native extension or Chrome over CDP.',
		tradeoff: 'Slow per-task responsiveness on Helium (8.06 s login, 11.53 s headline, 6.69 s TodoMVC) and earlier CDP runs failed tab-close checks before confirmation polling.',
		color: 'var(--driver-browser-control-extension)'
	},
	{
		id: 'chrome-devtools-axi',
		name: 'Chrome DevTools AXI',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI'],
		fastLatency: '3.56 s warm open, 1.00 s teardown',
		tokenDiet: 'Compact AXI text',
		botVerification: 'Standard CDP',
		summary: 'Agent-oriented CLI wrapper over Chrome DevTools MCP.',
		tradeoff: '3.56 s warm opens, 1.00 s teardown, and required four harness revisions after dropping TodoMVC checks.'
	},
	{
		id: 'playwright',
		name: 'Playwright library',
		...ossLibrary,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '21-28 ms remote attach, 35 ms Chrome tab',
		tokenDiet: 'Direct CDP / library objects',
		botVerification: 'Robot flagged (BrowserScan)',
		captchaHandling: 'None*',
		summary: 'Cross-engine JS/Python library hitting 33/39 strict and 39/39 local capability across seven browsers with minimal attach overhead.',
		tradeoff: 'Standard CDP launches trip BrowserScan and Sannysoft WebDriver detections without stealth patches, and remote downloads saved unreadable 31-byte files.',
		color: 'var(--driver-playwright-cdp)'
	},
	{
		id: 'puppeteer',
		name: 'Puppeteer',
		...ossLibrary,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['SDK', 'CDP', 'BiDi'],
		fastLatency: '42 ms warm open, 0.48 s teardown',
		tokenDiet: 'Direct CDP / BiDi objects',
		botVerification: 'Standard CDP / BiDi',
		captchaHandling: 'None*',
		summary: 'Google\'s Node CDP and BiDi library with 42 ms warm opens and 0.48 s teardown on Chrome.',
		tradeoff: 'Chromium and Firefox only, with no built-in semantic @ref snapshot format for LLMs.',
		color: 'var(--driver-puppeteer)'
	},
	{
		id: 'patchright',
		name: 'Patchright',
		...ossLibrary,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '44 ms warm open, 0.48 s teardown',
		tokenDiet: 'Direct CDP / library objects',
		botVerification: 'Patched Runtime.enable leak',
		captchaHandling: 'Stealth patch only*',
		summary: 'Drop-in Playwright fork patching CDP Runtime.enable leaks with 44 ms warm tab opens.',
		tradeoff: 'Chromium only, and binary/protocol patches can trail upstream Playwright releases.',
		color: 'var(--driver-patchright)'
	},
	{
		id: 'zendriver',
		name: 'Zendriver',
		...ossLibrary,
		pricingCost: 'Free OSS (AGPL-3.0)',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '40 ms warm open, 0.72 s teardown',
		tokenDiet: 'Direct CDP / Python objects',
		botVerification: 'Direct CDP (no WebDriver)',
		captchaHandling: 'Stealth patch only*',
		summary: 'Async Python CDP successor to Nodriver with zero WebDriver binary and 40 ms warm tab opens.',
		tradeoff: 'AGPL-3.0 copyleft licence, Python only, and disables Chrome site isolation by default.',
		color: 'var(--driver-zendriver)'
	},
	{
		id: 'scrapling',
		name: 'Scrapling',
		...ossLibrary,
		pricingCost: 'Free OSS (BSD-3-Clause)',
		interfaces: ['SDK'],
		fastLatency: '0.49 s teardown (callback session)',
		tokenDiet: 'Callback fetch objects',
		botVerification: 'Patchright StealthySession',
		captchaHandling: 'Stealth patch only*',
		summary: 'Python scraping toolkit backed by Patchright StealthySession.',
		tradeoff: 'Browser pages live only inside fetch callbacks, preventing persistent multi-turn warm tabs.',
		color: 'var(--driver-scrapling)'
	},
	{
		id: 'browser-use',
		name: 'Browser Use',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT) + LLM API',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['SDK', 'CLI', 'CDP'],
		fastLatency: '436 ms start, 0.52 s teardown',
		tokenDiet: 'Python REPL + CDP state',
		botVerification: 'Standard CDP',
		captchaHandling: 'None*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback only',
		takeoverMobile: 'None',
		fileIsolation: 'Local I/O + 0700 profile',
		testedStatus: 'Measured',
		summary: 'Python browser agent driving local Chromium over CDP with compact driver state.',
		tradeoff: 'Scored 29/60 strict and 51/60 with retries across all 12 same-Mac runs, and executes LLM-written Python in a live REPL.',
		color: 'var(--driver-browser-use)'
	},
	{
		id: 'stagehand-sdk',
		name: 'Stagehand SDK',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT) + LLM API',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '345 ms sh.init()',
		tokenDiet: 'LLM act / extract SDK',
		botVerification: 'Unprobed (headless CDP)*',
		captchaHandling: 'None*',
		secretInjection: 'LLM-blind %var%*',
		remoteAccess: 'Loopback (or Browserbase*)',
		takeoverMobile: 'None*',
		fileIsolation: 'Local 0700 profile (I/O unprobed)*',
		testedStatus: 'Measured',
		summary: 'Browserbase\'s TypeScript SDK (v3.7.4) passing 20/25 tasks with GPT 6.2 Sol at low effort on local headless Chrome (5/5 each on Wikipedia, demo login, dropdown, and TodoMVC).',
		tradeoff: 'Strict selfHeal=false missed Daily Mail headline on all five runs (0/5).',
		color: 'var(--driver-stagehand-sdk)'
	},
	{
		id: 'aside-exec',
		name: 'Aside 2.0 exec',
		pricingTier: 'free-app',
		pricingCost: 'Bundled with Aside*',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['CLI', 'MCP', 'Desktop app'],
		fastLatency: 'Autonomous subagent (start unprobed*)',
		tokenDiet: 'Autonomous subagent loop',
		botVerification: 'Inherits Aside 2.0',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Aside Vault (exec)*',
		remoteAccess: 'Loopback daemon',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Dedicated agent profile',
		testedStatus: 'Measured',
		summary: 'Aside 2.0\'s built-in autonomous subagent loop (aside exec), passing all 15/15 tasks across 3 measured runs on an empty dedicated agent profile (bundled Aside Vault passwordManager is documented for signed-in non-incognito sessions and unexercised in this signed-out test*).',
		tradeoff: '--incognito without --profile requires a pre-opened incognito window, and --json omits usage telemetry*.',
		color: 'var(--driver-aside-exec)'
	},
	{
		id: 'skyvern',
		name: 'Skyvern',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (AGPL-3.0) + LLM',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['SDK', 'REST API'],
		fastLatency: 'Vision + LLM loop',
		tokenDiet: 'Screenshots + DOM loop',
		botVerification: 'Standard CDP',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: '1Password LLM-blind*',
		remoteAccess: 'Container / REST port',
		takeoverMobile: 'View only',
		fileIsolation: 'Upload/dl + local/Docker',
		testedStatus: 'Measured',
		summary: 'Vision + LLM workflow agent with self-hosted or cloud execution and documented Bitwarden/1Password credential support.',
		tradeoff: 'Passed only 10/25 on both GPT 6.2 Sol and Claude Sonnet 5.5 at low effort in Stage 4b.'
	},
	{
		id: 'agent-desktop',
		name: 'agent-desktop',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (Apache-2.0)',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '200 ms warm snap, 39 ms type',
		tokenDiet: 'Accessibility tree + PNG',
		botVerification: 'OS native input',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Loopback only',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'OS desktop scope',
		testedStatus: 'Measured',
		summary: 'Rust macOS accessibility-tree CLI passing 5/5 synthetic desktop runs with zero retries.',
		tradeoff: 'OS-wide Accessibility scope with no approval prompts, slow tree reads (2,294 ms), and background mode refused pop-up menu picks.'
	},
	{
		id: 'peekaboo',
		name: 'Peekaboo',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '66 ms tree, 235 ms click',
		tokenDiet: 'Accessibility tree + PNG',
		botVerification: 'OS native input',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Loopback only',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'OS desktop scope',
		testedStatus: 'Measured',
		summary: 'macOS screenshot and accessibility CLI/MCP reading window trees in 66 ms and passing 5/5 synthetic desktop runs.',
		tradeoff: 'macOS only, retried in 3/5 runs, and did not apply the pop-up menu pick.'
	},
	{
		id: 'cua-driver',
		name: 'Cua Driver',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['CLI', 'MCP', 'SDK'],
		fastLatency: 'Not measured*',
		tokenDiet: 'Screenshot + a11y*',
		botVerification: 'OS native input',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Loopback / VM sandbox*',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Manifest-bounded OS apps',
		testedStatus: 'Doc audit*',
		summary: 'Cross-platform computer-use driver for macOS, Windows, Linux, and Cua VMs with startup app-manifest sandboxing.',
		tradeoff: 'Startup manifest refused the unlisted synthetic test window and cannot be widened dynamically from the CLI.*'
	},
	{
		id: 'interceptor',
		name: 'Interceptor',
		pricingTier: 'free-app',
		pricingCost: 'Free source-available (Elastic-2.0)',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['CLI', 'MCP', 'Extension', 'Desktop app'],
		fastLatency: '38 ms win, 57 ms shot, 61 ms Chrome tab',
		tokenDiet: 'DOM + accessibility tree (7-tool MCP)',
		botVerification: 'Real browser + OS input',
		captchaHandling: 'Real browser profile*',
		secretInjection: 'Keychain vault (--secret)*',
		remoteAccess: 'Loopback WS + Unix sock',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'OS desktop + 28 ext perms',
		testedStatus: 'Measured',
		summary: 'Notarised macOS desktop bridge and Chrome MV3 extension passing 5/5 desktop runs including pop-up menu picks (603 ms), 24/25 active-tab Chrome tasks (missing one TodoMVC run), and 5/5 auth-loss detection (303 ms).',
		tradeoff: 'Elastic-2.0, 28 Chrome permissions with 2.2 MB MAIN-world scripts, macos_tree includes the global Apple menu bar (79 nodes), Daily Mail stayed blank without --activate, WS fallback aborts waits on connectNative retries, and plain type logs plaintext passwords to daemon.log.'
	}
];
