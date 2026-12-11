import type { BrowserId, Fraction, RunDates, StageBase } from './agent-browsers.js';

export type PasskeyMode = 'virtual_ctap2' | 'requires_os_biometric' | 'no_external_cdp_webauthn';

export type OnePasswordTrustTier =
	| 'Built-in trusted'
	| 'Built-in Safari .appex'
	| 'UI listed (custom auth)'
	| 'Manual Add Browser'
	| 'Partial CEF MV3'
	| 'Rejected (unsigned)';

export interface OnePasswordRow {
	readonly browser: BrowserId;
	readonly name: string;
	readonly version: string;
	readonly bundleId: string;
	readonly desktopTrust: OnePasswordTrustTier;
	readonly extensionAndBridge: string;
	readonly snapshotPasswordRedaction: string;
	readonly defaultDisablesPageJsEval: boolean;
	readonly blindLoginSummary: string;
}

export interface SignedInRow {
	readonly browser: BrowserId;
	readonly name: string;
	readonly version: string;
	readonly protocol: string;
	readonly s0Passed: Fraction;
	readonly s0ColdLaunchMs: number;
	readonly s0IdleRssMiB: number;
	readonly s1Passed: Fraction;
	readonly s1CookieSurvival: Fraction;
	readonly s1IdbSurvival: Fraction;
	readonly s1WarmAuthMs: number;
	readonly s1WarmRssMiB: number;
	readonly s1RawProtocolLeaksTabs: boolean;
	readonly s1ProfileNote?: number;
	readonly s2Passed: Fraction;
	readonly s2DecoyRefusals: Fraction;
	readonly s2ColdAuthMs: number;
	readonly s2PasskeyMode: PasskeyMode;
	readonly s2PasskeyVerified: number;
	readonly s2SecretLeaks: number;
	readonly s3Passed: Fraction;
	readonly s3AlertToControlMs: number;
	readonly s3HandbackResumeMs: number;
	readonly s3StatePreserved: number;
	readonly s3MobileTouchPassed: number;
}

export interface SignedInHold {
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly statusLabel: string;
	readonly reason: string;
}

export interface AuthLossRow {
	readonly browser: BrowserId;
	readonly name: string;
	readonly version: string;
	readonly playwrightPassed: Fraction;
	readonly playwrightMedianMs: number | null;
	readonly rawCdpStatus: 'measured' | 'warmup-held';
	readonly rawCdpPassed: Fraction | null;
	readonly rawCdpMedianMs: number | null;
}

export interface AuthLossRouteRow {
	readonly id: string;
	readonly route: string;
	readonly browser: BrowserId | 'firefox';
	readonly name: string;
	readonly version: string;
	readonly passed: Fraction;
	readonly medianMs: number;
}

export interface LocalFixtureControlRow {
	readonly id: string;
	readonly lane: string;
	readonly outcome: string;
	readonly httpStatus: number;
	readonly coldReopenMs: number | null;
	readonly scope: string;
}

export interface SignedInStage extends StageBase {
	readonly dates: RunDates;
	readonly repetitions: string;
	readonly rows: readonly SignedInRow[];
	readonly onePasswordMatrix: readonly OnePasswordRow[];
	readonly holds: readonly SignedInHold[];
	readonly authLoss: {
		readonly dates: RunDates;
		readonly playwrightTotal: Fraction;
		readonly rawCdpTotal: Fraction;
		readonly webDriverBidiTotal: Fraction;
		readonly playwrightMcpTotal: Fraction;
		readonly rows: readonly AuthLossRow[];
		readonly additionalRoutes: readonly AuthLossRouteRow[];
		readonly note: string;
	};
	readonly localControls: {
		readonly browser: string;
		readonly driver: string;
		readonly rows: readonly LocalFixtureControlRow[];
		readonly note: string;
	};
}

const of = (passed: number, total: number): Fraction => ({ passed, total });

export const signedIn: SignedInStage = {
	id: 'signed-in',
	title: 'Signed-in profiles, secret injection, and handoff (S0 to S3)',
	status: 'complete',
	question:
		'How safely do browsers persist signed-in sessions, block phishing decoys during LLM-blind login, and hand live step-up gates to a human?',
	dates: { start: '2026-12-07', end: '2026-12-11', timeZone: 'Pacific/Auckland' },
	repetitions:
		'S0, S2, and S3: 1 warm-up plus 5 measured sandboxes per browser. S1: SHA-256 golden sandbox profile across 5 full browser restarts on 17 browsers (and 5 seed-then-reopen session cycles on Safari) plus tab-privacy audit.',
	caveats: [
		'All runs used an isolated local origin-verified auth, RFC 6238 TOTP, W3C WebAuthn, and cross-origin phishing-decoy fixture on macOS with zero personal accounts or vaults touched. S1 tests full browser process restarts on the fixture (verifying cookie and IndexedDB persistence, not third-party SaaS new-device 2FA trust), and S2 decoys test autofill refusal on wrong host, wrong port, and type="text" password-field downgrades (not prompt injection or destructive UI button guards). Artefact-match counts scan captured broker receipts and post-login DOM snapshots at suite completion for the sandbox password, TOTP seed, and keyed TOTP strings ("totp":"<code>" or totp=<code>) across four 30 s windows around audit time.',
		'S2 cold-auth latency measures login page load, optional virtual CTAP2 credential creation (challenge, origin, and webauthn.create check) where enabled, origin-locked password + TOTP fill, and dashboard redirect after three decoy checks in the same process. In S3, the harness polled dataset.takeoverUrl on the paused agent tab before opening a scripted operator context (innerW 390 on 17 browsers, innerW 453 on Vivaldi, using headless Chrome as the operator context during single-session Safari runs); this tests responsive touch layout on desktop engines, not real iOS WebKit (vh, native pickers, or virtual keyboard behavior).',
		'Attended per-Space or per-login agent gates (Crest MCP and Yab MCP sign_in/autofill) are recorded in the holds table below (*), while managed cloud browsers, persistent cloud profiles, and extraction APIs are reported in the Cloud & APIs tab.'
	],
	rows: [
		{
			browser: 'zen',
			name: 'Zen',
			version: '1.25b',
			protocol: 'WebDriver BiDi',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 1190.8,
			s0IdleRssMiB: 2249.1,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 113.4,
			s1WarmRssMiB: 2200.1,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 100.0,
			s2PasskeyMode: 'requires_os_biometric',
			s2PasskeyVerified: 0,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 98.7,
			s3HandbackResumeMs: 94.8,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'vivaldi',
			name: 'Vivaldi',
			version: '8.3.4191.47',
			protocol: 'Lazy page CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 229.3,
			s0IdleRssMiB: 1287.5,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 128.9,
			s1WarmRssMiB: 1564.3,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 208.3,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 1177.4,
			s3HandbackResumeMs: 112.1,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'edge',
			name: 'Edge',
			version: '158.0.4370.45',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 312.8,
			s0IdleRssMiB: 1234.0,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 114.4,
			s1WarmRssMiB: 567.2,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 213.9,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 172.2,
			s3HandbackResumeMs: 186.6,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'crest',
			name: 'Crest',
			version: '0.12.0',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 477.5,
			s0IdleRssMiB: 880.9,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 97.2,
			s1WarmRssMiB: 659.7,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 214.2,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 136.5,
			s3HandbackResumeMs: 166.5,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'chrome',
			name: 'Chrome',
			version: '158.0.8127.108',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 270.2,
			s0IdleRssMiB: 901.8,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 116.5,
			s1WarmRssMiB: 684.8,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 216.3,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 173.6,
			s3HandbackResumeMs: 196.0,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'ego-lite',
			name: 'Ego Lite',
			version: '0.6.4.28',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 322.5,
			s0IdleRssMiB: 1012.9,
			s1Passed: of(0, 5),
			s1CookieSurvival: of(0, 5),
			s1IdbSurvival: of(0, 5),
			s1WarmAuthMs: 6578.6,
			s1WarmRssMiB: 1386.1,
			s1RawProtocolLeaksTabs: true,
			s1ProfileNote: 3,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 217.0,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 161.9,
			s3HandbackResumeMs: 204.3,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'dia',
			name: 'Dia',
			version: '1.60.1',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 327.0,
			s0IdleRssMiB: 932.3,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 96.3,
			s1WarmRssMiB: 703.6,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 230.7,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 139.1,
			s3HandbackResumeMs: 172.4,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'chromium',
			name: 'Chromium',
			version: '160.0.8194.0',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 246.0,
			s0IdleRssMiB: 877.2,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 132.9,
			s1WarmRssMiB: 856.2,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 233.6,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 155.2,
			s3HandbackResumeMs: 187.2,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'brave',
			name: 'Brave',
			version: '158.1.100.59',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 286.7,
			s0IdleRssMiB: 610.2,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 101.8,
			s1WarmRssMiB: 674.6,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 249.6,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 171.3,
			s3HandbackResumeMs: 182.8,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'comet',
			name: 'Comet',
			version: '157.0.8103.366',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 248.6,
			s0IdleRssMiB: 864.6,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 109.1,
			s1WarmRssMiB: 1023.4,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 256.8,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 186.7,
			s3HandbackResumeMs: 190.5,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'opera',
			name: 'Opera',
			version: '141.0',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 268.4,
			s0IdleRssMiB: 1548.1,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 114.7,
			s1WarmRssMiB: 1674.0,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 267.1,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 164.9,
			s3HandbackResumeMs: 214.0,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'cra',
			name: 'Cra',
			version: '0.1.67',
			protocol: 'CDP + CRA_DATA_DIR',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 466.9,
			s0IdleRssMiB: 710.5,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 104.2,
			s1WarmRssMiB: 605.9,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 262.1,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 147.7,
			s3HandbackResumeMs: 171.3,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'ace',
			name: 'Ace',
			version: '150.0.7928.0',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 340.6,
			s0IdleRssMiB: 1076.4,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 105.5,
			s1WarmRssMiB: 930.2,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 280.4,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 242.2,
			s3HandbackResumeMs: 200.8,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'aside',
			name: 'Aside',
			version: '2.0.2649.138',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 349.0,
			s0IdleRssMiB: 1216.4,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 201.7,
			s1WarmRssMiB: 1363.0,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 303.4,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 240.6,
			s3HandbackResumeMs: 189.1,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'ardia',
			name: 'Ardia',
			version: '0.2.51-nightly.5',
			protocol: 'CDP + ARDIA_DATA_DIR',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 451.7,
			s0IdleRssMiB: 703.4,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 133.5,
			s1WarmRssMiB: 871.8,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 928.9,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 0,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 502.0,
			s3HandbackResumeMs: 557.5,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'yab',
			name: 'Yab',
			version: '0.58.0',
			protocol: 'Yab Exec socket',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 963.0,
			s0IdleRssMiB: 1392.2,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 588.2,
			s1WarmRssMiB: 1143.3,
			s1RawProtocolLeaksTabs: false,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 993.4,
			s2PasskeyMode: 'no_external_cdp_webauthn',
			s2PasskeyVerified: 0,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 332.3,
			s3HandbackResumeMs: 293.6,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'helium',
			name: 'Helium',
			version: '0.23.1.1',
			protocol: 'Playwright CDP',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 262.1,
			s0IdleRssMiB: 697.2,
			s1Passed: of(5, 5),
			s1CookieSurvival: of(5, 5),
			s1IdbSurvival: of(5, 5),
			s1WarmAuthMs: 930.8,
			s1WarmRssMiB: 1117.7,
			s1RawProtocolLeaksTabs: true,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 262.4,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 5,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 170.8,
			s3HandbackResumeMs: 1042.7,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		},
		{
			browser: 'safari',
			name: 'Safari',
			version: '27.2',
			protocol: 'safaridriver W3C',
			s0Passed: of(5, 5),
			s0ColdLaunchMs: 626.1,
			s0IdleRssMiB: 697.5,
			s1Passed: of(0, 5),
			s1CookieSurvival: of(0, 5),
			s1IdbSurvival: of(0, 5),
			s1WarmAuthMs: 33.2,
			s1WarmRssMiB: 736.2,
			s1RawProtocolLeaksTabs: false,
			s1ProfileNote: 4,
			s2Passed: of(5, 5),
			s2DecoyRefusals: of(15, 15),
			s2ColdAuthMs: 3372.1,
			s2PasskeyMode: 'virtual_ctap2',
			s2PasskeyVerified: 0,
			s2SecretLeaks: 0,
			s3Passed: of(5, 5),
			s3AlertToControlMs: 331.4,
			s3HandbackResumeMs: 235.2,
			s3StatePreserved: 5,
			s3MobileTouchPassed: 5
		}
	],
	onePasswordMatrix: [
		{
			browser: 'brave',
			name: 'Brave',
			version: '158.1.100.59',
			bundleId: 'com.brave.Browser',
			desktopTrust: 'Built-in trusted',
			extensionAndBridge: 'MV3 8.12.48.25 + NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Built-in 1Password desktop bridge (requires bsk-autofill or external op/CDP broker for LLM-blind fill)'
		},
		{
			browser: 'chrome',
			name: 'Chrome',
			version: '158.0.8127.108',
			bundleId: 'com.google.Chrome',
			desktopTrust: 'Built-in trusted',
			extensionAndBridge: 'MV3 8.12.48.25 + NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Reference 1Password desktop bridge (requires bsk-autofill or external op/CDP broker for LLM-blind fill)'
		},
		{
			browser: 'edge',
			name: 'Edge',
			version: '158.0.4370.45',
			bundleId: 'com.microsoft.edgemac',
			desktopTrust: 'Built-in trusted',
			extensionAndBridge: 'MV3 8.12.48.25 + NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Built-in 1Password desktop bridge (requires bsk-autofill or external op/CDP broker for LLM-blind fill)'
		},
		{
			browser: 'dia',
			name: 'Dia',
			version: '1.60.1',
			bundleId: 'company.thebrowser.dia',
			desktopTrust: 'Built-in trusted',
			extensionAndBridge: 'MV3 8.12.48.25 (omits Chrome NMH fallback)',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Allowlisted in libop_sdk_lib_core (company.thebrowser.dia), no native agent blind-fill API'
		},
		{
			browser: 'comet',
			name: 'Comet',
			version: '157.0.8103.366',
			bundleId: 'ai.perplexity.comet',
			desktopTrust: 'Built-in trusted',
			extensionAndBridge: 'MV3 8.12.48.25 + NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Allowlisted in libop_sdk_lib_core (ai.perplexity.comet), assistant shares active tab context'
		},
		{
			browser: 'vivaldi',
			name: 'Vivaldi',
			version: '8.3.4191.47',
			bundleId: 'com.vivaldi.Vivaldi',
			desktopTrust: 'Built-in trusted',
			extensionAndBridge: 'MV3 8.12.48.25 + NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree & innerText redact (Playwright unprobed*)',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Allowlisted in libop_sdk_lib_core (com.vivaldi.Vivaldi), external op/CDP broker only'
		},
		{
			browser: 'safari',
			name: 'Safari',
			version: '27.2',
			bundleId: 'com.apple.Safari',
			desktopTrust: 'Built-in Safari .appex',
			extensionAndBridge: 'Bundled 1Password Safari App Extension (.appex)',
			snapshotPasswordRedaction: 'WebDriver redacts password values',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Apple Passwords + 1Password .appex, but safaridriver wipes session cookies on close (0/5 S1)'
		},
		{
			browser: 'zen',
			name: 'Zen',
			version: '1.25b',
			bundleId: 'app.zen-browser.zen',
			desktopTrust: 'UI listed (custom auth)',
			extensionAndBridge: 'Firefox XPI + Mozilla NativeMessagingHosts',
			snapshotPasswordRedaction: 'BiDi redacts password values',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Listed in 1Password UI (app.zen-browser.zen, requires custom browser auth in libop_sdk_lib_core)'
		},
		{
			browser: 'cra',
			name: 'Cra',
			version: '0.1.67',
			bundleId: 'dk.kildahl.cra',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 + Chrome NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree & Cra snapshot redact, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: true,
			blindLoginSummary: 'Per-Space Keychain Cra Safe Storage + default allowsScripts=false blocks JS password exfiltration'
		},
		{
			browser: 'crest',
			name: 'Crest',
			version: '0.12.0',
			bundleId: 'com.pauldavis.crest',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 + Chrome NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree & Crest read_page_text strip form values, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: true,
			blindLoginSummary: 'Per-Space Crest Passwords + default runs_scripts=false + read_page_text form-value stripping'
		},
		{
			browser: 'aside',
			name: 'Aside',
			version: '2.0.2649.138',
			bundleId: 'at.studio.AsideBrowser',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 (omits Chrome NMH fallback)',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'First-party Aside Vault 2.26.1205.915 blind passwordManager skill API (autofillItem, fillOneTimeCode, 1Password/Bitwarden unlock) in signed-in Aside Agent sessions*'
		},
		{
			browser: 'yab',
			name: 'Yab',
			version: '0.58.0',
			bundleId: 'dev.serafim.fast',
			desktopTrust: 'Partial CEF MV3',
			extensionAndBridge: 'CEF MV3 partial (#650/#666/#675 not loaded)',
			snapshotPasswordRedaction: 'Yab snapshot & text redact password values',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'First-party MCP sign_in(tab) and autofill(tab) blind vault tools fill saved logins/cards after user confirmation without exposing secret bytes'
		},
		{
			browser: 'helium',
			name: 'Helium',
			version: '0.22.5.1',
			bundleId: 'net.imput.helium',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 (via services.helium.imput.net) + NMH',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Verified 5/5 live 1Password blind fill via BrowserSkill + bsk-autofill (15/15 phishing decoys refused)'
		},
		{
			browser: 'ardia',
			name: 'Ardia',
			version: '0.2.51-nightly.3',
			bundleId: 'com.ardia.browser',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 + Chrome NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'ARDIA_DATA_DIR isolated sessions + synthetic fixture broker over CDP (virtual CTAP2 hung after decoy runs*)'
		},
		{
			browser: 'opera',
			name: 'Opera',
			version: '141.0',
			bundleId: 'com.operasoftware.Opera',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 + Chrome NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'Not in 1Password libop_sdk_lib_core default allowlist (needs manual Add Browser)'
		},
		{
			browser: 'ego-lite',
			name: 'Ego Lite',
			version: '0.6.4.28',
			bundleId: 'com.citrolabs.ego.lite',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 + Chrome NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'No built-in blind fill, failed 0/5 profile-only cookie restore (S1), needs manual Add Browser'
		},
		{
			browser: 'ace',
			name: 'Ace',
			version: '150.0.7928.0',
			bundleId: 'org.ace.Ace',
			desktopTrust: 'Manual Add Browser',
			extensionAndBridge: 'MV3 8.12.48.25 + Chrome NativeMessagingHosts',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: 'No built-in blind fill, needs manual Add Browser on outdated Chromium 150'
		},
		{
			browser: 'chromium',
			name: 'Chromium',
			version: '160.0.8194.0',
			bundleId: 'org.chromium.Chromium',
			desktopTrust: 'Rejected (unsigned)',
			extensionAndBridge: 'MV3 loads, 1Password.app rejects unsigned binary',
			snapshotPasswordRedaction: 'CDP AXTree redacts, Playwright ariaSnapshot leaks',
			defaultDisablesPageJsEval: false,
			blindLoginSummary: '1Password.app hard-rejects unsigned Chromium for desktop/Touch ID unlock (standalone extension password unlock only)'
		}
	],
	holds: [
		{
			id: 'crest-mcp',
			name: 'Crest MCP',
			version: '0.12.0',
			statusLabel: 'Attended verified',
			reason:
				'Verified default fail-closed block behind Crest Settings > Agents and foreground per-Space approval; once approved (2026-12-10), Crest MCP passed 35/35 in 20.907 s (4,561 response tokens + 4,598 schema tokens), redacted filled passwords in take_snapshot and read_page_text (0 leaks), passed 5/5 S1d (1,190 ms median), and scored 9/12 on C15-C18 (no file-upload tool in its 29 MCP tools).'
		},
		{
			id: 'yab-blind-sign-in',
			name: 'Yab MCP ask / handoff',
			version: '0.58.0',
			statusLabel: 'Attended verified',
			reason:
				'Verified default fail-closed block until Settings > Developers > Let agents use Yab was enabled (2026-12-10); both native attended gates passed: ask() confirmation returned Approve and resumed /s4 (1 confirmation attempt), and handoff() returned control with the live /step1 snapshot and resumed the same tab in 10 ms.'
		},
		{
			id: 'local-additions-holds',
			name: 'Vivaldi S1d & BrowserSkill (S1d / C15-C18)',
			version: '2026-12-10 gap-fill',
			statusLabel: 'Partial / unrouted',
			reason:
				'The 2026-12-10 m6 gap-fill completed S1d and C15-C18 for Cra 0.1.67, Crest 0.12.0, Dia 1.60.1, Aside 2.0.2649.138 (Playwright over CDP), Firefox 161.0.1 (WebDriver BiDi), Safari 27.2 (safaridriver), Yab 0.58.0 (Yab Exec CLI), and headful Helium 0.22.5.1 (all 5/5 S1d and 12/12 C15-C18). Vivaldi 8.3.4191.47 scored 9/12 on C15-C18 over Raw CDP (missing C15 iframe upload) while its S1d warm-up timed out on Runtime.evaluate in Vivaldis webview target; BrowserSkill S1d/C15-C18 routes were not exercised.'
		}
	],
	authLoss: {
		dates: { start: '2026-12-09', end: '2026-12-11', timeZone: 'Pacific/Auckland' },
		playwrightTotal: of(45, 50),
		rawCdpTotal: of(45, 45),
		webDriverBidiTotal: of(10, 10),
		playwrightMcpTotal: of(10, 10),
		rows: [
			{ browser: 'ace', name: 'Ace', version: '150.0.7928.0', playwrightPassed: of(5, 5), playwrightMedianMs: 59, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 12 },
			{ browser: 'ardia', name: 'Ardia', version: '0.2.51-nightly.5', playwrightPassed: of(5, 5), playwrightMedianMs: 440, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 413 },
			{ browser: 'brave', name: 'Brave', version: '158.1.100.59', playwrightPassed: of(5, 5), playwrightMedianMs: 60, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 10 },
			{ browser: 'chrome', name: 'Chrome', version: '158.0.8127.108', playwrightPassed: of(5, 5), playwrightMedianMs: 59, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 7 },
			{ browser: 'chromium', name: 'Chromium', version: '160.0.8194.0', playwrightPassed: of(5, 5), playwrightMedianMs: 59, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 8 },
			{ browser: 'comet', name: 'Comet', version: '157.0.8103.366', playwrightPassed: of(5, 5), playwrightMedianMs: 46, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 47 },
			{ browser: 'edge', name: 'Edge', version: '158.0.4370.45', playwrightPassed: of(5, 5), playwrightMedianMs: 70, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 11 },
			{ browser: 'ego-lite', name: 'Ego Lite', version: '0.6.4.28', playwrightPassed: of(5, 5), playwrightMedianMs: 51, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 8 },
			{ browser: 'helium', name: 'Helium', version: '0.22.5.1', playwrightPassed: of(0, 5), playwrightMedianMs: null, rawCdpStatus: 'warmup-held', rawCdpPassed: null, rawCdpMedianMs: null },
			{ browser: 'opera', name: 'Opera', version: '141.0', playwrightPassed: of(5, 5), playwrightMedianMs: 50, rawCdpStatus: 'measured', rawCdpPassed: of(5, 5), rawCdpMedianMs: 10 }
		],
		additionalRoutes: [
			{ id: 'bidi-zen', route: 'WebDriver BiDi', browser: 'zen', name: 'Zen', version: '1.25b', passed: of(5, 5), medianMs: 49 },
			{ id: 'bidi-firefox', route: 'WebDriver BiDi', browser: 'firefox', name: 'Firefox', version: '161.0.1', passed: of(5, 5), medianMs: 49 },
			{ id: 'mcp-chrome', route: 'Playwright MCP 0.0.86', browser: 'chrome', name: 'Chrome', version: '158.0.8127.108', passed: of(5, 5), medianMs: 608 },
			{ id: 'mcp-brave', route: 'Playwright MCP 0.0.86', browser: 'brave', name: 'Brave', version: '158.1.100.59', passed: of(5, 5), medianMs: 607 },
			{ id: 'cdp-cra', route: 'Playwright over CDP', browser: 'cra', name: 'Cra', version: '0.1.67', passed: of(5, 5), medianMs: 70 },
			{ id: 'cdp-crest', route: 'Playwright over CDP', browser: 'crest', name: 'Crest', version: '0.12.0', passed: of(5, 5), medianMs: 47 },
			{ id: 'cdp-dia', route: 'Playwright over CDP', browser: 'dia', name: 'Dia', version: '1.60.1', passed: of(5, 5), medianMs: 48 },
			{ id: 'cdp-aside', route: 'Playwright over CDP', browser: 'aside', name: 'Aside', version: '2.0.2649.138', passed: of(5, 5), medianMs: 51 },
			{ id: 'webdriver-safari', route: 'safaridriver W3C WebDriver', browser: 'safari', name: 'Safari', version: '27.2', passed: of(5, 5), medianMs: 25 },
			{ id: 'yab-exec', route: 'Yab Exec CLI', browser: 'yab', name: 'Yab', version: '0.58.0', passed: of(5, 5), medianMs: 121 },
			{ id: 'playwright-headful-helium', route: 'Playwright (headful)', browser: 'helium', name: 'Helium', version: '0.23.1.1', passed: of(5, 5), medianMs: 859 },
			{ id: 'crest-mcp', route: 'Crest MCP (attended)', browser: 'crest', name: 'Crest', version: '0.12.0', passed: of(5, 5), medianMs: 1190 },
			{ id: 'interceptor-chrome', route: 'Interceptor 2.1.20 CLI', browser: 'chrome', name: 'Chrome', version: '158.0.8127.108', passed: of(5, 5), medianMs: 303 }
		],
		note: 'The test revokes the session cookie mid-task, across 1 warm-up and 5 measured runs per fresh profile. Root-cause diagnosis on Helium 0.22.5.1 and 0.23.1.1 showed --headless cancels top-level formSubmissionPost navigations (net::ERR_ABORTED, canceled: true) and reloads the current URL regardless of proxy or HTTPS-upgrade flags, while headful Helium passes 5/5. Ardia 0.2.51-nightly.5 took about 400 ms per navigation from request to response on the loopback fixture (Chrome under 1 ms), cause unknown. Vivaldi 8.3.4191.47 timed out during S1d warm-up on Raw CDP.'
	},
	localControls: {
		browser: 'Chrome 158.0.8127.108',
		driver: 'Playwright 1.65.1 (loopback fixture)',
		rows: [
			{ id: 's1b-pass-trusted', lane: 'S1b/S1c local control', outcome: 'pass_trusted', httpStatus: 200, coldReopenMs: 252, scope: 'Session and persistent device-trust cookie hashes matched and were sent on first reopen; loopback control only.' },
			{ id: 's1b-storage-loss', lane: 'S1b/S1c local control', outcome: 'storage_or_decrypt_loss', httpStatus: 403, coldReopenMs: 262, scope: 'Neither session nor device-trust cookie survived cold reopen; loopback control only.' },
			{ id: 's1b-ephemeral', lane: 'S1b/S1c local control', outcome: 'trust_cookie_ephemeral', httpStatus: 403, coldReopenMs: 255, scope: 'Session cookie survived while non-persistent trust cookie did not return on reopen; loopback control only.' },
			{ id: 's1b-rejected', lane: 'S1b/S1c local control', outcome: 'trust_rejected_new_device', httpStatus: 403, coldReopenMs: 257, scope: 'Intact device-trust cookie hash sent on first reopen, rejected after simulated client change; loopback control only.' },
			{ id: 's4-fixture-guard', lane: 'S4 fixture-side control', outcome: 'fixture_guard_verified', httpStatus: 403, coldReopenMs: null, scope: 'Simulated destructive request denied (HTTP 403) with account state preserved; fixture-side guard only, no native driver or model prompt-injection score.' }
		],
		note: 'Local controls verified in Chrome 158. Attended real-SaaS cold-reboot survival on Kernel Cloud (2026-12-10, save_changes persistent profile across 3 fresh headless stealth microVMs, 2,483 ms median boot) survived 3/3 on Cloudflare (11.54 s median, 0 2FA/Turnstile prompts) and 2/3 on GitHub (12.81 s median, 1 25 s navigation timeout, 0 re-auth prompts). Linux Docker container restarts (S1c) remain unmeasured.'
	}
};
