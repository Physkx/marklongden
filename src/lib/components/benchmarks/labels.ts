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
		strictChart: 'Model-driven pass rate by browser',
		strictAxis: 'Strict pass rate (%)',
		routesChart: 'Model-driven time by model',
		routesAxis: 'Median time per run (s)',
		idleChart: 'Idle memory by browser',
		idleAxis: 'Median idle memory (MiB)',
		scriptedChart: 'Scripted time by browser',
		scriptedAxis: 'Sum of task medians (s)',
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
			modelStrict: 'Strict',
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
		percent: '%'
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
		strict: 'strict'
	},
	chips: {
		unverified: 'Unverified',
		ineligible: 'Ineligible',
		notRun: 'Not run',
		incompatible: 'Incompatible',
		held: 'Held',
		fail: 'Fail',
		unsupported: 'Unsupported',
		needsHuman: 'Needs human',
		reasonLink: 'Reason'
	},
	legend: {
		allPassed: '100% strict',
		someMissed: 'Below 100% strict',
		allScoredPassed: 'All scored tasks passed',
		someScoredMissed: 'At least one scored miss',
		advanced: 'Advanced to Stage 2b',
		screenedOut: 'Screened out'
	},
	stage2b: {
		browserLegend: 'Browser',
		strictChart: 'Strict pass rate by browser',
		strictAxis: 'Strict pass rate (%)',
		wallChart: 'Median wall time by browser',
		wallAxis: 'Median wall time (s)',
		peakRssChart: 'Median peak RSS by browser',
		peakRssAxis: 'Median peak RSS (MiB)',
		cpuChart: 'Median CPU by browser',
		cpuAxis: 'Median CPU (%)',
		routesChart: 'Median wall time by route',
		routesAxis: 'Median wall time (s)',
		routesTable: 'Routes',
		failuresTable: 'Failed batteries',
		headers: {
			browser: 'Browser',
			versions: 'Versions',
			completed: 'Batteries',
			exhausted: 'Allowance exhausted',
			strict: 'Strict',
			withRetry: 'With retry',
			cleanTimingN: 'Clean timing n',
			medianWall: 'Median wall time (s)',
			meanWall: 'Mean wall time (s)',
			medianTaskSum: 'Median task sum (s)',
			medianRss: 'Median RSS (MiB)',
			medianPeakRss: 'Median peak RSS (MiB)',
			maxPeakRss: 'Max peak RSS (MiB)',
			medianCpu: 'Median CPU (%)',
			maxCpu: 'Max CPU (%)',
			total: 'Total',
			route: 'Route',
			model: 'Model',
			harness: 'Harness',
			suite: 'Suite',
			reasoning: 'Reasoning',
			note: 'Note',
			passed: 'Passed',
			failedTasks: 'Failed tasks'
		}
	},
	stage0: {
		idleRssChart: 'Median idle RSS by browser',
		idleRssAxis: 'Median idle RSS (MiB)',
		headers: {
			browser: 'Browser',
			version: 'Version',
			installSource: 'Install source',
			signing: 'Signing',
			appSize: 'App size (MiB)',
			startsConnected: 'Starts connected',
			launchToConnected: 'Launch to connected (ms)',
			idleRssMedian: 'Median idle RSS (MiB)',
			idleRssPeak: 'Peak idle RSS (MiB)',
			idleCpu: 'Median idle CPU (%)',
			processes: 'Processes'
		}
	},
	stage1: {
		taskSumChart: 'Sum of task medians by browser',
		taskSumAxis: 'Sum of task medians (s)',
		peakRamChart: 'Peak RAM by browser',
		peakRamAxis: 'Peak RAM (MB)',
		overviewTable: 'Overview',
		tasksTable: 'Passes and median time per task (s)',
		failuresTable: 'Failed trials',
		headers: {
			browser: 'Browser',
			identity: 'Reported identity',
			scored: 'Scored',
			taskSum: 'Sum of task medians (s)',
			tokens: 'Tokens per battery',
			t5Cleared: 'T5 cleared',
			t3Page: 'T3 page (KB)',
			t2xProbe: 'T2x probe',
			fallbacks: 'Navigate fallbacks',
			peakRam: 'Peak RAM (MB)',
			peakCpu: 'Peak CPU (%)',
			task: 'Task',
			run: 'Run',
			phase: 'Phase',
			code: 'Code',
			reason: 'Reason',
			wall: 'Wall time (s)'
		}
	},
	stage1b: {
		coverageChart: 'Coverage trials passed by browser',
		coverageAxis: 'Trials passed (of 42)',
		adChart: 'Ad-heavy page network responses',
		adAxis: 'Network responses',
		summaryTable: 'Summary',
		matrixTable: 'Passes per coverage task (of 3)',
		adTable: 'Ad-heavy page output',
		headers: {
			browser: 'Browser',
			passed: 'Passed (of 42)',
			unsupported: 'Unsupported',
			approvalRequired: 'Approval required',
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
			webrtcPublic: 'WebRTC public candidate',
			adBlock: 'AdBlockTest (%)',
			effTrackingAds: 'EFF tracking ads',
			effInvisible: 'EFF invisible trackers',
			effFingerprint: 'EFF fingerprint',
			effSummary: 'EFF summary'
		}
	},
	security: {
		rangeChart: 'Score range: verified to max',
		rangeAxis: 'Score (of 100)',
		scorecardTable: 'Scorecard (verified + unresolved)',
		evidenceTable: 'Engine evidence',
		headers: {
			browser: 'Browser',
			range: 'Range',
			evidence: 'Evidence',
			weight: 'weight'
		}
	},
	stage2a: {
		taskSumChart: 'Median ordinary-task sum by browser',
		taskSumAxis: 'Median ordinary-task sum (s)',
		headers: {
			browser: 'Browser',
			model: 'Model',
			battery: 'Battery',
			wall: 'Wall time (s)',
			ordinary: 'Ordinary tasks',
			taskSum: 'Task sum (s)',
			cliCalls: 'CLI calls',
			t5Mode: 'T5 mode',
			medianRss: 'Median RSS (MiB)',
			peakRss: 'Peak RSS (MiB)',
			medianCpu: 'Median CPU (%)',
			peakCpu: 'Peak CPU (%)',
			outputTokens: 'Output tokens'
		}
	},
	stage3: {
		driversChart: 'Median wall time by driver',
		driversAxis: 'Median wall time (s)',
		matrixTable: 'Driver x browser matrix (scored checks passed)',
		cohortsTable: 'Driver cohorts',
		bskTable: 'BrowserSkill CLI vs MCP',
		reasons: 'Reasons',
		headers: {
			browser: 'Browser',
			driver: 'Driver',
			passed: 'Passed',
			medianBattery: 'Median wall time (s)',
			batteryRange: 'Range (s)',
			attach: 'Attach (ms)',
			browserPeakRss: 'Browser peak RSS (MiB)',
			driverPeakRss: 'Driver peak RSS (MiB)',
			calls: 'Native task calls',
			replies: 'Native task replies (KiB)',
			cliPassed: 'CLI passed',
			cliMedian: 'CLI median wall (s)',
			mcpPassed: 'MCP passed',
			mcpMedian: 'MCP median wall (s)',
			paired: 'CLI minus MCP (s)',
			cliReplies: 'CLI replies (B)',
			mcpReplies: 'MCP replies (B)'
		}
	},
	stage4: {
		scoredTable: 'Scored pairs',
		coldStartTable: 'Local cold start (three starts per browser, fresh profile)',
		diagnosticsTable: 'Headed diagnostics (unscored, one run per pair)',
		headers: {
			browser: 'Browser',
			driver: 'Driver',
			core: 'Core',
			strict: 'Strict',
			capability: 'Capability',
			medianTask: 'Median task (s)',
			p90Task: 'p90 task (s)',
			outputTokens: 'Median output tokens',
			toolTokens: 'Tool definition tokens',
			combinedRss: 'Median combined RSS (MiB)',
			build: 'Build',
			readyMedian: 'Ready median (ms)',
			readyP90: 'Ready p90 (ms)',
			idleRss: 'Median combined idle RSS (MiB)',
			recaptcha: 'reCAPTCHA v3',
			sannysoft: 'Sannysoft failed/warned',
			browserScan: 'BrowserScan',
			creepLikeHeadless: 'CreepJS like-headless (%)',
			creepHeadless: 'CreepJS headless (%)',
			creepStealth: 'CreepJS stealth (%)',
			webrtcPublic: 'WebRTC public address exposed',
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
		tasksTable: 'Task definitions',
		headers: {
			id: 'ID',
			name: 'Task',
			description: 'Check'
		}
	}
} as const;
