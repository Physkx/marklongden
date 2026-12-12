import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
import type { RouteId } from '$app/types';
import type { labels } from '#lib/components/benchmarks/labels.js';

export const agentBrowsersPublished = '2026-12-03';
export const agentBrowsersModified = '2026-12-12';
export const agentBrowsersMarkdownPath = '/benchmarks/agent-browsers.md';

export type AgentBrowsersRouteId =
	| 'summary'
	| 'drivers'
	| 'memory'
	| 'models'
	| 'scripting'
	| 'security'
	| 'signed-in'
	| 'cloud-apis'
	| 'controls'
	| 'data';

export type AgentBrowsersPath = Extract<
	RouteId,
	| '/benchmarks/agent-browsers'
	| '/benchmarks/agent-browsers/drivers'
	| '/benchmarks/agent-browsers/memory'
	| '/benchmarks/agent-browsers/models'
	| '/benchmarks/agent-browsers/scripting'
	| '/benchmarks/agent-browsers/security'
	| '/benchmarks/agent-browsers/signed-in'
	| '/benchmarks/agent-browsers/cloud-apis'
	| '/benchmarks/agent-browsers/controls'
	| '/benchmarks/agent-browsers/data'
>;

export type AgentBrowsersTabLabelKey = Exclude<keyof typeof labels.tabs, 'label'>;

export type AgentBrowsersSection = {
	readonly id: string;
	readonly name: string;
	readonly description: string;
};

export type AgentBrowsersRoute = {
	readonly id: AgentBrowsersRouteId;
	readonly path: AgentBrowsersPath;
	readonly tabLabelKey: AgentBrowsersTabLabelKey;
	readonly seoTitle: string;
	readonly seoDescription: string;
	readonly h1: string;
	readonly heroSummary: string;
	readonly sections: readonly AgentBrowsersSection[];
};

export const agentBrowsersRoutes: readonly AgentBrowsersRoute[] = [
	{
		id: 'summary',
		path: '/benchmarks/agent-browsers',
		tabLabelKey: 'summary',
		seoTitle: agentBrowsersCopy.seo.title,
		seoDescription: agentBrowsersCopy.seo.description,
		h1: agentBrowsersCopy.hero.title,
		heroSummary: agentBrowsersCopy.hero.summary,
		sections: [
			{
				id: 'use-case-picks',
				name: 'Quick picks by workload',
				description:
					'Recommended browser, driver, 1Password setup, cloud microVM, extraction API, and LLM model by agent use case.'
			},
			{
				id: 'tier-overall-browser',
				name: 'Best Browsers to give your AI Agent',
				description:
					'S-to-D tier ranking of 18 local macOS browsers and 5 cloud browsers across speed, reliability, security, privacy, and signed-in persistence.'
			},
			{
				id: 'summary-recommendations',
				name: 'Recommendations',
				description:
					'Direct browser, local driver, remote co-piloting, and model picks from the macOS benchmark runs.'
			},
			{
				id: 'faq',
				name: 'Frequently asked questions',
				description:
					'Direct answers on coding-agent browsers, MCP token overhead, 1Password secret safety, idle and peak RAM, Chrome ad failures, and Chromium CVE gaps.'
			}
		]
	},
	{
		id: 'drivers',
		path: '/benchmarks/agent-browsers/drivers',
		tabLabelKey: 'drivers',
		seoTitle: 'Best Browser Drivers & MCPs for AI Agents: 33 Tested',
		seoDescription:
			'33 browser drivers, CLIs and MCPs tested on macOS. Playwright CDP leads at 11.64 s, BrowserSkill MCP cuts replies 15x to 28x, and agent-browser hit 62/63.',
		h1: 'Browser Drivers and MCP Servers Compared',
		heroSummary:
			'How do 33 browser drivers, MCP servers, extensions and macOS desktop tools compare on speed, token overhead and reliability?',
		sections: [
			{
				id: 'tier-local-drivers',
				name: 'Fastest and Most Reliable Browser Drivers and MCPs',
				description:
					'S-to-D tier ranking of browser libraries, CLIs, and MCP servers on task speed and completion rate.'
			},
			{
				id: 'tier-token-diet',
				name: 'Most Token-Efficient Drivers and MCPs for Browsers',
				description:
					'S-to-D tier ranking of drivers by response and tool-schema token consumption across seven tasks.'
			},
			{
				id: 'stage-3',
				name: 'Drivers compared',
				description:
					'Playwright CDP, agent-browser, Playwright MCP, Chrome DevTools MCP, and BrowserSkill CLI vs MCP compared across browsers.'
			},
			{
				id: 'stage-3b',
				name: 'More drivers on the same Mac',
				description:
					'Thirty-four local automation routes benchmarked on speed versus output token size.'
			},
			{
				id: 'helium-extensions',
				name: 'Extension drivers on Helium',
				description:
					'Chrome MCP Server and Browser Control extension benchmarked on unpacked-extension Helium.'
			},
			{
				id: 'desktop-tools',
				name: 'Desktop control tools',
				description:
					'Interceptor, Peekaboo, and agent-desktop compared driving native macOS window controls.'
			}
		]
	},
	{
		id: 'memory',
		path: '/benchmarks/agent-browsers/memory',
		tabLabelKey: 'memory',
		seoTitle: 'AI Agent Browser RAM Benchmarks: Idle & Peak Memory',
		seoDescription:
			'Idle and peak RAM for 18 macOS browsers and drivers. Cra idles at 627 MB, Zen uses 2,983 MB, Helium peaks at 2,048.3 MB, and Opera hits 9,183.1 MB.',
		h1: 'Browser and Driver RAM Benchmarks',
		heroSummary:
			'How much RAM do 18 browsers and their local drivers use at idle and under peak agent load?',
		sections: [
			{
				id: 'memory',
				name: 'Memory use',
				description:
					'Idle physical footprint, multi-process RSS, and peak memory under scripted and model-driven runs across 18 browsers and local drivers.'
			}
		]
	},
	{
		id: 'models',
		path: '/benchmarks/agent-browsers/models',
		tabLabelKey: 'models',
		seoTitle: 'Best LLM Models for AI Browser Automation: 10 Tested',
		seoDescription:
			'10 models tested driving browsers. Claude Sonnet 5.5 swept 105/105 first try in 91.3 s at $2/$10 per million tokens, ahead of Opus 5.5 and GPT 6.1 Terra.',
		h1: 'Best LLM Models for Driving a Browser',
		heroSummary:
			'Claude Sonnet 5.5 leads browser automation on speed, pass rate and price, with GPT 6.1 Terra and Claude Opus 5.5 close behind.',
		sections: [
			{
				id: 'tier-models',
				name: 'Best Models to Drive your Browser',
				description:
					'S-to-C tier ranking of frontier models driving browsers on capability, wall-clock speed, and token cost.'
			},
			{
				id: 'stage-2b',
				name: 'Model-driven confirmation',
				description:
					'Five-repeat confirmation, three-repeat Cra, Brave, and GPT 6.1 Terra follow-up, and BrowserSkill MCP sweep results across coding-agent harnesses.'
			},
			{
				id: 'stage-4b',
				name: 'Agents on the same Mac',
				description:
					'Model-by-driver matrix when browser, driver, and coding agent share a single Apple M6 Mac mini.'
			},
			{
				id: 'stage-2a',
				name: 'Nine-browser agent screening',
				description:
					'Initial nine-browser screening across Claude Opus 5.5, GPT 6.2 Astra, and Gemini 4 Neon.'
			}
		]
	},
	{
		id: 'scripting',
		path: '/benchmarks/agent-browsers/scripting',
		tabLabelKey: 'scripting',
		seoTitle: '18 Browsers Benchmarked: Speed, PDF Text & DOM Edge Cases',
		seoDescription:
			'18 macOS browsers tested without an LLM on 35 core tasks and 42 feature checks: popups, iframes, uploads, PDF text extraction and ad-heavy page blocking.',
		h1: 'Scripted Core Tasks and Browser Feature Checks',
		heroSummary:
			'Without an LLM in the loop, how fast and cleanly do all 18 local browsers finish core workflows, PDFs and tricky DOM edge cases?',
		sections: [
			{
				id: 'stage-1',
				name: 'Scripted core tasks',
				description:
					'Deterministic seven-task core pass rates, timings, Cloudflare checks, and peak memory across all 18 local browsers.'
			},
			{
				id: 'stage-1b',
				name: 'Edge cases and browser features',
				description:
					'Forty-two feature checks covering popups, shadow DOM, frames, uploads, downloads, in-browser PDF text, and ad-blocker network cuts.'
			}
		]
	},
	{
		id: 'security',
		path: '/benchmarks/agent-browsers/security',
		tabLabelKey: 'security',
		seoTitle: 'AI Browser Security, Privacy & Chromium CVE Patch Gaps',
		seoDescription:
			'Security, privacy and Chromium CVE audits for 18 browsers. Brave leads security (97/100), Helium leads privacy (93/100), and Ace misses 2,274 fixes.',
		h1: 'AI Browser Security, Privacy and Patch Gaps',
		heroSummary:
			'Which browsers keep Chromium patched, enable Safe Browsing and stay quiet on launch, and which ship with missing CVEs or telemetry?',
		sections: [
			{
				id: 'tier-privacy',
				name: 'Most Private Browsers for AI Agents',
				description:
					'S-to-D privacy ranking across tracker blocking, first-launch outbound telemetry, fingerprint hygiene, and AI context isolation.'
			},
			{
				id: 'tier-security',
				name: 'Most Secure Browsers for AI Agents',
				description:
					'S-to-D security ranking across Chromium CVE currency, Safe Browsing, code signing, auto-updates, and agent and AI controls.'
			},
			{
				id: 'tier-stealth-privacy',
				name: 'Best Agent Browsers for Passing Bot Checks',
				description:
					'S-to-D ranking of browser and driver combinations on Cloudflare challenges, BrowserScan, Sannysoft, and WebRTC IP hygiene.'
			},
			{
				id: 'security',
				name: 'Security and privacy',
				description:
					'100-point security and privacy scorecards, empirical Chromium CVE patch gaps, wild 0-day exposure, and 10-second launch captures.'
			}
		]
	},
	{
		id: 'signed-in',
		path: '/benchmarks/agent-browsers/signed-in',
		tabLabelKey: 'signedIn',
		seoTitle: '1Password AI Agent Login, Signed-In Profiles & Handoff',
		seoDescription:
			'18 browsers tested on logins, 1Password blind autofill and secret leaks. 16/18 kept cookies across 5/5 restarts, and BrowserSkill refused 15/15 decoys.',
		h1: 'Signed-In Sessions, 1Password Autofill and Handoff',
		heroSummary:
			'Which browsers preserve logins across restarts, inject 1Password secrets without leaking them to the LLM, and block phishing decoys?',
		sections: [
			{
				id: 'tier-signed-in-copilot',
				name: 'Best Browsers for Signed-In Sessions and Human Takeover',
				description:
					'S-to-C ranking of local, remote-bridge, and cloud browsers for authenticated sessions, blind password vaults, and live takeover.'
			},
			{
				id: 'signed-in',
				name: 'Signed-in profiles, 1Password & blind secret injection, and handoff',
				description:
					'Profile persistence, 1Password desktop trust, snapshot password redaction, tab isolation, passkeys, and mid-task auth-loss recovery.'
			}
		]
	},
	{
		id: 'cloud-apis',
		path: '/benchmarks/agent-browsers/cloud-apis',
		tabLabelKey: 'cloudApis',
		seoTitle: 'Cloud Browsers, Agent SDKs & Web Extraction APIs Tested',
		seoDescription:
			'Kernel Cloud swept 35/35 in 44.82 s ($0.08/100 modelled), Aside 2.0 hit 21/21 in 34.30 s, Stagehand v3 scored 25/35, and Jina Reader swept 20/20 in 4.71 s.',
		h1: 'Cloud Browsers, Agent SDKs and Extraction APIs',
		heroSummary:
			'How do cloud microVMs, autonomous agent frameworks and read-only extraction APIs compare against local browsers on speed, pass rate and cost?',
		sections: [
			{
				id: 'cloud-apis',
				name: 'Cloud microVMs, Stagehand v3 SDK, and extraction APIs',
				description:
					'Kernel Cloud microVMs, Aside 2.0 subagent, Stagehand v3 SDK, Firecrawl, Jina Reader, and live 1Password vault injection compared.'
			}
		]
	},
	{
		id: 'controls',
		path: '/benchmarks/agent-browsers/controls',
		tabLabelKey: 'controls',
		seoTitle: 'AI Browser Benchmark Methodology, Setup & Speedometer 3.1',
		seoDescription:
			'Methodology, hardware setup, install sizes and Speedometer 3.1 across 18 macOS browsers on an Apple M6 Mac mini (32 GB RAM), led by Cra at 76.2 runs/min.',
		h1: 'Benchmark Methodology, Setup and Speedometer 3.1',
		heroSummary:
			'How the 18 browsers were configured and scored on one Apple M6 Mac mini, alongside install sizes, cold-start times and Speedometer 3.1.',
		sections: [
			{
				id: 'method',
				name: 'How I ran it',
				description:
					'Apple M6 Mac mini hardware environment, isolated profile controls, task suites, and strict versus capability scoring rules.'
			},
			{
				id: 'stage-0',
				name: 'Browser setup, install size, and Speedometer 3.1',
				description:
					'Disk install sizes, cold-start connection latency, 60-second idle memory, and Speedometer 3.1 runs per minute.'
			},
			{
				id: 'candidates',
				name: 'Eighteen browsers measured',
				description:
					'Tested browser versions, automation protocols, and blockers across all 18 macOS candidates.'
			},
			{
				id: 'next',
				name: 'What comes next',
				description:
					'Upcoming real-SaaS 2FA, prompt-injection, Docker container, Ubuntu 24.04, Windows 11, and Omarchy benchmark stages.'
			}
		]
	},
	{
		id: 'data',
		path: '/benchmarks/agent-browsers/data',
		tabLabelKey: 'machines',
		seoTitle: 'AI Browser & Driver Feature Matrix: Pricing, Speed & Bots',
		seoDescription:
			'Filterable comparison matrix and pairing data across AI browsers, MCPs, CLIs and cloud microVMs: pricing, latency, token diet, CAPTCHA and secret vaults.',
		h1: 'Browser and Driver Pairing Data and Feature Matrix',
		heroSummary:
			'Compare every scored browser-driver pairing and filter all measured solutions by pricing tier, execution location and category.',
		sections: [
			{
				id: 'stage-4',
				name: 'Every browser and driver pairing',
				description:
					'Strict and capability scores, startup latency, token overhead, bot detection, and privacy checks across browser-driver pairs.'
			},
			{
				id: 'features',
				name: 'Solutions and features',
				description:
					'Interactive filterable matrix of local browsers, MCPs, CLIs, and cloud browsers across pricing, latency, CAPTCHA, vaults, and takeover.'
			}
		]
	}
];

export const agentBrowsersRoot = agentBrowsersRoutes[0];

export const hashToSubroute: Readonly<Record<string, AgentBrowsersPath>> = {
	'panel-summary': '/benchmarks/agent-browsers',
	'use-case-picks': '/benchmarks/agent-browsers',
	'tier-overall-browser': '/benchmarks/agent-browsers',
	'tier-overall-browser-heading': '/benchmarks/agent-browsers',
	'summary-recommendations': '/benchmarks/agent-browsers',
	'summary-recommendations-heading': '/benchmarks/agent-browsers',
	'faq': '/benchmarks/agent-browsers',
	'panel-drivers': '/benchmarks/agent-browsers/drivers',
	'tier-local-drivers': '/benchmarks/agent-browsers/drivers',
	'tier-local-drivers-heading': '/benchmarks/agent-browsers/drivers',
	'tier-token-diet': '/benchmarks/agent-browsers/drivers',
	'tier-token-diet-heading': '/benchmarks/agent-browsers/drivers',
	'stage-3': '/benchmarks/agent-browsers/drivers',
	'stage-3-heading': '/benchmarks/agent-browsers/drivers',
	'chart-s3-drivers': '/benchmarks/agent-browsers/drivers',
	'chart-s3-cold': '/benchmarks/agent-browsers/drivers',
	'chart-s3-warm': '/benchmarks/agent-browsers/drivers',
	'chart-s3-shutdown': '/benchmarks/agent-browsers/drivers',
	'chart-s3-matrix': '/benchmarks/agent-browsers/drivers',
	'reason-1': '/benchmarks/agent-browsers/drivers',
	'reason-2': '/benchmarks/agent-browsers/drivers',
	'reason-3': '/benchmarks/agent-browsers/drivers',
	'reason-4': '/benchmarks/agent-browsers/drivers',
	'reason-5': '/benchmarks/agent-browsers/drivers',
	'chart-s3-bsk': '/benchmarks/agent-browsers/drivers',
	'chart-s3-bsk-mcp': '/benchmarks/agent-browsers/drivers',
	'chart-s3-bsk-replies': '/benchmarks/agent-browsers/drivers',
	'stage-3b': '/benchmarks/agent-browsers/drivers',
	'stage-3b-heading': '/benchmarks/agent-browsers/drivers',
	'chart-s3b-frontier': '/benchmarks/agent-browsers/drivers',
	'chart-s3b-drivers': '/benchmarks/agent-browsers/drivers',
	'helium-extensions': '/benchmarks/agent-browsers/drivers',
	'helium-extensions-heading': '/benchmarks/agent-browsers/drivers',
	'chart-ext-drivers': '/benchmarks/agent-browsers/drivers',
	'desktop-tools': '/benchmarks/agent-browsers/drivers',
	'desktop-tools-heading': '/benchmarks/agent-browsers/drivers',
	'chart-desktop-duel': '/benchmarks/agent-browsers/drivers',
	'panel-memory': '/benchmarks/agent-browsers/memory',
	'panel-browsers': '/benchmarks/agent-browsers/memory',
	'memory': '/benchmarks/agent-browsers/memory',
	'memory-heading': '/benchmarks/agent-browsers/memory',
	'memory-stage-0': '/benchmarks/agent-browsers/memory',
	'memory-stage-0-heading': '/benchmarks/agent-browsers/memory',
	'chart-summary-idle': '/benchmarks/agent-browsers/memory',
	'chart-s0-idle-rss': '/benchmarks/agent-browsers/memory',
	'chart-signed-in-idle-rss': '/benchmarks/agent-browsers/memory',
	'chart-settled-rss': '/benchmarks/agent-browsers/memory',
	'chart-settled-footprint': '/benchmarks/agent-browsers/memory',
	'table-memory-footprint': '/benchmarks/agent-browsers/memory',
	'table-memory-footprint-table': '/benchmarks/agent-browsers/memory',
	'memory-signed-in': '/benchmarks/agent-browsers/memory',
	'memory-signed-in-heading': '/benchmarks/agent-browsers/memory',
	'memory-stage-1': '/benchmarks/agent-browsers/memory',
	'memory-stage-1-heading': '/benchmarks/agent-browsers/memory',
	'chart-s1-peak-ram': '/benchmarks/agent-browsers/memory',
	'memory-stage-2a': '/benchmarks/agent-browsers/memory',
	'memory-stage-2a-heading': '/benchmarks/agent-browsers/memory',
	'memory-stage-2b': '/benchmarks/agent-browsers/memory',
	'memory-stage-2b-heading': '/benchmarks/agent-browsers/memory',
	'chart-s2b-peak-rss': '/benchmarks/agent-browsers/memory',
	'memory-stage-4b': '/benchmarks/agent-browsers/memory',
	'memory-stage-4b-heading': '/benchmarks/agent-browsers/memory',
	'memory-stage-3': '/benchmarks/agent-browsers/memory',
	'memory-stage-3-heading': '/benchmarks/agent-browsers/memory',
	'memory-stage-3b': '/benchmarks/agent-browsers/memory',
	'memory-stage-3b-heading': '/benchmarks/agent-browsers/memory',
	'memory-extensions': '/benchmarks/agent-browsers/memory',
	'memory-extensions-heading': '/benchmarks/agent-browsers/memory',
	'memory-desktop': '/benchmarks/agent-browsers/memory',
	'memory-desktop-heading': '/benchmarks/agent-browsers/memory',
	'memory-stage-4': '/benchmarks/agent-browsers/memory',
	'memory-stage-4-heading': '/benchmarks/agent-browsers/memory',
	'panel-models': '/benchmarks/agent-browsers/models',
	'tier-models': '/benchmarks/agent-browsers/models',
	'tier-models-heading': '/benchmarks/agent-browsers/models',
	'stage-2b': '/benchmarks/agent-browsers/models',
	'stage-2b-heading': '/benchmarks/agent-browsers/models',
	'chart-s2b-browsers': '/benchmarks/agent-browsers/models',
	'chart-s2b-routes': '/benchmarks/agent-browsers/models',
	'stage-4b': '/benchmarks/agent-browsers/models',
	'stage-4b-heading': '/benchmarks/agent-browsers/models',
	'chart-s4b-pass': '/benchmarks/agent-browsers/models',
	'chart-s4b-skyvern': '/benchmarks/agent-browsers/models',
	'stage-2a': '/benchmarks/agent-browsers/models',
	'stage-2a-heading': '/benchmarks/agent-browsers/models',
	'chart-s2a-task-sum': '/benchmarks/agent-browsers/models',
	'panel-scripting': '/benchmarks/agent-browsers/scripting',
	'stage-1': '/benchmarks/agent-browsers/scripting',
	'stage-1-heading': '/benchmarks/agent-browsers/scripting',
	'chart-s1-task-sum': '/benchmarks/agent-browsers/scripting',
	'stage-1b': '/benchmarks/agent-browsers/scripting',
	'stage-1b-heading': '/benchmarks/agent-browsers/scripting',
	'chart-s1b-coverage': '/benchmarks/agent-browsers/scripting',
	'chart-s1b-ad-responses': '/benchmarks/agent-browsers/scripting',
	'table-s1b-dom-friction': '/benchmarks/agent-browsers/scripting',
	'table-s1b-dom-friction-table': '/benchmarks/agent-browsers/scripting',
	'panel-security': '/benchmarks/agent-browsers/security',
	'tier-privacy': '/benchmarks/agent-browsers/security',
	'tier-privacy-heading': '/benchmarks/agent-browsers/security',
	'tier-security': '/benchmarks/agent-browsers/security',
	'tier-security-heading': '/benchmarks/agent-browsers/security',
	'tier-stealth-privacy': '/benchmarks/agent-browsers/security',
	'tier-stealth-privacy-heading': '/benchmarks/agent-browsers/security',
	'security': '/benchmarks/agent-browsers/security',
	'security-heading': '/benchmarks/agent-browsers/security',
	'chart-sec-score': '/benchmarks/agent-browsers/security',
	'table-sec-score': '/benchmarks/agent-browsers/security',
	'table-sec-score-table': '/benchmarks/agent-browsers/security',
	'table-priv-score': '/benchmarks/agent-browsers/security',
	'table-priv-score-table': '/benchmarks/agent-browsers/security',
	'table-sec-empirical': '/benchmarks/agent-browsers/security',
	'table-sec-empirical-table': '/benchmarks/agent-browsers/security',
	'panel-signed-in': '/benchmarks/agent-browsers/signed-in',
	'tier-signed-in-copilot': '/benchmarks/agent-browsers/signed-in',
	'tier-signed-in-copilot-heading': '/benchmarks/agent-browsers/signed-in',
	'signed-in': '/benchmarks/agent-browsers/signed-in',
	'signed-in-heading': '/benchmarks/agent-browsers/signed-in',
	'signed-in-auth-chart': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-1password': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-1password-table': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-s1d': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-s1d-table': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-s1d-routes': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-s1d-routes-table': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-controls': '/benchmarks/agent-browsers/signed-in',
	'table-signed-in-controls-table': '/benchmarks/agent-browsers/signed-in',
	'si-reason-1': '/benchmarks/agent-browsers/signed-in',
	'si-reason-2': '/benchmarks/agent-browsers/signed-in',
	'si-reason-3': '/benchmarks/agent-browsers/signed-in',
	'si-reason-4': '/benchmarks/agent-browsers/signed-in',
	'panel-cloud-apis': '/benchmarks/agent-browsers/cloud-apis',
	'cloud-apis': '/benchmarks/agent-browsers/cloud-apis',
	'cloud-apis-heading': '/benchmarks/agent-browsers/cloud-apis',
	'cloud-lanes-speed-chart': '/benchmarks/agent-browsers/cloud-apis',
	'cl-reason-1': '/benchmarks/agent-browsers/cloud-apis',
	'cl-reason-2': '/benchmarks/agent-browsers/cloud-apis',
	'cl-reason-3': '/benchmarks/agent-browsers/cloud-apis',
	'cl-reason-4': '/benchmarks/agent-browsers/cloud-apis',
	'cl-reason-5': '/benchmarks/agent-browsers/cloud-apis',
	'cl-reason-6': '/benchmarks/agent-browsers/cloud-apis',
	'panel-controls': '/benchmarks/agent-browsers/controls',
	'method': '/benchmarks/agent-browsers/controls',
	'method-heading': '/benchmarks/agent-browsers/controls',
	'stage-0': '/benchmarks/agent-browsers/controls',
	'stage-0-heading': '/benchmarks/agent-browsers/controls',
	'chart-s0-speedometer': '/benchmarks/agent-browsers/controls',
	'table-s0-speedometer': '/benchmarks/agent-browsers/controls',
	'table-s0-speedometer-table': '/benchmarks/agent-browsers/controls',
	'candidates': '/benchmarks/agent-browsers/controls',
	'candidates-heading': '/benchmarks/agent-browsers/controls',
	'next': '/benchmarks/agent-browsers/controls',
	'next-heading': '/benchmarks/agent-browsers/controls',
	'panel-machines': '/benchmarks/agent-browsers/data',
	'panel-features': '/benchmarks/agent-browsers/data',
	'stage-4': '/benchmarks/agent-browsers/data',
	'stage-4-heading': '/benchmarks/agent-browsers/data',
	'chart-s4-scored-pairs': '/benchmarks/agent-browsers/data',
	's4-reason-1': '/benchmarks/agent-browsers/data',
	'chart-s4-cold-start': '/benchmarks/agent-browsers/data',
	'features': '/benchmarks/agent-browsers/data',
	'features-heading': '/benchmarks/agent-browsers/data'
};
