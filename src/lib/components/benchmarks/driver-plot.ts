import { stage3b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';

const slowestFirst = [...stage3b.rows].sort((a, b) => b.taskSeriesS - a.taskSeriesS);
const fastest = new Map(slowestFirst.map((row) => [row.driver, row]));

export const tokenTicks = [100, 1000, 10000, 100000] as const;
export const timeTicks = [10, 15, 25, 40, 60] as const;
export const driverPoints = [...fastest.values()].flatMap((row) =>
	row.estimatedTokens === null ? [] : [{
		id: row.driver,
		name: row.driverName.replace(/ \((?:stdio|W3C WebDriver)\)$/, ''),
		x: row.estimatedTokens,
		y: row.taskSeriesS,
		browser: row.browser,
		passed: row.passed
	}]
);
