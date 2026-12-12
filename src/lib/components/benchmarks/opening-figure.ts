import { method, security, stage0, stage1, stage2b } from '#lib/content/benchmarks/agent-browsers.js';
import { cloudLanes } from '#lib/content/benchmarks/agent-browsers-cloud.js';
import type { AgentBrowsersRouteId } from '#lib/content/benchmarks/agent-browsers-routes.js';
import { stage3b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
import { signedIn } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
import { browserName, fraction, num } from './format.js';
import { labels } from './labels.js';
import { openingMatrix } from './opening-matrix.js';

const l = labels.opening;

export function openingFigure(id: AgentBrowsersRouteId) {
	switch (id) {
		case 'summary':
			return null;
		case 'data':
		case 'scripting':
			return openingMatrix(id);
		case 'drivers': {
			const slowestFirst = [...stage3b.rows].sort((a, b) => b.taskSeriesS - a.taskSeriesS);
			const fastest = new Map(slowestFirst.map((row) => [row.driver, row]));
			const points = [...fastest.values()].flatMap((row) =>
				row.estimatedTokens === null ? [] : [{
					id: row.driver,
					name: row.driverName.replace(/ \((?:stdio|W3C WebDriver)\)$/, ''),
					x: row.estimatedTokens,
					y: row.taskSeriesS,
					value: `${num(row.taskSeriesS, 2)} s / ${num(row.estimatedTokens)} tokens`
				}]
			);
			return {
				kind: 'plot', id, title: l.drivers, anchor: 'chart-s3b-frontier',
				xLabel: 'Estimated tokens', yLabel: 'Seconds', xTicks: [100, 1000, 10000, 100000],
				yTicks: [10, 15, 25, 40, 60], focus: 'playwright-cdp', points
			} as const;
		}
		case 'security': {
			const privacy = new Map(security.privacyScorecard.map((row) => [row.browser, row.supportedMax]));
			const points = security.scorecard.flatMap(({ browser, supportedMax }) => {
				const x = privacy.get(browser);
				if (x == null || supportedMax === null) return [];
				return [{
					id: browser, name: browserName(browser), x, y: supportedMax,
					value: `${supportedMax} security / ${x} privacy`
				}];
			});
			return {
				kind: 'plot', id, title: l.security, anchor: 'chart-sec-score',
				xLabel: 'Privacy', yLabel: 'Security', xTicks: [0, 25, 50, 75, 100],
				yTicks: [100, 75, 50, 25, 0], focus: 'brave', points
			} as const;
		}
		case 'memory': {
			const rows = stage0.rows.flatMap(({ browser, idleRssMedianMiB }) => {
				const peak = stage1.overview.find((row) => row.browser === browser)?.peakRamMB;
				return peak == null ? [] : [{
					browser, name: browserName(browser), a: idleRssMedianMiB, b: peak
				}];
			}).sort((a, b) => a.a - b.a).slice(0, 6);
			return {
				kind: 'pair', id, title: l.memory, anchor: 'chart-s1-peak-ram',
				unit: 'MB', first: 'Idle', second: 'Peak', rows
			} as const;
		}
		case 'signed-in': {
			const rows = signedIn.rows.filter((row) => row.s1Passed.passed && row.s2Passed.passed)
				.sort((a, b) => a.s2ColdAuthMs - b.s2ColdAuthMs).slice(0, 6)
				.map(({ browser, s1WarmAuthMs, s2ColdAuthMs }) => ({
					browser, name: browserName(browser), a: s1WarmAuthMs, b: s2ColdAuthMs
				}));
			return {
				kind: 'pair', id, title: l.signedIn, anchor: 'signed-in-auth-chart',
				unit: 'ms', first: 'Warm', second: 'Cold', rows
			} as const;
		}
		case 'models':
			return {
				kind: 'times', id, title: l.models, anchor: 'chart-s2b-routes',
				rows: stage2b.routes.map((row) => {
					const skipped = row.exhausted * stage2b.run.tasks.length;
					const projected = row.route === 'Opus / Antigravity' && skipped > 0 && row.strict.total > 0
						? fraction({ passed: row.strict.passed + skipped, total: row.strict.total + skipped })
						: null;
					return { name: row.route, seconds: row.medianWallS, passed: fraction(row.strict), projected };
				}).sort((a, b) => a.seconds - b.seconds)
			} as const;
		case 'cloud-apis':
			return {
				kind: 'times', id, title: l.cloud, anchor: 'cloud-lanes-speed-chart',
				rows: cloudLanes.executionRows.map((row) => ({
					name: row.name.split(' (')[0], seconds: row.taskSeriesS, passed: fraction(row.passed),
					price: row.usdPer100Runs === null ? labels.values.notAvailable : `$${num(row.usdPer100Runs, 2)}`
				}))
			} as const;
		case 'controls':
			return {
				kind: 'method', id, title: l.controls, anchor: 'method',
				host: method.hardware.browserHost, os: method.hardware.browserHostOs,
				counts: [
					{ label: 'Core', value: method.ordinaryTasks.length },
					{ label: 'Coverage', value: method.coverageTasks.length },
					{ label: 'Signed-in', value: method.signedInTasks.length }
				]
			} as const;
	}
}

export type Figure = NonNullable<ReturnType<typeof openingFigure>>;
