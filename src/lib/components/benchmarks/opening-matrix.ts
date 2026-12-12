import { stage1b, stage4 } from '#lib/content/benchmarks/agent-browsers.js';
import { browserName, coverageTasks } from './format.js';
import { labels } from './labels.js';

export function openingMatrix(id: 'scripting' | 'data') {
	if (id === 'scripting') {
		const browsers = stage1b.matrix.map(({ browser, cells }) => {
			const scores = coverageTasks.map((task) => cells[task.id].passed);
			return { name: browserName(browser), scores, passed: scores.reduce((sum, n) => sum + n, 0) };
		});

		return {
			kind: 'matrix' as const,
			id,
			title: labels.stage1b.coverageChart,
			anchor: stage1b.id,
			tasks: coverageTasks.map(({ name }) => name),
			trials: stage1b.run.measuredPerTask,
			browsers: browsers.sort((a, b) => b.passed - a.passed || a.name.localeCompare(b.name))
		} as const;
	}

	const browsers = stage4.browsers.map(({ id, name }) => {
		const pairs = stage4.scored.filter((pair) => pair.browser === id);
		const scores = stage4.drivers.map((driver) => {
			const pair = pairs.find((pair) => pair.driver === driver.id);
			return pair ? { strict: pair.strict.passed, capability: pair.capability.passed, core: pair.core.passed } : null;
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
