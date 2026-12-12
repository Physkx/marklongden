import { stage1b, stage4 } from '#lib/content/benchmarks/agent-browsers.js';
import { browserName, coverageTasks, num, optionalNum } from './format.js';
import { labels } from './labels.js';

export function rankedCoverage() {
	return stage1b.summary
		.map((row) => ({
			...row,
			name: browserName(row.browser),
			cells: stage1b.matrix.find(({ browser }) => browser === row.browser)!.cells
		}))
		.sort((a, b) => b.passed - a.passed || a.name.localeCompare(b.name));
}

export function openingMatrix(id: 'scripting' | 'data') {
	if (id === 'scripting') {
		return {
			kind: 'matrix' as const,
			id,
			title: labels.stage1b.coverageChart,
			anchor: stage1b.id,
			tasks: coverageTasks.map(({ name }) => name),
			trials: stage1b.run.measuredPerTask,
			browsers: rankedCoverage().map(({ name, cells, passed }) => ({
				name,
				passed,
				scores: coverageTasks.map((task) => cells[task.id].passed)
			}))
		} as const;
	}

	const browsers = stage4.browsers.map(({ id, name }) => {
		const pairs = stage4.scored.filter((pair) => pair.browser === id);
		const scores = stage4.drivers.map((driver) => {
			const pair = pairs.find((pair) => pair.driver === driver.id);
			return pair ? {
				strict: pair.strict.passed,
				capability: pair.capability.passed,
				core: pair.core.passed,
				detail: {
					name: `${name} / ${driver.name}`,
					median: num(pair.medianTaskS, 2),
					p90: num(pair.p90TaskS, 2),
					output: num(pair.medianOutputTokens),
					tools: optionalNum(pair.toolDefinitionTokens)
				}
			} : null;
		});
		return { name, scores, count: pairs.length };
	});

	return {
		kind: 'matrix' as const,
		id,
		title: 'Checks passed by browser and driver',
		anchor: stage4.id,
		metrics: (['strict', 'capability', 'core'] as const).map((key) => ({
			key,
			name: labels.stage4.headers[key],
			total: stage4.scored[0][key].total
		})),
		drivers: stage4.drivers.map(({ name }) => name),
		browsers: browsers.filter(({ count }) => count).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
	} as const;
}
