import type { BrowserId, StageBase } from './agent-browsers.js';

export type ScoreCell = { readonly verified: number; readonly unresolved: number } | 'n/a';

export type SecurityCategoryId =
	| 'engine'
	| 'threats'
	| 'supply'
	| 'updates'
	| 'isolation'
	| 'agentControls'
	| 'signing';

export type PrivacyCategoryId =
	| 'trackers'
	| 'fingerprint'
	| 'aiPrivacy'
	| 'telemetry'
	| 'networkProxy'
	| 'profileScope';

export interface RubricCategory<Id extends string> {
	readonly id: Id;
	readonly name: string;
	readonly weight: number;
	readonly checks: string;
}

export interface RubricRow<Id extends string> {
	readonly browser: BrowserId;
	readonly cells: Readonly<Record<Id, ScoreCell>>;
	readonly supportedMin: number | null;
	readonly supportedMax: number | null;
}

export interface EmpiricalAuditRow {
	readonly browser: BrowserId;
	readonly detectedEngine: string;
	readonly missingSecurityFixes: number | null;
	readonly missingCriticalFixes: number | null;
	readonly missingCvesNote?: string;
	readonly exploitedInWildMissing: boolean;
	readonly missingWildCves: readonly string[];
	readonly wildNote?: string;
	readonly safeBrowsingState: string;
	readonly launchHosts10s: number | null;
	readonly directBypassEndpoints: number;
	readonly telemetrySummary: string;
}

export interface Security extends StageBase {
	readonly label: string;
	readonly rubricDate: string;
	readonly categories: readonly RubricCategory<SecurityCategoryId>[];
	readonly scorecard: readonly RubricRow<SecurityCategoryId>[];
	readonly privacyCategories: readonly RubricCategory<PrivacyCategoryId>[];
	readonly privacyScorecard: readonly RubricRow<PrivacyCategoryId>[];
	readonly empiricalAudit: readonly EmpiricalAuditRow[];
	readonly engineEvidence: readonly { readonly browser: BrowserId; readonly evidence: string }[];
	readonly observations: readonly string[];
}

const s = (verified: number): ScoreCell => ({ verified, unresolved: 0 });

export const security: Security = {
	id: 'security',
	title: 'Security and privacy',
	status: 'complete',
	question:
		'How well does each browser defend against exploits, phishing, and supply-chain tampering versus tracking, telemetry, and off-device data leaks when an agent drives it?',
	label: 'Completed split checklists',
	rubricDate: '2026-12-12',
	categories: [
		{
			id: 'engine',
			name: 'Engine & patch cadence',
			weight: 20,
			checks:
				'Current stable browser engine milestone, verified security backports, zero unpatched CISA KEV wild 0-days, and measured release lag behind upstream Chrome security releases (penalising lagging engine bases and forks without a timely patch record).'
		},
		{
			id: 'threats',
			name: 'Phishing & malware feeds',
			weight: 20,
			checks:
				'Active Safe Browsing or SmartScreen URL, malicious-download, and revoked-extension threat feeds enabled in runtime preferences out of the box (direct or via an anonymising proxy), Full marks need real-time checks; list-based or privacy-proxied Safe Browsing scores 13 to 18, builds without Safe Browsing but with default-on malware blocklists score 9 to 10, and builds relying only on macOS protection score 4.'
		},
		{
			id: 'supply',
			name: 'Extension & component trust',
			weight: 15,
			checks:
				'Supported MV3 extension sandboxing, first-party store and CRLSet signing, and native content blocking, penalising re-enabled Manifest V2 support, bundled extension forks outside store signing, and revocation feeds missing upstream key blocklists.'
		},
		{
			id: 'updates',
			name: 'Automatic updates',
			weight: 15,
			checks:
				'Unconditional, cryptographically signed browser and revocation updates enabled out of the box across supported platforms, penalising updaters that deliver multi-milestone-stale engines or fall back to a dummy URL until cloud-service consent.'
		},
		{
			id: 'isolation',
			name: 'Sandbox & agent bounds',
			weight: 15,
			checks:
				'Confirmed OS process sandbox, per-site process isolation, Keychain credential encryption, and safe local agent defaults (arbitrary page JS off or gated, form values stripped, no silent local folder writes on launch).'
		},
		{
			id: 'agentControls',
			name: 'Agent & AI controls',
			weight: 5,
			checks:
				'Settings a user can reach to switch off built-in AI assistants and local agent listeners: full marks when none ship or they are opt-in and off by default, 4 when on by default but switched off or hidden from settings, 1 to 2 when the AI or agent is the core product and cannot be switched off, and 0 when the browser takes agent actions on launch the user did not start.'
		},
		{
			id: 'signing',
			name: 'Signing & source',
			weight: 10,
			checks:
				'Developer ID-signed and Apple-notarised binary, plus a public open-source build tagged to the tested version.'
		}
	],
	scorecard: [
		{ browser: 'brave', cells: { engine: s(20), threats: s(18), supply: s(15), updates: s(15), isolation: s(15), agentControls: s(4), signing: s(10) }, supportedMin: 97, supportedMax: 97 },
		{ browser: 'edge', cells: { engine: s(20), threats: s(20), supply: s(15), updates: s(15), isolation: s(15), agentControls: s(4), signing: s(6) }, supportedMin: 95, supportedMax: 95 },
		{ browser: 'cra', cells: { engine: s(20), threats: s(15), supply: s(15), updates: s(15), isolation: s(15), agentControls: s(4), signing: s(10) }, supportedMin: 94, supportedMax: 94 },
		{ browser: 'safari', cells: { engine: s(20), threats: s(20), supply: s(14), updates: s(12), isolation: s(15), agentControls: s(5), signing: s(6) }, supportedMin: 92, supportedMax: 92 },
		{ browser: 'zen', cells: { engine: s(17), threats: s(18), supply: s(13), updates: s(13), isolation: s(15), agentControls: s(5), signing: s(10) }, supportedMin: 91, supportedMax: 91 },
		{ browser: 'chrome', cells: { engine: s(15), threats: s(20), supply: s(15), updates: s(15), isolation: s(15), agentControls: s(4), signing: s(6) }, supportedMin: 90, supportedMax: 90 },
		{ browser: 'dia', cells: { engine: s(20), threats: s(15), supply: s(13), updates: s(14), isolation: s(11), agentControls: s(2), signing: s(6) }, supportedMin: 81, supportedMax: 81 },
		{ browser: 'crest', cells: { engine: s(20), threats: s(4), supply: s(14), updates: s(13), isolation: s(15), agentControls: s(4), signing: s(10) }, supportedMin: 80, supportedMax: 80 },
		{ browser: 'aside', cells: { engine: s(18), threats: s(15), supply: s(13), updates: s(11), isolation: s(14), agentControls: s(2), signing: s(6) }, supportedMin: 79, supportedMax: 79 },
		{ browser: 'ardia', cells: { engine: s(16), threats: s(9), supply: s(11), updates: s(11), isolation: s(12), agentControls: s(5), signing: s(10) }, supportedMin: 74, supportedMax: 74 },
		{ browser: 'helium', cells: { engine: s(18), threats: s(9), supply: s(9), updates: s(8), isolation: s(15), agentControls: s(5), signing: s(10) }, supportedMin: 74, supportedMax: 74 },
		{ browser: 'vivaldi', cells: { engine: s(6), threats: s(15), supply: s(13), updates: s(11), isolation: s(15), agentControls: s(5), signing: s(6) }, supportedMin: 71, supportedMax: 71 },
		{ browser: 'opera', cells: { engine: s(10), threats: s(14), supply: s(12), updates: s(10), isolation: s(12), agentControls: s(4), signing: s(6) }, supportedMin: 68, supportedMax: 68 },
		{ browser: 'comet', cells: { engine: s(6), threats: s(13), supply: s(12), updates: s(10), isolation: s(9), agentControls: s(1), signing: s(6) }, supportedMin: 57, supportedMax: 57 },
		{ browser: 'yab', cells: { engine: s(5), threats: s(4), supply: s(8), updates: s(6), isolation: s(14), agentControls: s(4), signing: s(10) }, supportedMin: 51, supportedMax: 51 },
		{ browser: 'ace', cells: { engine: s(0), threats: s(13), supply: s(11), updates: s(7), isolation: s(9), agentControls: s(1), signing: s(6) }, supportedMin: 47, supportedMax: 47 },
		{ browser: 'ego-lite', cells: { engine: s(15), threats: s(4), supply: s(8), updates: s(10), isolation: s(3), agentControls: s(0), signing: s(6) }, supportedMin: 46, supportedMax: 46 },
		{ browser: 'chromium', cells: { engine: s(10), threats: s(4), supply: s(10), updates: s(0), isolation: s(12), agentControls: s(5), signing: s(4) }, supportedMin: 45, supportedMax: 45 },
	],
	privacyCategories: [
		{
			id: 'trackers',
			name: 'Ad & tracker blocking',
			weight: 25,
			checks:
				'Third-party tracking cookies, ad networks, and invisible trackers blocked out of the box across AdBlockTest, EFF Cover Your Tracks, and the ad-heavy weather page.'
		},
		{
			id: 'fingerprint',
			name: 'Fingerprint & IP hygiene',
			weight: 10,
			checks:
				'WebRTC local-IP and mDNS leak suppression plus a reduced default fingerprint surface. Randomisation is not required, since it can trip bot detection for agents.'
		},
		{
			id: 'aiPrivacy',
			name: 'Page & AI privacy',
			weight: 20,
			checks:
				'Zero page content, history, or DOM context sent to off-device AI services by default, with cloud AI absent or strictly opt-in.'
		},
		{
			id: 'telemetry',
			name: 'Telemetry & pings',
			weight: 20,
			checks:
				'Zero unsolicited background analytics, crash uploads, or daily install-ID pings verified via clean-room first-launch outbound host capture, plus documented opt-outs.'
		},
		{
			id: 'networkProxy',
			name: 'Unlinked services',
			weight: 10,
			checks:
				'Strips or proxies vendor background traffic (account sync, extension store downloads, Safe Browsing, search suggestions) so browsing is unlinked from a Big Tech profile.'
		},
		{
			id: 'profileScope',
			name: 'Profile separation',
			weight: 15,
			checks:
				'Per-space, container, or clean-profile primitives that keep agent sessions isolated from personal signed-in tabs.'
		}
	],
	privacyScorecard: [
		{ browser: 'helium', cells: { trackers: s(25), fingerprint: s(9), aiPrivacy: s(20), telemetry: s(20), networkProxy: s(10), profileScope: s(9) }, supportedMin: 93, supportedMax: 93 },
		{ browser: 'brave', cells: { trackers: s(25), fingerprint: s(9), aiPrivacy: s(20), telemetry: s(12), networkProxy: s(9), profileScope: s(12) }, supportedMin: 87, supportedMax: 87 },
		{ browser: 'zen', cells: { trackers: s(18), fingerprint: s(7), aiPrivacy: s(20), telemetry: s(18), networkProxy: s(9), profileScope: s(15) }, supportedMin: 87, supportedMax: 87 },
		{ browser: 'ardia', cells: { trackers: s(18), fingerprint: s(9), aiPrivacy: s(20), telemetry: s(14), networkProxy: s(8), profileScope: s(12) }, supportedMin: 81, supportedMax: 81 },
		{ browser: 'cra', cells: { trackers: s(17), fingerprint: s(7), aiPrivacy: s(20), telemetry: s(13), networkProxy: s(6), profileScope: s(15) }, supportedMin: 78, supportedMax: 78 },
		{ browser: 'safari', cells: { trackers: s(18), fingerprint: s(9), aiPrivacy: s(18), telemetry: s(12), networkProxy: s(7), profileScope: s(12) }, supportedMin: 76, supportedMax: 76 },
		{ browser: 'crest', cells: { trackers: s(6), fingerprint: s(6), aiPrivacy: s(20), telemetry: s(20), networkProxy: s(8), profileScope: s(15) }, supportedMin: 75, supportedMax: 75 },
		{ browser: 'yab', cells: { trackers: s(12), fingerprint: s(7), aiPrivacy: s(18), telemetry: s(7), networkProxy: s(8), profileScope: s(15) }, supportedMin: 67, supportedMax: 67 },
		{ browser: 'vivaldi', cells: { trackers: s(10), fingerprint: s(5), aiPrivacy: s(20), telemetry: s(10), networkProxy: s(4), profileScope: s(12) }, supportedMin: 61, supportedMax: 61 },
		{ browser: 'chromium', cells: { trackers: s(2), fingerprint: s(5), aiPrivacy: s(20), telemetry: s(14), networkProxy: s(6), profileScope: s(9) }, supportedMin: 56, supportedMax: 56 },
		{ browser: 'aside', cells: { trackers: s(2), fingerprint: s(5), aiPrivacy: s(14), telemetry: s(12), networkProxy: s(4), profileScope: s(15) }, supportedMin: 52, supportedMax: 52 },
		{ browser: 'chrome', cells: { trackers: s(2), fingerprint: s(5), aiPrivacy: s(16), telemetry: s(10), networkProxy: s(0), profileScope: s(9) }, supportedMin: 42, supportedMax: 42 },
		{ browser: 'edge', cells: { trackers: s(8), fingerprint: s(5), aiPrivacy: s(10), telemetry: s(6), networkProxy: s(0), profileScope: s(9) }, supportedMin: 38, supportedMax: 38 },
		{ browser: 'comet', cells: { trackers: s(18), fingerprint: s(5), aiPrivacy: s(4), telemetry: s(2), networkProxy: s(2), profileScope: s(6) }, supportedMin: 37, supportedMax: 37 },
		{ browser: 'dia', cells: { trackers: s(2), fingerprint: s(5), aiPrivacy: s(5), telemetry: s(10), networkProxy: s(2), profileScope: s(9) }, supportedMin: 33, supportedMax: 33 },
		{ browser: 'ego-lite', cells: { trackers: s(2), fingerprint: s(7), aiPrivacy: s(5), telemetry: s(8), networkProxy: s(2), profileScope: s(6) }, supportedMin: 30, supportedMax: 30 },
		{ browser: 'ace', cells: { trackers: s(2), fingerprint: s(5), aiPrivacy: s(6), telemetry: s(6), networkProxy: s(2), profileScope: s(9) }, supportedMin: 30, supportedMax: 30 },
		{ browser: 'opera', cells: { trackers: s(2), fingerprint: s(5), aiPrivacy: s(10), telemetry: s(0), networkProxy: s(0), profileScope: s(9) }, supportedMin: 26, supportedMax: 26 },
	],
	empiricalAudit: [
		{ browser: 'cra', detectedEngine: 'Chromium 159.0.8154.74', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 4, directBypassEndpoints: 0, telemetrySummary: 'Google component updater only (daily random install-ID ping opt-out)' },
		{ browser: 'aside', detectedEngine: 'Chromium 159.0.8154.59', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 10, directBypassEndpoints: 0, telemetrySummary: 'aside.com, asidehq.com sync/Omaha, and Google endpoints' },
		{ browser: 'chrome', detectedEngine: 'Chromium 158.0.8127.108', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 12, directBypassEndpoints: 0, telemetrySummary: 'google.com, googleapis.com, gvt1.com, and Optimization Guide' },
		{ browser: 'dia', detectedEngine: 'Chromium 158.0.8127.108', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 6, directBypassEndpoints: 0, telemetrySummary: 'diabrowser.engineering blocklists, github.com, and Google' },
		{ browser: 'crest', detectedEngine: 'Chromium 158.0.8127.108 + WebKit', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'Off by default (safebrowsing.enabled disabled)', launchHosts10s: 2, directBypassEndpoints: 0, telemetrySummary: 'Zero Crest pings (2 Chromium component-updater hosts only)' },
		{ browser: 'ardia', detectedEngine: 'Chromium 158.0.8127.107', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'Compiled out (ERR_INVALID_URL)', launchHosts10s: 4, directBypassEndpoints: 0, telemetrySummary: 'Anonymous usage sharing to ardia.dev on by default after onboarding, plus filter-list hosts and a documented daily count' },
		{ browser: 'helium', detectedEngine: 'Chromium 159.0.8154.58', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'Compiled out (ERR_INVALID_URL)', launchHosts10s: 0, directBypassEndpoints: 0, telemetrySummary: 'Zero outbound connections before helium://setup consent, then components.helium.computer and services.helium.imput.net' },
		{ browser: 'chromium', detectedEngine: 'Chromium 160.0.8194.0', missingSecurityFixes: 0, missingCriticalFixes: 0, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'Pref on, missing Google API key', launchHosts10s: 5, directBypassEndpoints: 0, telemetrySummary: 'google.com, gvt1.com, googleapis.com, and gstatic.com' },
		{ browser: 'safari', detectedEngine: 'WebKit 27.2', missingSecurityFixes: null, missingCriticalFixes: null, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (Apple Fraudulent Website Warning)', launchHosts10s: null, directBypassEndpoints: 0, telemetrySummary: 'Not measured' },
		{ browser: 'zen', detectedEngine: 'Gecko 161.0', missingSecurityFixes: null, missingCriticalFixes: null, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (Mozilla Safe Browsing feeds)', launchHosts10s: 3, directBypassEndpoints: 0, telemetrySummary: 'Mozilla settings and content-signature CDNs only' },
		{ browser: 'brave', detectedEngine: 'Chromium 158.0.8127.92', missingSecurityFixes: 229, missingCriticalFixes: 21, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (Brave-proxied safebrowsing.enabled)', launchHosts10s: 8, directBypassEndpoints: 0, telemetrySummary: 'brave.com updater, variations, and opt-out P3A (zero Google hosts)' },
		{ browser: 'edge', detectedEngine: 'Chromium 158.0.8127.89', missingSecurityFixes: 229, missingCriticalFixes: 21, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (Defender SmartScreen)', launchHosts10s: 11, directBypassEndpoints: 0, telemetrySummary: 'events.data.microsoft.com, bing.com, skype.com, and Google' },
		{ browser: 'ego-lite', detectedEngine: 'Chromium 158.0.8127.89', missingSecurityFixes: 229, missingCriticalFixes: 21, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'Unknown (debug WebUI disabled*)', launchHosts10s: 7, directBypassEndpoints: 0, telemetrySummary: 'Sentry ingest.us.sentry.io, variations.ego.app, and Google' },
		{ browser: 'yab', detectedEngine: 'CEF 158.0.8127.89 (UA .36 / Stable 156.0.8078.48)', missingSecurityFixes: 229, missingCriticalFixes: 21, missingCvesNote: '230 (22 crit) by UA .36, 737 (40 crit) on Stable 0.51.0*', exploitedInWildMissing: false, missingWildCves: [], wildNote: 'Yes on Stable 0.51.0 (CVE-2026-125350)*', safeBrowsingState: 'Compiled out (CEF omits Safe Browsing)', launchHosts10s: 0, directBypassEndpoints: 0, telemetrySummary: '0 hosts in headless yab exec daemon, but GUI launch sends non-opt-out POST /api/invites/stamp with install ID + Mac user first name' },
		{ browser: 'opera', detectedEngine: 'Chromium 158.0.8127.37', missingSecurityFixes: 230, missingCriticalFixes: 22, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'Compiled out or custom feed (chrome://safe-browsing ERR_FAILED)', launchHosts10s: 11, directBypassEndpoints: 7, telemetrySummary: '11 proxy hosts plus 7 direct bypass endpoints (merchandise/exchange)' },
		{ browser: 'comet', detectedEngine: 'Chromium 157.0.8103.366', missingSecurityFixes: 434, missingCriticalFixes: 28, exploitedInWildMissing: false, missingWildCves: [], safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 10, directBypassEndpoints: 0, telemetrySummary: 'Datadog browser-intake-datadoghq.com, Sentry, Eppo, Perplexity, Google' },
		{ browser: 'vivaldi', detectedEngine: 'Chromium 156.0.8078.110', missingSecurityFixes: 737, missingCriticalFixes: 40, exploitedInWildMissing: true, missingWildCves: ['CVE-2026-125350'], wildNote: 'Extended 156 base without published M157/M158 CVE parity*', safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 6, directBypassEndpoints: 0, telemetrySummary: 'vivaldi.com updater/downloads and Google component updater' },
		{ browser: 'ace', detectedEngine: 'Chromium 150.0.7928.0', missingSecurityFixes: 2274, missingCriticalFixes: 103, exploitedInWildMissing: true, missingWildCves: ['CVE-2026-85046', 'CVE-2026-87491', 'CVE-2026-125350'], safeBrowsingState: 'On (safebrowsing.enabled)', launchHosts10s: 5, directBypassEndpoints: 0, telemetrySummary: '9 requests to browser.ace.ai plus mtalk.google.com and Google' }
	],
	engineEvidence: [
		{ browser: 'brave', evidence: '1.100.59 on Chromium 158.0.8127.92 (0 wild 0-days, tested prior to the 1 December .107 batch), with native Rust Shields (no MV2 extension patches), proxied Safe Browsing feeds, signed auto-updates, and settings that hide the default-on Leo assistant.' },
		{ browser: 'edge', evidence: '158.0.4370.45 (Chromium 158.0.8127.89, 0 wild 0-days) with Defender SmartScreen real-time phishing and download checks, strict MV3, and settings that hide the default-on Copilot assistant.' },
		{ browser: 'safari', evidence: 'Bundled WebKit 27.2 with Apple Fraudulent Website Warning feeds, XProtect download screening, App Store-notarised Web Extensions, and no in-browser agent.' },
		{ browser: 'chrome', evidence: 'Installed 158.0.8127.37 at initial Stage 0 snapshot before auto-updating to 158.0.8127.108 (0 missing CVEs), with reference Google Safe Browsing, Safety Hub, Omaha CRLSets, MV3 sandboxing, and a settings toggle for the default-on Gemini assistant.' },
		{ browser: 'zen', evidence: 'Signed and notarised 1.25b on Gecko 161.0 with Mozilla Safe Browsing feeds, Fission site isolation, Multi-Account Containers, and only 3 Mozilla CDN hosts on first launch.' },
		{ browser: 'cra', evidence: 'Developer ID-signed and Apple-notarised 0.1.67 (MIT open source with SHA256SUMS.txt) on Chromium 159.0.8154.74 (0 missing CVEs), with Safe Browsing on, native C++ CraContentBlocker (58% AdBlockTest), 8-hour EdDSA Sparkle updates, seatbelt sandbox, Keychain Cra Safe Storage, and default allowsScripts=false on its local MCP/CLI listener.' },
		{ browser: 'dia', evidence: 'Signed and notarised 1.60.1 bundling Chromium 158.0.8127.108 (0 missing CVEs, upgraded from 1.58.2 on .89) with Safe Browsing on, offset by an assistant that is the core product and proactive AI tab-context exposure (33/100 privacy).' },
		{ browser: 'aside', evidence: 'Developer ID-signed 2.0.2649.138 on Chromium 159.0.8154.59 (0 missing CVEs) with Safe Browsing on and fail-closed Computer Use, closed source with 10 first-launch Aside/Google hosts.' },
		{ browser: 'crest', evidence: 'Developer ID-signed and Apple-notarised open-source 0.12.0 (pauldavis/crest) on Chromium 158.0.8127.108 + WebKit (0 missing CVEs, 0 Crest telemetry hosts, fail-closed Mach LOCAL_PEERTOKEN MCP with runs_scripts=false and read_page_text form-value stripping), held back to 80/100 on security because safebrowsing.enabled ships disabled by default.' },
		{ browser: 'vivaldi', evidence: '8.3.4191.47 on Chromium 156.0.8078.110 Extended Stable (737 M157/M158 fixes and 1 KEV CVE-2026-125350 unless backported without public advisory parity*), paired with Safe Browsing on and no built-in AI assistant.' },
		{ browser: 'comet', evidence: '157.0.8103.366, one major milestone behind Chromium 158 (434 missing M158 fixes, 0 wild 0-days), with built-in tracker blocking (61% AdBlockTest) offset by Datadog/Sentry/Eppo first-launch telemetry and cross-tab assistant context sharing.' },
		{ browser: 'ardia', evidence: '0.2.51-nightly.3 (Developer ID-signed and Apple-notarised GPUI build 150) on Chromium 158.0.8127.107 (0 missing CVEs, 4 filter-list hosts in the first 10 s of an isolated launch), inheriting Helium\'s ungoogled-chromium base with Chromium Safe Browsing compiled out, and bundling a uBlock Origin component with badware and URLhaus lists on by default (verified blocking on 0.2.51-nightly.5) plus Sparkle 2.9.6 updates with EdDSA-signed archives from an unsigned feed.' },
		{ browser: 'opera', evidence: '141.0.6089.33 on Chromium 158.0.8127.37 (230 missing late-M158 fixes, 0 wild 0-days) with ad and tracker blockers off by default, 11 proxy hosts plus 7 direct proxy-bypass endpoints on first launch, and a settings toggle for the default-on Aria assistant.' },
		{ browser: 'helium', evidence: '0.23.1.1 beta on Chromium 159.0.8154.58 (0 missing CVEs, ungoogled-chromium base, 0 first-launch outbound hosts): leads privacy (93/100) and scores 74/100 on security. Chromium security releases reach Helium macOS about a day after Chrome (.88 in 0.22.4.1, .107 in 0.22.6.1, 159.0.8154.58 in 0.23.0.1). Safe Browsing and Safety Hub are compiled out, leaving default-on URLhaus and uBlock badware lists with the phishing list off. The imputnet/uBlock fork is built into the signed app with most component-extension privileges removed, and Chrome Web Store downloads pass through services.helium.imput.net with Google CRX3 signatures still verified in the browser. Manifest V2 stays enabled for sideloaded extensions, opencrlset lacks Google key blocklists, and browser, CRLSet and component updates stay on a dummy URL with no outdated-build warning until helium://setup cloud consent.' },
		{ browser: 'ego-lite', evidence: '0.6.4.22 / 0.6.4.28 on Chromium 158.0.8127.89 (229 missing late-M158 fixes) - disables chrome://safe-browsing debug inspection (runtime Safe Browsing state unverified), sends Sentry ingest pings on first launch, blocks no trackers, and silently creates agent skill symlinks in local user folders on launch.' },
		{ browser: 'yab', evidence: 'Apache-2.0 open-source 0.58.0 (51/100 security, 67/100 privacy): Yabs public Stable download (yetanotherbrowser.com/yab.dmg) and default Stable/Beta appcast.json feed remain frozen on 0.51.0 (CEF 156.0.8078.48, missing 737+ Chrome Desktop Stable fixes, 40+ Critical fixes, and wild KEV CVE-2026-125350), while even tested 0.58.0 / Nightly 0.59.0 (CEF 158.0.8127.89, reporting .36 on navigator.userAgent) misses 229 to 230 security fixes (21 to 22 Critical), documents no CEF patch schedule yet (issue #341), verifies Spotify CEF tarballs by SHA-1, omits Safe Browsing, breaks 1Password MV3, and sends a non-opt-out POST /api/invites/stamp with your Mac account first name at every GUI launch.' },
		{ browser: 'ace', evidence: 'Signed and notarised 150.0.7928.0 shipping on Chromium 150.0.7928.0 - eight major milestones behind Chrome 158 Stable, missing 2,274 Chrome security fixes including 103 Critical fixes and 3 actively exploited CISA KEV 0-days (CVE-2026-85046, CVE-2026-87491, and CVE-2026-125350), while making 9 first-launch requests to browser.ace.ai plus mtalk.google.com.' },
		{ browser: 'chromium', evidence: '160.0.8194.0 unsigned development snapshot rejected by Gatekeeper (and by 1Password.app desktop Touch ID verification), with no Google Safe Browsing API keys and no auto-update channel.' },
	],
	observations: [
		'Auditing detected Chromium builds against Google Chrome Stable security advisories and CISA KEV separated 0-gap builds (Cra 159.0.8154.74, Aside 159.0.8154.59, Helium 159.0.8154.58, Chrome 158.0.8127.108, Crest 158.0.8127.108, Dia 158.0.8127.108, Ardia 158.0.8127.107, and unsigned Chromium 160) from pre-1 December M158 point builds (229 to 230 fixes), Yab (229 to 230 missing fixes and 21 to 22 Critical fixes on tested 0.58.0 / Nightly 0.59.0 CEF 158, while yetanotherbrowser.com/yab.dmg and Stable/Beta appcast.json still serve 0.51.0 on CEF 156.0.8078.48 missing 737+ fixes, 40+ Critical fixes, and wild KEV CVE-2026-125350, with issue #341 confirming no CEF patch schedule), Comet on M157 (434 fixes, 0 wild 0-days), Vivaldi on Extended M156 (737 fixes, 1 KEV unless backported*), and Ace on M150 (2,274 missing fixes, 103 Critical, and 3 unpatched CISA KEV wild 0-days).',
		'Probing testsafebrowsing.appspot.com 2.5 s after launching a fresh profile allowed canary pages across all 18 browsers because Chromium backs off initial V4 hash-prefix list downloads on empty profiles, whereas inspecting live <scheme>://safe-browsing runtime state caught Crest 0.12.0 shipping safebrowsing.enabled disabled by default alongside compiled-out Safe Browsing in Helium, Ardia, and Yab CEF.',
		'Clean-room 10 s first-launch network captures recorded 0 outbound hosts on Helium and only 2 Chromium updater hosts (zero vendor telemetry) on Crest - whereas Yabs headless yab exec daemon opened 0 connections in 10 s while its GUI app documents sending a non-opt-out POST /api/invites/stamp containing a persistent install ID and your Mac user account first name on every GUI launch (plus default-on daily activity pings), alongside Datadog and Sentry intake on Comet, Sentry intake on Ego Lite, 9 browser.ace.ai requests on Ace, and 7 direct proxy-bypass endpoints on Opera.',
		'Helium compiles out Google Safe Browsing and Safety Hub, keeps Manifest V2 enabled, builds its imputnet/uBlock fork into the signed app with most component-extension privileges removed, passes Chrome Web Store CRXs through services.helium.imput.net with Google signatures verified in the browser, and leaves browser, CRLSet, extension, and filter updates on a dummy URL unless helium://setup cloud services are accepted.',
		'Cra 0.1.67 (allowsScripts=false, history_search off) and Crest 0.12.0 (runs_scripts=false, read_page_text form-value stripping, Mach LOCAL_PEERTOKEN peer check) were the only two browsers whose local agent bridges disabled arbitrary page JS evaluation by default.',
		'BrowserLeaks reported WebRTC support and a public IP address across all 41 Stage 1c checks, with zero local IP or mDNS leaks, whereas only WebKit hid the public IP over WebRTC.'
	],
	caveats: [
		'Security and privacy are scored on separate 100-point rubrics across all 18 local browsers so privacy-only de-Googling cannot mask missing phishing feeds, disabled Safe Browsing defaults, lagging engine milestones, custom MV2 component forks, or consent-gated updaters.',
		'Missing Chrome security fix counts compare each Chromium build against upstream Chrome Stable release security announcements through 8 December 2026 (non-Chromium Safari WebKit and Zen Gecko follow Apple and Mozilla advisories).',
		'Each cell shows verified points, and a zero means a confirmed gap in the tested or installed browser version.'
	]
};
