export const labels = {
	ogImageAlt: 'An engraved automaton seated at a desk, reaching towards five tall chart panels',
	tabs: {
		label: 'Benchmark results',
		summary: 'Summary',
		browsers: 'Browsers',
		models: 'Models',
		drivers: 'Drivers',
		scripting: 'Scripting',
		machines: 'Machines',
		botVerification: 'Bot Verification',
		security: 'Security',
		controls: 'Controls'
	},
	machines: {
		label: 'Operating systems',
		macos: 'macOS',
		comingSoon: ['Windows', 'Ubuntu', 'Omarchy'],
		comingSoonStatus: 'Coming soon, currently testing'
	},
	summary: {
		passChart: 'Pass rate by browser',
		passAxis: 'Tests passed (%)',
		preliminary: '(Preliminary)',
		notTested: 'Not tested yet',
		routesChart: 'Model-driven time by model',
		routesAxis: 'Median time per run (s)',
		idleChart: 'Idle memory by browser',
		idleAxis: 'Median idle memory (MiB)',
		scriptedChart: 'Scripted time by browser',
		scriptedAxis: 'Total median task time (s)',
		fastestChart: 'Fastest task time by browser',
		fastestAxis: 'Median task time, best driver (s)',
		table: 'All results by browser',
		groups: {
			setup: 'Setup',
			scripted: 'Scripted',
			model: 'Model-driven',
			sameMachine: 'Same machine'
		},
		headers: {
			browser: 'Browser',
			idleRam: 'Idle (MiB)',
			scriptedPass: 'Passed',
			scriptedTime: 'Time (s)',
			scriptedTokens: 'Tokens',
			modelStrict: 'First-try',
			modelWall: 'Time (s)',
			modelPeak: 'Peak (MiB)',
			bestStrict: 'Strict',
			bestCapability: 'Capability',
			fastestTask: 'Fastest (s)',
			coldStart: 'Start (ms)'
		}
	},
	status: {
		complete: 'Complete',
		partial: 'Partial'
	},
	sectionParts: {
		findings: 'Findings',
		caveats: 'Caveats'
	},
	tableToggle: 'Show data table',
	tablesToggle: 'Show data tables',
	units: {
		seconds: 's',
		mib: 'MiB',
		mb: 'MB',
		percent: '%',
		ms: 'ms'
	},
	values: {
		notAvailable: 'n/a',
		noReading: 'No reading',
		siteUnavailable: 'Site unavailable',
		notFound: 'Not found',
		yes: 'Yes',
		no: 'No',
		blocked: 'Blocked',
		allowed: 'Allowed',
		randomized: 'Randomised',
		unique: 'Unique',
		nearlyUnique: 'Nearly unique',
		strong: 'Strong',
		some: 'Some',
		robot: 'Robot',
		none: 'None',
		strict: 'first-try'
	},
	chips: {
		unverified: 'Unverified',
		ineligible: 'Not eligible',
		notRun: 'Not run',
		incompatible: 'Incompatible',
		held: 'On hold',
		fail: 'Fail',
		unsupported: 'Unsupported',
		needsHuman: 'Needs human',
		reasonLink: 'Reason'
	},
	legend: {
		allPassed: '100% first-try',
		someMissed: 'Under 100% first-try',
		allScoredPassed: 'All scored tasks passed',
		someScoredMissed: 'At least one task failed',
		advanced: 'Moved on to confirmation runs',
		screenedOut: 'Screened out'
	},
	stage2b: {
		browserLegend: 'Browser',
		strictChart: 'First-try pass rate by browser',
		strictAxis: 'Passed first time (%)',
		wallChart: 'Median total time by browser',
		wallAxis: 'Median total time (s)',
		peakRssChart: 'Median peak memory by browser',
		peakRssAxis: 'Median peak memory (MiB)',
		cpuChart: 'Median CPU by browser',
		cpuAxis: 'Median CPU (%)',
		routesChart: 'Median total time by model setup',
		routesAxis: 'Median total time (s)',
		routesTable: 'Model setups',
		failuresTable: 'Failed runs',
		headers: {
			browser: 'Browser',
			versions: 'Versions',
			completed: 'Runs',
			exhausted: 'Out of quota',
			strict: 'First-try',
			withRetry: 'With retry',
			cleanTimingN: 'Clean timed runs',
			medianWall: 'Median total time (s)',
			meanWall: 'Average total time (s)',
			medianTaskSum: 'Median task total (s)',
			medianRss: 'Median memory (MiB)',
			medianPeakRss: 'Median peak memory (MiB)',
			maxPeakRss: 'Max peak memory (MiB)',
			medianCpu: 'Median CPU (%)',
			maxCpu: 'Max CPU (%)',
			total: 'Total',
			route: 'Setup',
			model: 'Model',
			harness: 'Agent app',
			suite: 'Set',
			reasoning: 'Effort',
			note: 'Note',
			passed: 'Passed',
			failedTasks: 'Failed tasks'
		}
	},
	stage0: {
		idleRssChart: 'Median idle memory by browser',
		idleRssAxis: 'Median idle memory (MiB)',
		headers: {
			browser: 'Browser',
			version: 'Version',
			installSource: 'Install source',
			signing: 'Code signing',
			appSize: 'App size (MiB)',
			startsConnected: 'Fresh starts passed',
			launchToConnected: 'Start to ready (ms)',
			idleRssMedian: 'Median idle memory (MiB)',
			idleRssPeak: 'Peak idle memory (MiB)',
			idleCpu: 'Median idle CPU (%)',
			processes: 'Processes'
		}
	},
	stage1: {
		taskSumChart: 'Total median task time by browser',
		taskSumAxis: 'Total median task time (s)',
		peakRamChart: 'Peak memory by browser',
		peakRamAxis: 'Peak memory (MB)',
		overviewTable: 'Overview',
		tasksTable: 'Passes and median time per task (s)',
		failuresTable: 'Failed tests',
		headers: {
			browser: 'Browser',
			identity: 'Reported browser',
			scored: 'Scored',
			taskSum: 'Total median time (s)',
			tokens: 'Tokens per run',
			t5Cleared: 'T5 cleared',
			t3Page: 'T3 page (KB)',
			t2xProbe: 'T2x check',
			fallbacks: 'Page-load fallbacks',
			peakRam: 'Peak memory (MB)',
			peakCpu: 'Peak CPU (%)',
			task: 'Task',
			run: 'Run',
			phase: 'Step',
			code: 'Error code',
			reason: 'Reason',
			wall: 'Total time (s)'
		}
	},
	stage1b: {
		coverageChart: 'Feature tests passed by browser',
		coverageAxis: 'Tests passed (of 42)',
		adChart: 'Network responses on ad-heavy page',
		adAxis: 'Network responses',
		summaryTable: 'Summary',
		matrixTable: 'Passes per feature test (of 3)',
		adTable: 'Ad-heavy page output',
		headers: {
			browser: 'Browser',
			passed: 'Passed (of 42)',
			unsupported: 'Unsupported',
			approvalRequired: 'Needs approval',
			otherFailure: 'Other failure',
			snapshot: 'Snapshot (KB)',
			observe: 'Observe (KB)',
			getHtml: 'Get HTML (KB)',
			readH1: 'Read H1 (KB)',
			responses: 'Network responses'
		}
	},
	stage1c: {
		adBlockChart: 'AdBlockTest requests blocked',
		adBlockAxis: 'Requests blocked (%)',
		headers: {
			browser: 'Browser',
			recaptcha: 'reCAPTCHA v3',
			sannysoft: 'Sannysoft failed',
			browserScan: 'BrowserScan',
			creepLikeHeadless: 'CreepJS like-headless (%)',
			creepHeadless: 'CreepJS headless (%)',
			creepStealth: 'CreepJS stealth (%)',
			webrtcLocal: 'WebRTC local IPs',
			webrtcPublic: 'WebRTC public IP',
			adBlock: 'AdBlockTest (%)',
			effTrackingAds: 'EFF tracking ads',
			effInvisible: 'EFF invisible trackers',
			effFingerprint: 'EFF fingerprint',
			effSummary: 'EFF summary'
		}
	},
	security: {
		rangeChart: 'Score range: confirmed to max',
		rangeAxis: 'Score (of 100)',
		scorecardTable: 'Scorecard (confirmed + open)',
		evidenceTable: 'Browser engine notes',
		headers: {
			browser: 'Browser',
			range: 'Range',
			evidence: 'Details',
			weight: 'weight'
		}
	},
	stage2a: {
		taskSumChart: 'Median ordinary-task total by browser',
		taskSumAxis: 'Median ordinary-task total (s)',
		headers: {
			browser: 'Browser',
			model: 'Model',
			battery: 'Run',
			wall: 'Total time (s)',
			ordinary: 'Ordinary tasks',
			taskSum: 'Task total (s)',
			cliCalls: 'CLI calls',
			t5Mode: 'T5 mode',
			medianRss: 'Median memory (MiB)',
			peakRss: 'Peak memory (MiB)',
			medianCpu: 'Median CPU (%)',
			peakCpu: 'Peak CPU (%)',
			outputTokens: 'Output tokens'
		}
	},
	stage3: {
		driversChart: 'Task time by driver',
		driversAxis: 'Median task time (s)',
		coldChart: 'Cold start by driver',
		coldAxis: 'Launch and connect (ms)',
		warmChart: 'Warm start by driver',
		warmAxis: 'Open a fresh tab or session (ms)',
		shutdownChart: 'Shutdown by driver',
		shutdownAxis: 'Close the browser (ms)',
		matrixTable: 'Driver by browser results (scored checks passed)',
		cohortsTable: 'Driver results by browser',
		bskTable: 'BrowserSkill CLI vs MCP',
		reasons: 'Reasons',
		headers: {
			browser: 'Browser',
			driver: 'Driver',
			passed: 'Passed',
			taskTime: 'Task time (s)',
			coldStart: 'Cold start (ms)',
			warmStart: 'Warm start (ms)',
			shutdown: 'Shutdown (ms)',
			medianBattery: 'Total time (s)',
			browserPeakRss: 'Browser peak memory (MiB)',
			driverPeakRss: 'Driver peak memory (MiB)',
			calls: 'Driver calls',
			replies: 'Driver replies (KiB)',
			cliPassed: 'CLI passed',
			cliMedian: 'CLI median time (s)',
			mcpPassed: 'MCP passed',
			mcpMedian: 'MCP median time (s)',
			paired: 'CLI minus MCP (s)',
			cliReplies: 'CLI replies (B)',
			mcpReplies: 'MCP replies (B)'
		}
	},
	stage4: {
		scoredTable: 'Scored pairs',
		coldStartTable: 'Local start-up (three fresh starts per browser, clean profile)',
		diagnosticsTable: 'Visible-window bot checks (unscored, one run per pair)',
		headers: {
			browser: 'Browser',
			driver: 'Driver',
			core: 'Core',
			strict: 'Strict',
			capability: 'Capability',
			medianTask: 'Median task (s)',
			p90Task: '90th pct task (s)',
			outputTokens: 'Median output tokens',
			toolTokens: 'Tool definition tokens',
			combinedRss: 'Median combined memory (MiB)',
			build: 'Version',
			readyMedian: 'Start-up median (ms)',
			readyP90: 'Start-up 90th pct (ms)',
			idleRss: 'Median combined idle memory (MiB)',
			recaptcha: 'reCAPTCHA v3',
			sannysoft: 'Sannysoft failed/warned',
			browserScan: 'BrowserScan',
			creepLikeHeadless: 'CreepJS like-headless (%)',
			creepHeadless: 'CreepJS headless (%)',
			creepStealth: 'CreepJS stealth (%)',
			webrtcPublic: 'WebRTC public IP exposed',
			adBlock: 'AdBlockTest blocked',
			effSummary: 'EFF summary',
			effFingerprint: 'EFF fingerprint'
		}
	},
	candidates: {
		headers: {
			browser: 'Browser',
			version: 'Version',
			reason: 'Reason'
		}
	},
	method: {
		tasksTable: 'What each task tests',
		headers: {
			id: 'ID',
			name: 'Task',
			description: 'Check'
		}
	}
} as const;
