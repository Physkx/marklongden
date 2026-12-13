import { security, stage0 } from '#lib/content/benchmarks/agent-browsers.js';
import type { AgentBrowsersRouteId } from '#lib/content/benchmarks/agent-browsers-routes.js';
import { cliSetups } from '#lib/content/benchmarks/agent-browsers-models.js';
import { stage3b } from '#lib/content/benchmarks/agent-browsers-drivers.js';
import { signedIn } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
import { browserName, fraction } from './format.js';
import { labels } from './labels.js';
import { openingMatrix } from './opening-matrix.js';

const l = labels.opening;

export function openingFigure(id: AgentBrowsersRouteId) {
	switch (id) {
		case 'summary':
		case 'scripting':
		case 'cloud-apis':
		case 'controls':
			return null;
		case 'data':
			return openingMatrix();
		case 'drivers': {
			const rows = stage3b.rows.map((row) => ({
				name: row.driverName + ' / ' + browserName(row.browser),
				seconds: Object.values(row.taskMedianS).reduce((sum, value) => sum + value, 0),
				passed: fraction(row.passed)
			})).sort((a, b) => a.seconds - b.seconds).slice(0, 6);
			return {
				kind: 'times', id, title: l.drivers, anchor: 'stage-3b',
				name: 'Driver / browser', duration: 'Sum', rows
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
			const rows = stage0.rows.map(({ browser, idleRssMedianMiB, idleRssPeakMiB }) => ({
				browser, name: browserName(browser), a: idleRssMedianMiB, b: idleRssPeakMiB
			})).sort((a, b) => a.a - b.a).slice(0, 6);
			return {
				kind: 'pair', id, title: l.memory, anchor: 'chart-s0-idle-rss',
				unit: 'MiB', first: 'Median', second: 'Peak', rows
			} as const;
		}
		case 'signed-in': {
			const rows = signedIn.rows.filter((row) => row.s1Passed.passed)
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
				kind: 'times', id, title: l.models, anchor: 'stage-2b',
				name: 'Model / agent', duration: 'Median',
				rows: cliSetups.flatMap((row) => row.medianTaskSumS == null ? [] : [{
					name: row.route, seconds: row.medianTaskSumS, passed: fraction(row.strict)
				}]).sort((a, b) => a.seconds - b.seconds)
			} as const;
	}
}

export type Figure = NonNullable<ReturnType<typeof openingFigure>>;
