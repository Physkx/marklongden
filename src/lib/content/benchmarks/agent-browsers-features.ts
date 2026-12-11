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

export type TestedStatus = 'Measured' | 'Doc audit*' | 'On hold*';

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
		pricingCost: '$5/mo credit* ($0.08/100 modelled*)',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['CDP', 'REST API'],
		fastLatency: '44.82 s 7-task, 440 ms POST* + 1.27 s CDP',
		tokenDiet: '66 check-bytes/4 (MCP*)',
		botVerification: 'Normal scan, 0/1 T5*',
		captchaHandling: 'Human handoff pause*',
		secretInjection: '1Password 5/5 + CF pass',
		remoteAccess: 'Cloud WSS / HTTPS',
		takeoverMobile: 'LiveURL field (576 ms POST)*',
		fileIsolation: 'C08 up pass, 5/5 S1 profile',
		testedStatus: 'Measured',
		summary: 'Hosted microVM Chromium (plus documented MCP/CLI/SDK*) passing 35/35 in 44.82 s ($0.08 modelled per 100 seven-task runs* from $0.06/hr list*, 440.3 ms POST /browsers create-header response* plus 1,269.5 ms connectOverCDP, 205.2 ms CDP evaluate RTT), 5/5 persistent cloud profile reboots, and 5/5 live 1Password Managed Auth logins (plus Cloudflare login in 44.68 s).',
		tradeoff: 'Ran 32.86 s slower than local Playwright CDP over a 205 ms trans-Pacific WebSocket, held at passive Cloudflare T5 on datacentre egress*, and cancelled raw CDP download.saveAs.',
		color: 'var(--driver-kernel-cloud)'
	},
	{
		id: 'jina-reader',
		name: 'Jina Reader',
		pricingTier: 'free-credit',
		pricingCost: 'Free 20 RPM, then token pack*',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['REST API'],
		fastLatency: '4.71 s 4-task read series',
		tokenDiet: '56,660 usage.tokens (4 URLs)',
		botVerification: 'Managed reader proxy*',
		captchaHandling: 'None*',
		secretInjection: 'None*',
		remoteAccess: 'Cloud HTTPS',
		takeoverMobile: 'None*',
		fileIsolation: 'C12 PDF pass (I/O unprobed)*',
		testedStatus: 'Measured',
		summary: 'Zero-setup URL-prefix reader API passing 20/20 across T0, T1, T3, and C12 PDF in 4.71 s median (56,660 API usage.tokens) at $0 on the documented 20 RPM unauthenticated tier*.',
		tradeoff: 'Scored on four read and PDF tasks only (interactive T2 and T4 excluded per plan), with unauthenticated requests paced for the documented 20 RPM free-tier limit*.',
		color: 'var(--driver-jina-reader)'
	},
	{
		id: 'firecrawl',
		name: 'Firecrawl',
		pricingTier: 'free-credit',
		pricingCost: 'Free credits* ($0.53/100 scrapes*)',
		location: 'cloud-vm',
		category: 'cloud',
		interfaces: ['REST API'],
		fastLatency: '12.92 s 4-task (1.64 s r01 v1)',
		tokenDiet: '111,132 md est tok (4 URLs)',
		botVerification: 'Managed scrape proxy*',
		captchaHandling: 'None*',
		secretInjection: 'None*',
		remoteAccess: 'Cloud HTTPS',
		takeoverMobile: 'None*',
		fileIsolation: 'C12 PDF pass (I/O unprobed)*',
		testedStatus: 'Measured',
		summary: 'Cloud HTML and PDF-to-Markdown scrape API (plus documented MCP/CLI/SDK*) passing 20/20 across T0, T1, T3, and C12 PDF in 12.92 s uncached (1.64 s in single default-settings run r01) on free team credits.',
		tradeoff: 'Scored on four read and PDF tasks only (interactive T2 and T4 excluded per plan), and unpaced v1 scrapes 11 to 24 failed with 0-byte output under the documented 10 scrapes/min free-tier limit*.',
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
		tokenDiet: 'CDP / MCP schema*',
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
		tokenDiet: 'Agent / MCP schema*',
		botVerification: 'Doc: Residential proxy*',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: '1Password LLM-blind*',
		remoteAccess: 'Cloud WSS / HTTPS*',
		takeoverMobile: 'LiveURL web*',
		fileIsolation: 'Upload/dl + cloud VM*',
		testedStatus: 'Doc audit*',
		summary: 'Pay-as-you-go stealth Chromium with residential proxies, optional CAPTCHA solver toggle, a 1Password connector, and MCP.',
		tradeoff: 'Residential proxies bill per gigabyte ($5/GB) on top of hourly browser compute.*'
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
		tokenDiet: 'CDP / MCP schema*',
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
		tradeoff: 'Pixel computer-use loops carry higher token cost and datacentre egress IP friction.*'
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
		tradeoff: 'Held pending paid cloud VM budget approval, with full-VM boot and hourly burn.*'
	},
	{
		id: 'browserskill',
		name: 'Tencent BrowserSkill',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'remote-bridge',
		category: 'remote',
		interfaces: ['MCP', 'CLI', 'Extension'],
		fastLatency: '11.26 s MCP / 11.98 s CLI',
		tokenDiet: '3,440 MCP / ~88k CLI out',
		botVerification: '5/5 T5, 0.9 v3 (7/9)',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'bsk-autofill 5/5 (15/15 decoys)',
		remoteAccess: 'Tailscale WSS',
		takeoverMobile: 'Agent Window (desktop)',
		fileIsolation: 'Blocked remotely + Agent Win',
		testedStatus: 'Measured',
		summary: 'Rust daemon plus MV3 extension over outbound WebSocket so remote Linux agents drive your desktop browser with request-help pauses and live 1Password bsk-autofill (5/5 Herokuapp in 24.21 s, 15/15 cross-origin and type=text phishing decoys refused, plus Cloudflare blind fill).',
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
		fastLatency: '12.09 s (+0.10 s delta)',
		tokenDiet: '4,717 out / 0 schema',
		botVerification: 'Inherits host Chrome',
		captchaHandling: 'None*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback / tunnel relay',
		takeoverMobile: 'None',
		fileIsolation: 'Local I/O + real profile',
		testedStatus: 'Measured',
		summary: 'Lightweight CDP multiplexer letting multiple local or tunnelled agents share one running Chrome at a +0.10 s seven-task delta.',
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
		fastLatency: '2.47 s/task, 502 ms start',
		botVerification: '5/5 T5, randomises FP',
		secretInjection: 'Cookies / profile',
		summary: 'Lightweight privacy-hardened Chromium leading privacy (96/100) and sweeping 315/315 first-try model-driven tasks, with 66/100 on security.',
		tradeoff: 'Compiles out Safe Browsing on its ungoogled-chromium base (URLhaus and uBlock badware lists stay on), keeps Manifest V2 for sideloaded extensions, and gates browser and CRLSet updates behind helium://setup cloud consent (dummy URL otherwise).',
		color: 'var(--browser-helium)'
	},
	{
		id: 'brave',
		name: 'Brave',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (MPL-2.0)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '2.54 s/task, 567 ms start',
		botVerification: '5/5 T5, randomises FP',
		secretInjection: 'Cookies / profile',
		summary: 'Privacy-first Chromium blocking ads, trackers, and fingerprinting by default, leading security (98/100) alongside 88/100 privacy, 101.8 ms S1 warm auth, and 62/63 with agent-browser.',
		tradeoff: 'Ships wallet, rewards, and Leo AI surfaces that require admin policies or flags to suppress.',
		color: 'var(--browser-brave)'
	},
	{
		id: 'cra',
		name: 'Cra',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CDP', 'MCP', 'CLI', 'Extension'],
		fastLatency: '10.84 s BSK MCP / 11.86 s CDP',
		tokenDiet: '15,521 CLI / 15,259+7,906 MCP',
		botVerification: '5/5 T5 BSK*, 58% AdBlock, 0.9 v3',
		secretInjection: 'Keychain + JS off',
		takeoverMobile: 'Native Cmd+. pill*',
		fileIsolation: '5/5 S1, clean=true + native PDF/dl',
		summary: 'MIT open-source Swift + Chromium 159.0.8154.74 macOS browser (0.1.67, 87/100 security, 75/100 privacy, 627 MB lowest Stage 0 idle RSS, 105.9 MB phys_footprint, 76.2 top Speedometer 3.1) sweeping 35/35 on BrowserSkill MCP (10.84 s), BrowserSkill CLI (11.11 s), Playwright CDP (11.86 s), and hardened allowsScripts=false native Cra MCP (16.47 s) and Cra CLI (16.80 s), plus 20/20 on S0 to S3 (104.2 ms S1 warm auth).',
		tradeoff: 'macOS only, requires manual Add Browser in 1Password.app, bridges only AuthServerAllowlist from MDM, sends an opt-out daily random install-ID ping by default, and scored 33/42 under BrowserSkill Local (though native Cra MCP/CLI passed windowless download and PDF export).*',
		color: 'var(--browser-cra)'
	},
	{
		id: 'crest',
		name: 'Crest',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (pauldavis/crest)',
		interfaces: ['CDP', 'MCP', 'Extension'],
		fastLatency: '13.59 s CDP, 97.2 ms S1',
		tokenDiet: '238 CDP summary (4,598 MCP*)',
		botVerification: 'Normal scan, 0.9 v3, 0 pings',
		secretInjection: 'Crest Vault + JS off*',
		fileIsolation: '5/5 S1, per-Space profiles',
		summary: 'Open-source macOS Swift + Chromium 158.0.8127.108 + WebKit browser (0.12.0, 0 missing CVEs, 0 Crest telemetry hosts, 648 MB Stage 0 idle RSS, 181.9 MB 60 s phys_footprint, 75.1 Speedometer 3.1) sweeping 35/35 on Playwright CDP (13.59 s, 1,118.2 MB lowest CDP peak RSS), 21/21 on B1 to B7, and 20/20 on S0 to S3 (97.2 ms S1 warm auth).',
		tradeoff: 'Ships safebrowsing.enabled disabled by default (71/100 security), needs manual Add Browser in 1Password.app, blocks 5.4% on AdBlockTest before custom filter lists (71/100 privacy), and gates its 29-tool Crest MCP behind interactive per-Space consent.*',
		color: 'var(--browser-crest)'
	},
	{
		id: 'yab',
		name: 'Yab',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '18.37 s CLI / 18.92 s MCP',
		tokenDiet: '347 CLI / 45,894+16,176 MCP',
		botVerification: '0.9 v3, 23% AdBlock, CEF Robot',
		secretInjection: 'Yab sign_in (confirm)*',
		remoteAccess: 'Local Unix socket only',
		fileIsolation: '5/5 S1, 0 CDP tab leak',
		summary: 'Apache-2.0 open-source macOS browser (0.58.0, embedded CEF 158.0.8127.89 [UA .36] + WebKit, 98.0 MB daemon / 322.0 MB 1-tab phys_footprint, 73.6 Speedometer 3.1, 44/100 security, 63/100 privacy) sweeping 35/35 on zero-schema Yab Exec CLI (18.37 s, 347 tokens) and Yab MCP (18.92 s) plus 20/20 on S0 to S3 with zero /json/list personal-tab exposure and native blind sign_in(tab) / autofill(tab) tools.',
		tradeoff: 'Public Stable download and appcast.json remain frozen on 0.51.0 (CEF 156.0.8078.48, missing 737+ fixes and wild KEV CVE-2026-125350), even 0.58.0 misses 229 to 230 fixes (21 to 22 Critical) with no CEF patch schedule (#341), SHA-1 CEF tarball checks, and no Safe Browsing, partial CEF MV3 skips 1Password, and GUI launches send a non-opt-out POST /api/invites/stamp with your Mac account first name.*',
		color: 'var(--browser-yab)'
	},
	{
		id: 'chromium',
		name: 'Chromium',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (BSD-3-Clause)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '11.65 s 7-task, 211 ms start',
		botVerification: '5/5 T5, 0.9 v3',
		secretInjection: 'Cookies / profile',
		summary: 'Upstream Blink 160 snapshot passing 35/35 on local CDP (11.65 s), 140/140 in Stage 3 launched drivers, and 36/42 in BrowserSkill Local (55/100 privacy).',
		tradeoff: 'Unsigned development snapshot with no Safe Browsing keys and no auto-updater, scoring 46/100 on security.',
		color: 'var(--browser-chromium)'
	},
	{
		id: 'ardia',
		name: 'Ardia',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (GPL-3.0)',
		interfaces: ['CDP', 'Extension', 'CLI', 'MCP'],
		fastLatency: '11.45 s MCP / 13.54 s CDP',
		botVerification: '5/5 T5 BSK*, EFF strong, randomised FP',
		secretInjection: 'Cookies / profile',
		summary: 'Open-source GPUI Chromium 158.0.8127.107 browser (Helium base, 86/100 privacy, 68/100 security) sweeping 35/35 on native Ardia MCP (11.45 s via browser_repl, 329 response plus 379 schema tokens) and Ardia CLI 0.8.0 (12.44 s) on 0.2.51-nightly.5, after 0.2.51-nightly.3 swept BrowserSkill MCP (11.39 s), BrowserSkill CLI (11.70 s), Playwright CDP (13.54 s), and 40/40 core with 32/42 features in BSK Local (C09, C11, and C12 misses traced to the route or fixture), with 133.5 ms S1 warm auth (1,010.8 ms on 0.2.49).',
		tradeoff: 'Inherits Helium\'s Safe-Browsing-free ungoogled-chromium base (68/100 security), requires ARDIA_DATA_DIR for isolated profiles, ran T5 in a normal session under unpacked BSK Local (fresh incognito unmeasured), hung on virtual CTAP2 passkeys after the S2 decoy runs (5/5 password + TOTP in 928.9 ms), and took about 400 ms per loopback fixture navigation (Chrome under 1 ms).*',
		color: 'var(--browser-ardia)'
	},
	{
		id: 'zen',
		name: 'Zen',
		...ossLocalBrowser,
		pricingCost: 'Free OSS (MPL-2.0)',
		interfaces: ['BiDi'],
		fastLatency: '12.42 s 7-task (31/35*)',
		botVerification: 'Gecko BiDi, 88/100 sec',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback BiDi only',
		summary: 'Firefox-based Gecko 161 browser speaking native W3C WebDriver BiDi without geckodriver (31/35 in 12.42 s), scoring 88/100 on security and 84/100 on privacy.',
		tradeoff: 'No CDP or MV3 BrowserSkill extension and 4 T2a redirect misses.*',
		color: 'var(--browser-zen)'
	},
	{
		id: 'aside',
		name: 'Aside',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'MCP', 'CLI', 'Extension'],
		fastLatency: '12.40 s CDP / 13.43 s MCP',
		tokenDiet: '552 REPL / 734+2,390 MCP',
		botVerification: '5/5 T5 BSK*, Normal, 0.9 v3',
		secretInjection: 'Aside Vault (exec)*',
		fileIsolation: '5/5 S1, 3/3 BSK C08 & C09',
		summary: 'AI Chromium 159 browser with Aside Vault 2.26.1205.915 and native CLI, MCP, and subagent tools, sweeping 35/35 on CDP (12.40 s), Aside MCP (13.43 s), Aside REPL (14.42 s), and BSK CLI/MCP (13.39 s / 12.79 s), 21/21 on aside exec (34.30 s), 40/40 core and 33/42 coverage in BSK Local, and 20/20 on S0 to S3.',
		tradeoff: 'Closed source with no public MDM docs (72/100 security), allows trackers by default (47/100 privacy), and documents its blind passwordManager API for signed-in non-incognito Aside Agent sessions (probed absent in incognito repl and signed-out CDP, signed-in autofill unexercised).*',
		color: 'var(--browser-aside)'
	},
	{
		id: 'ego-lite',
		name: 'Ego Lite',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '11.96 s 7-task, 200 ms start',
		botVerification: '5/5 T5, allows trackers',
		secretInjection: 'Cookies / profile',
		summary: 'Agent-first Chromium passing 35/35 on local CDP (11.96 s), 36/42 in BrowserSkill Local, and 307/308 first-try model-driven tasks.',
		tradeoff: 'Symlinks agent skills on launch, failed S1 authenticated cookie restoration (0/5) when copying --user-data-dir alone into a fresh HOME, blocks no trackers, and scores 45/100 security and 32/100 privacy.',
		color: 'var(--browser-ego-lite)'
	},
	{
		id: 'chrome',
		name: 'Chrome',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '11.96 s 7-task, 540 ms start',
		botVerification: '4/5 T5, allows trackers',
		secretInjection: 'Cookies / profile',
		summary: 'Reference Chromium build (91/100 security) with universal driver compatibility, passing 302/308 first-try model tasks and every local driver suite.',
		tradeoff: 'Caused 6 of 7 Stage 2b model failures, blocks unpacked extensions on M158, and scores 41/100 on privacy.',
		color: 'var(--browser-chrome)'
	},
	{
		id: 'edge',
		name: 'Edge',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '11.64 s 7-task, 259 ms start',
		botVerification: '4/5 T5, 0.9 v3',
		secretInjection: 'Cookies / profile',
		summary: 'Enterprise-ready Chromium with SmartScreen and rich MDM controls (96/100 security), passing 35/35 on local CDP (11.64 s) and both BrowserSkill transports.',
		tradeoff: 'Scores 37/100 on privacy (allows ad trackers, Copilot sidebar) and hit post-run helper-drain holds in Stage 4 supervisor runs.*',
		color: 'var(--browser-edge)'
	},
	{
		id: 'comet',
		name: 'Comet',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '11.86 s 7-task, 233 ms start',
		botVerification: '5/5 T5, blocks trackers',
		secretInjection: '1Password partner*',
		summary: "Perplexitys assistant Chromium and official 1Password agentic autofill partner, passing 40/40 in Stage 1 and 35/35 on local CDP.",
		tradeoff: 'Trails on Chromium 157 (63/100 security) and sends active tab context to its assistant (38/100 privacy).',
		color: 'var(--browser-comet)'
	},
	{
		id: 'opera',
		name: 'Opera',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '2.43 s/task, 2.50 s stop',
		botVerification: '4/5 T5, 11 incomplete checks',
		secretInjection: 'Cookies / profile',
		summary: 'Consumer Chromium browser passing 42/42 capability on Playwright library (2.43 s median task) and working across launched drivers.',
		tradeoff: 'Takes 2.5 s to close, scores 60/100 on security, and finishes last on privacy (25/100).',
		color: 'var(--browser-opera)'
	},
	{
		id: 'vivaldi',
		name: 'Vivaldi',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '229 ms start, 208 ms S2 auth',
		botVerification: 'Robot flagged (DevTools MCP)',
		secretInjection: 'Cookies / profile',
		summary: 'Customisable Chromium browser with strong admin policies (71/100 security, 58/100 privacy), scoring 23/42 on DevTools MCP and 20/20 on S0-S3 via lazy per-page CDP.',
		tradeoff: 'Chromium 156 ESR base, unattached <webview> UI targets stall Playwright connectOverCDP(), and its macOS pop-up rejected paste.*',
		color: 'var(--browser-vivaldi)'
	},
	{
		id: 'safari',
		name: 'Safari',
		...propLocalBrowser,
		pricingCost: 'Bundled (macOS)',
		interfaces: ['WebDriver'],
		fastLatency: '12.85 s 7-task, 626 ms start',
		tokenDiet: '862 est out (W3C bytes/4)*',
		botVerification: 'Robot flagged (safaridriver)',
		secretInjection: 'Origin-locked CLI',
		remoteAccess: 'Loopback safaridriver',
		takeoverMobile: 'Native desktop*',
		fileIsolation: 'Fresh session (C09 iso unsupported)*',
		testedStatus: 'Measured',
		summary: "Apples bundled WebKit 27.2 browser (92/100 security, 77/100 privacy*), passing 35/35 in 12.85 s, 30/42 across C01 to C14, and 15/20 on S0 to S3 over safaridriver.",
		tradeoff: 'No CDP or BrowserSkill extension*, fresh safaridriver sessions redirected S1 to /login across 5/5 restarts, and C08 and C09 file I/O failed or lacked isolated capture.',
		color: 'var(--browser-webkit)'
	},
	{
		id: 'dia',
		name: 'Dia',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '12.26 s CDP, 96.3 ms S1',
		botVerification: 'Normal scan, 0.9 v3, allows ads',
		secretInjection: '1Password built-in*',
		testedStatus: 'Measured',
		summary: "The Browser Companys AI-native Chromium 158.0.8127.108 browser (1.60.1, 0 missing CVEs, 85/100 security, built-in 1Password desktop trust, 70.4 Speedometer 3.1), sweeping 35/35 on Playwright CDP (12.26 s), 21/21 on B1 to B7, and 20/20 on S0 to S3 (96.3 ms fastest S1 warm auth).",
		tradeoff: 'Scores 32/100 on privacy (allows ad trackers by default and documents proactive AI features that transmit page context) and omits the Chrome NativeMessagingHosts fallback path.*',
		color: 'var(--browser-dia)'
	},
	{
		id: 'ace',
		name: 'Ace',
		...propLocalBrowser,
		pricingCost: 'Free app (Proprietary)',
		interfaces: ['CDP', 'Extension'],
		fastLatency: '12.36 s CDP, 105.5 ms S1',
		botVerification: 'Normal scan, 0.9 v3, allows ads',
		secretInjection: 'Cookies / profile',
		testedStatus: 'Measured',
		summary: 'Proprietary AI Chromium browser (150.0.7928.0) sweeping 35/35 on Playwright CDP (12.36 s), 21/21 on B1 to B7, and 20/20 on S0 to S3 (105.5 ms S1 warm auth).',
		tradeoff: 'Ships on Chromium 150.0.7928.0 (eight major milestones behind Chrome 158 Stable, missing 2,274 Chrome security fixes including 103 Critical fixes and 3 active CISA KEV wild 0-days, 47.2 Speedometer 3.1, 43/100 security, and 29/100 privacy with 9 first-launch browser.ace.ai pings).',
		color: 'var(--browser-ace)'
	},
	{
		id: 'agent-browser',
		name: 'agent-browser',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'CDP', 'BiDi'],
		fastLatency: '14.17 s 7-task, 92.1 s agent',
		tokenDiet: '~2,000/task, 0 schema',
		botVerification: 'Robot flagged (visible CDP)',
		captchaHandling: 'Human handoff pause*',
		takeoverMobile: 'Streamed web URL',
		summary: 'Native Rust CLI and daemon over CDP/BiDi with compact @e1 snapshots, leading same-Mac model runs at 62/63 with retries on Brave.',
		tradeoff: 'Uploaded zero-byte files in Stage 3 remote checks and can spike tokens on unpruned heavy DOMs.',
		color: 'var(--driver-agent-browser)'
	},
	{
		id: 'playwright-mcp',
		name: 'Playwright MCP',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['MCP', 'Extension'],
		fastLatency: '17.46 s 7-task',
		tokenDiet: '~7,000/task + 6,072 schema',
		botVerification: 'Robot flagged (visible CDP)',
		summary: "Microsofts cross-engine MCP server and the only measured MCP to hit 42/42 capability on both WebKit and Firefox.",
		tradeoff: 'Loads 6,072 tool-definition tokens up front and failed Daily Mail on WebKit in Stage 4b.',
		color: 'var(--driver-playwright-mcp)'
	},
	{
		id: 'chrome-devtools-mcp',
		name: 'Chrome DevTools MCP',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['MCP', 'CLI'],
		fastLatency: '18.21 s 7-task',
		tokenDiet: '~9,200/task + 8,102 schema',
		botVerification: 'Robot flagged (visible CDP)',
		summary: "Googles official Puppeteer and DevTools MCP/CLI with performance traces, network inspection, and lazy per-page attachment.",
		tradeoff: '8,102 schema tokens, ~1.1 MB replies per run, telemetry on unless disabled, and no scroll tool.',
		color: 'var(--driver-chrome-devtools-mcp)'
	},
	{
		id: 'browsermcp',
		name: 'Browser MCP',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['MCP', 'Extension'],
		fastLatency: '15.23 s 7-task, 17.89 s full',
		tokenDiet: '7,520 out + 291 schema',
		summary: 'Chrome extension plus single-tool MCP server driving an open Chromium profile in 15.23 s with only 291 schema tokens.',
		tradeoff: 'Attaches directly to your active profile, sharing personal cookies and open tabs with the agent.',
		color: 'var(--driver-browsermcp)'
	},
	{
		id: 'mcp-chrome',
		name: 'Chrome MCP Server',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['MCP', 'Extension'],
		fastLatency: '15.51 s 7-task on Helium',
		tokenDiet: '8,881 out + 8,302 schema',
		summary: 'Extension-backed 27-tool MCP server passing 35/35 first try on Helium 0.22.5.1 in 15.51 s.',
		tradeoff: 'Carries 8,302 schema tokens, cannot open a blank tab, and signed Chrome 158 ignored unpacked load flags.',
		color: 'var(--driver-mcp-chrome)'
	},
	{
		id: 'opencode-browse',
		name: 'OpenCode Browse',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI', 'Extension'],
		fastLatency: '14.42 s 7-task, 17.35 s full',
		tokenDiet: 'Minimal CLI stdout',
		summary: "OpenCodes MV3 extension, loopback relay, and CLI driving Chrome at 35/35 first try in 14.42 s.",
		tradeoff: 'Bound to its custom extension relay rather than exposing a standard MCP server.',
		color: 'var(--driver-opencode-browse)'
	},
	{
		id: 'pinchtab',
		name: 'PinchTab',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI', 'REST API', 'CDP'],
		fastLatency: '15.89 s 7-task, 2.13 s open',
		tokenDiet: '5,744 out / 0 schema',
		botVerification: 'Standard CDP',
		summary: 'Go HTTP/CLI orchestrator over CDP passing 35/35 on Chrome with 5,744 driver tokens.',
		tradeoff: 'server stop SIGKILLs Chrome host-wide by command-line match, and warm opens take 2.13 s.',
		color: 'var(--driver-pinchtab)'
	},
	{
		id: 'vibium',
		name: 'Vibium',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'MCP', 'BiDi'],
		fastLatency: '14.64 s 7-task, 17.25 s full',
		tokenDiet: '3,830 out / BiDi CLI',
		botVerification: 'WebDriver BiDi flags',
		summary: 'Go CLI and MCP speaking W3C WebDriver BiDi, passing 35/35 in 14.64 s.',
		tradeoff: 'vibium install strips macOS quarantine attributes, so testing used connect mode via chromedriver.',
		color: 'var(--driver-vibium)'
	},
	{
		id: 'agent-chrome',
		name: 'agent-chrome',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CDP'],
		fastLatency: '15.19 s 7-task, ~20 ms tab',
		tokenDiet: 'Transport only (CDP)',
		botVerification: 'Standard CDP',
		summary: 'Focus-safe local Python CDP proxy with isolated profile management, passing 35/35 in 15.19 s.',
		tradeoff: 'Listens unauthenticated on loopback and provides transport only with no snapshot CLI of its own.',
		color: 'var(--driver-agent-chrome)'
	},
	{
		id: 'stagehand-browse',
		name: 'Stagehand browse CLI',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI'],
		fastLatency: '20.92 s 7-task, 27.66 s full',
		tokenDiet: 'High (up to 365k spike)',
		botVerification: 'Standard CDP',
		summary: "Browserbases standalone browse CLI run offline against local Chrome at zero cloud spend, passing 35/35.",
		tradeoff: 'Hit a 1.4 MB (365k-token) snapshot spike on heavy DOMs, and --force can kill Chrome host-wide.',
		color: 'var(--driver-stagehand-browse)'
	},
	{
		id: 'playwright-cli',
		name: 'Playwright CLI',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI'],
		fastLatency: '49.64 s 7-task',
		tokenDiet: '90,828 out / 0 schema',
		botVerification: 'Standard CDP',
		summary: "Microsofts CLI + Skills package attaching to Chrome over CDP and passing 35/35 first try.",
		tradeoff: 'Per-call process spawns and 500 ms settle waits pushed runs to 49.64 s and 90.8k tokens.',
		color: 'var(--driver-playwright-cli)'
	},
	{
		id: 'ardia-cli',
		name: 'Ardia CLI & MCP',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['CLI', 'MCP'],
		fastLatency: '11.45 s MCP / 12.44 s CLI',
		tokenDiet: '8,596 CLI / 329+379 MCP',
		fileIsolation: 'Local I/O + ARDIA_DATA_DIR',
		summary: "Ardia's Command Line 0.8.0 plugin, with a native CLI and a two-tool stdio MCP server (ardia mcp: browser_repl and browser_act), driving Ardia 0.2.51-nightly.5 over --port DevTools across 35/35 in 12.44 s on CLI text output (67 ms warm open vs 575 ms on nightly.3) and 11.45 s on MCP browser_repl (329 response plus 379 schema tokens); CLI 0.7.0 over the native control socket passed 35/35 in 20.60 s on nightly.3.",
		tradeoff: 'Works exclusively with Ardia, the native control socket needs a GUI consent click, and the one-command-per-call browser_act lane returned 8,262 tokens (on nightly.3, the first, unscored run from a copied 0.2.49 profile passed 4/7; the next five passed 35/35).',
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
		fastLatency: '13.43 s MCP / 14.42 s REPL',
		tokenDiet: '552 REPL / 734+2,390 MCP',
		botVerification: 'Inherits Aside 2.0',
		captchaHandling: 'Real browser profile*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback daemon',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Dedicated agent profile',
		testedStatus: 'Measured',
		summary: "Aside 2.0s bundled CLI (1.26.1126.1735) exposing a 4-tool stdio MCP server (35/35 in 13.43 s on an empty agent profile, 734 response tokens plus 2,390 schema tokens) and a zero-schema incognito Playwright-style REPL CLI (35/35 in 14.42 s, 552 stdout tokens).",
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
		fastLatency: '16.47 s MCP / 16.80 s CLI',
		tokenDiet: '15,521 CLI / 15,259+7,906 MCP',
		botVerification: 'Inherits Cra 0.1.67',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Cookies / profile',
		remoteAccess: '0700 Unix socket',
		takeoverMobile: 'Native Cmd+. pill',
		fileIsolation: 'Upload, dl, PDF & clean=true',
		testedStatus: 'Measured',
		summary: "Cra 0.1.67s built-in 34-tool stdio MCP bridge (Cra --mcp, 35/35 in 16.47 s, 25.4 ms background tab open) and zero-schema command line (Cra --cli --json, 35/35 in 16.80 s, 829-token cra skill), both completing every task with arbitrary page JS disabled (allowsScripts=false) and passing native file upload, windowless download, PDF export, and clean=true isolated windowless tabs.",
		tradeoff: 'macOS and Cra only, carries 7,906 default MCP schema tokens across 34 tools, and returns inline base64 JPEG bytes on MCP page_screenshot calls (50,281 wire tokens vs 15,521 file-backed CLI tokens).',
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
		fastLatency: '18.37 s CLI / 18.92 s MCP',
		tokenDiet: '347 CLI / 45,894+16,176 MCP',
		botVerification: 'Inherits Yab CEF (Robot)',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Yab sign_in (confirm)*',
		remoteAccess: 'Local Unix socket',
		takeoverMobile: 'Native handoff / ask',
		fileIsolation: '0 CDP tab leak + local I/O',
		testedStatus: 'Measured',
		summary: "Yab 0.58.0s zero-schema JavaScript-batch command line (yab exec --json, 35/35 in 18.37 s, 85 ms cold socket launch, 347 stdout tokens, 1,785-token yab skill) and 79-tool stdio MCP server (yab mcp, 35/35 in 18.92 s), including user-confirmed sign_in(tab), autofill(tab), and handoff tools.",
		tradeoff: 'macOS and Yab only, warm CEF tab opens take 742 to 762 ms, and Yab MCP loads 16,176 initial schema tokens across 79 tools plus 45,894 response tokens per seven-task battery.',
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
		fastLatency: 'Held (per-Space consent)*',
		tokenDiet: '4,598 schema (29 tools)*',
		botVerification: 'Inherits Crest 0.12.0*',
		captchaHandling: 'Real browser profile*',
		secretInjection: 'Crest Vault + JS off*',
		remoteAccess: 'Mach peer-verified socket',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Per-Space consent + form strip',
		testedStatus: 'On hold*',
		summary: "Crest 0.12.0s built-in 29-tool stdio MCP bridge (4,598 schema tokens / 18,392 B) with runs_scripts=false by default, read_page_text form-value stripping, and Mach LOCAL_PEERTOKEN peer signature verification over com.pauldavis.crest.sock.",
		tradeoff: 'Fails closed until a human explicitly approves the calling agent binary per Space in Crest Settings > Agents.*',
		color: 'var(--driver-crest-mcp)'
	},
	{
		id: 'browser-control',
		name: 'Browser Control',
		...ossExtensionDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI', 'CDP', 'Extension'],
		fastLatency: '34.92 s ext / 39.81 s CDP',
		tokenDiet: '10,454 out + 4,324 skill',
		summary: 'Local daemon driving Helium via native extension (34.92 s) or Chrome over CDP (39.81 s), passing 35/35 in both modes.',
		tradeoff: '2x to 3x slower than Playwright CDP or Browser MCP on login and ad-heavy news pages.',
		color: 'var(--driver-browser-control-extension)'
	},
	{
		id: 'chrome-devtools-axi',
		name: 'Chrome DevTools AXI',
		...ossLaunchedDriver,
		pricingCost: 'Free OSS (MIT)',
		interfaces: ['CLI'],
		fastLatency: '89.85 s 7-task',
		tokenDiet: 'Compact AXI text',
		botVerification: 'Standard CDP',
		summary: 'Agent-oriented CLI wrapper over Chrome DevTools MCP that reached 35/35 on its fourth harness revision.',
		tradeoff: 'Slowest measured local driver at 89.85 s task time (107.1 s whole battery).'
	},
	{
		id: 'playwright',
		name: 'Playwright library',
		...ossLibrary,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '11.64 s 7-task, 2.39 s/task',
		tokenDiet: '12-14/task (427 agent med)',
		botVerification: 'Robot flagged (BrowserScan)',
		captchaHandling: 'None*',
		summary: 'Cross-engine JS/Python library sweeping 42/42 capability across seven browsers and leading raw scripted speed.',
		tradeoff: 'Standard CDP launches trip BrowserScan and Sannysoft WebDriver detections without stealth patches.',
		color: 'var(--driver-playwright-cdp)'
	},
	{
		id: 'puppeteer',
		name: 'Puppeteer',
		...ossLibrary,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['SDK', 'CDP', 'BiDi'],
		fastLatency: '12.88 s 7-task, 15.16 s full',
		tokenDiet: '3,344 out / 0 schema',
		botVerification: 'Standard CDP / BiDi',
		captchaHandling: 'None*',
		summary: "Googles Node CDP and BiDi library passing 35/35 in 12.88 s.",
		tradeoff: 'Chromium and Firefox only, with no built-in semantic @ref snapshot format for LLMs.',
		color: 'var(--driver-puppeteer)'
	},
	{
		id: 'patchright',
		name: 'Patchright',
		...ossLibrary,
		pricingCost: 'Free OSS (Apache-2.0)',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '12.15 s 7-task, 14.53 s full',
		tokenDiet: '3,476 out / 0 schema',
		botVerification: 'Patched Runtime.enable leak',
		captchaHandling: 'Stealth patch only*',
		summary: 'Drop-in Playwright fork patching CDP Runtime.enable leaks, passing 35/35 in 12.15 s on 3,476 tokens.',
		tradeoff: 'Chromium only, and binary/protocol patches can trail upstream Playwright releases.',
		color: 'var(--driver-patchright)'
	},
	{
		id: 'zendriver',
		name: 'Zendriver',
		...ossLibrary,
		pricingCost: 'Free OSS (AGPL-3.0)',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '12.59 s 7-task, 14.98 s full',
		tokenDiet: '4,499 out / 0 schema',
		botVerification: 'Direct CDP (no WebDriver)',
		captchaHandling: 'Stealth patch only*',
		summary: 'Async Python CDP successor to Nodriver with zero WebDriver binary, passing 35/35 in 12.59 s.',
		tradeoff: 'AGPL-3.0 copyleft licence, Python only, and disables Chrome site isolation by default.',
		color: 'var(--driver-zendriver)'
	},
	{
		id: 'scrapling',
		name: 'Scrapling',
		...ossLibrary,
		pricingCost: 'Free OSS (BSD-3-Clause)',
		interfaces: ['SDK'],
		fastLatency: '13.93 s 7-task, 16.26 s full',
		tokenDiet: '3,400 out / 0 schema',
		botVerification: 'Patchright StealthySession',
		captchaHandling: 'Stealth patch only*',
		summary: 'Python scraping toolkit whose Patchright-backed StealthySession passed 35/35 in 13.93 s.',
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
		fastLatency: '167.0 s model-driven med',
		tokenDiet: '648 med driver tokens',
		botVerification: 'Standard CDP',
		captchaHandling: 'None*',
		secretInjection: 'Cookies / profile',
		remoteAccess: 'Loopback only',
		takeoverMobile: 'None',
		fileIsolation: 'Local I/O + 0700 profile',
		testedStatus: 'Measured',
		summary: '122k-star Python browser agent driving local Chromium over CDP with compact 648-token driver state.',
		tradeoff: 'Scored 36/63 strict (54/63 with retries) at 167.0 s median and executes LLM-written Python in a live REPL.',
		color: 'var(--driver-browser-use)'
	},
	{
		id: 'stagehand-sdk',
		name: 'Stagehand SDK',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT) + LLM ($0 or $14.50/100*)',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['SDK', 'CDP'],
		fastLatency: '65.99 s Sol / 257.93 s Qwen',
		tokenDiet: '59,172 Sol / 64,784 Qwen in',
		botVerification: 'Unprobed (headless CDP)*',
		captchaHandling: 'None*',
		secretInjection: 'LLM-blind %var%*',
		remoteAccess: 'Loopback (or Browserbase*)',
		takeoverMobile: 'None*',
		fileIsolation: 'Local 0700 profile (I/O unprobed)*',
		testedStatus: 'Measured',
		summary: "Browserbases TypeScript SDK (v3.7.4) passing 25/35 with GPT 6.2 Sol at low effort (65.99 s, $14.50/100 modelled*) and 18/35 with zero-spend local Qwen3.8 Flash Next (257.93 s).",
		tradeoff: 'SDK-wide battery totals reached 59,172 to 64,784 median prompt tokens across seven tasks, and strict selfHeal=false missed T2c and T3 on Sol (and multi-step T4 timeouts on Qwen).',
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
		fastLatency: '34.30 s autonomous 7-task',
		tokenDiet: 'Unreported (--json)*',
		botVerification: 'Inherits Aside 2.0',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'Aside Vault (exec)*',
		remoteAccess: 'Loopback daemon',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Dedicated agent profile',
		testedStatus: 'Measured',
		summary: "Aside 2.0s built-in autonomous subagent loop (aside exec), sweeping 21/21 across 3 measured seven-task runs (34.30 s median, 32.56 to 40.00 s) on an empty dedicated agent profile (bundled Aside Vault passwordManager is documented for signed-in non-incognito sessions and unexercised in this signed-out battery*).",
		tradeoff: 'aside exec --json omits provider token usage and cost telemetry*, and --incognito without --profile requires a pre-opened incognito window.',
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
		fastLatency: 'Slow vision+LLM loop',
		tokenDiet: 'High (screenshots + DOM)',
		botVerification: 'Standard CDP',
		captchaHandling: 'Built-in paid solver*',
		secretInjection: '1Password LLM-blind*',
		remoteAccess: 'Container / REST port',
		takeoverMobile: 'View only',
		fileIsolation: 'Upload/dl + local/Docker',
		testedStatus: 'Measured',
		summary: 'Vision + LLM workflow agent with self-hosted or cloud execution and documented Bitwarden/1Password credential support.',
		tradeoff: 'Passed only 20/35 on Sol, 15/35 on Sonnet 5.5, and 3/35 on local Qwen3.8 Flash in Stage 4b.'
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
		tokenDiet: '564 tree tok + PNG',
		botVerification: 'OS native input',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Loopback only',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'OS desktop scope',
		testedStatus: 'Measured',
		summary: 'Rust macOS accessibility-tree CLI passing 5/5 synthetic desktop runs with zero retries.',
		tradeoff: 'OS-wide Accessibility scope with no approval prompts, and background mode refused pop-up menu picks.'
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
		tokenDiet: '2,112 tree tok + PNG',
		botVerification: 'OS native input',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Loopback only',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'OS desktop scope',
		testedStatus: 'Measured',
		summary: 'macOS screenshot and accessibility CLI/MCP reading window trees in 66 ms and passing 5/5 synthetic desktop runs.',
		tradeoff: 'macOS only, 3.7x larger tree output than agent-desktop, and needed 1 retry on 4 of 6 runs.'
	},
	{
		id: 'cua-driver',
		name: 'Cua Driver',
		pricingTier: 'free-oss',
		pricingCost: 'Free OSS (MIT)',
		location: 'local',
		category: 'agent-desktop',
		interfaces: ['CLI', 'MCP', 'SDK'],
		fastLatency: 'Held (manifest gate)*',
		tokenDiet: 'Screenshot + a11y*',
		botVerification: 'OS native input',
		captchaHandling: 'Human handoff pause*',
		secretInjection: 'None',
		remoteAccess: 'Loopback / VM sandbox*',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'Manifest-bounded OS apps',
		testedStatus: 'On hold*',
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
		fastLatency: '38 ms win, 57 ms shot, 17.75 s Chrome',
		tokenDiet: '18.6k Chrome / 967 desk tok (+4.6k MCP)',
		botVerification: 'Real browser + OS input',
		captchaHandling: 'Real browser profile*',
		secretInjection: 'Keychain vault (--secret)*',
		remoteAccess: 'Loopback WS + Unix sock',
		takeoverMobile: 'Native desktop',
		fileIsolation: 'OS desktop + 28 ext perms',
		testedStatus: 'Measured',
		summary: 'Notarised macOS desktop bridge and Chrome MV3 extension passing 5/5 desktop runs including pop-up menu picks, 34/35 active-tab Chrome tasks, 5/5 auth-loss, and 11/12 DOM friction.',
		tradeoff: 'Elastic-2.0, 28 Chrome permissions with 2.2 MB MAIN-world scripts, macos_tree leaks the Apple menu bar, WS fallback aborts waits on connectNative retries, and plain type logs plaintext passwords to daemon.log.'
	}
];
