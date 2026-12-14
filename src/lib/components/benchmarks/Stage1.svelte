<script lang="ts">
	import { stage1 } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import KeyFigures from './KeyFigures.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, fraction, num, optionalNum, scriptedTasks, taskName, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage1;
	const h = l.headers;
	const notRun = `${labels.values.notAvailable}*`;
	const optFraction = (value: { readonly passed: number; readonly total: number } | null): string =>
		value === null ? notRun : fraction(value);

	const taskSumRows: ChartRow[] = [...stage1.overview]
		.sort((a, b) => a.sumOfTaskMediansS - b.sumOfTaskMediansS)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.sumOfTaskMediansS,
			display: `${num(row.sumOfTaskMediansS, 2)} ${labels.units.seconds}`,
			fill: browserFill(row.browser),
			details: [
				`${h.scored}: ${fraction(row.scored)}`,
				`${h.route}: ${row.route}`,
				`${h.t5Cleared}: ${optFraction(row.t5Cleared)}`
			]
		}));

	const coreTotal = stage1.overview.reduce(
		(sum, row) => ({ passed: sum.passed + row.scored.passed, total: sum.total + row.scored.total }),
		{ passed: 0, total: 0 }
	);
	const headlineFigures = [
		{ value: fraction(coreTotal), label: 'Core trials passed' }
	];

</script>

<StageSection id="stage-1" copy={agentBrowsersCopy.stages.stage1} dataFirst>
	<KeyFigures figures={headlineFigures} />
	<ChartFigure id="chart-s1-task-sum" title={l.taskSumChart} subtitle={labels.preliminary}>
		<RankedBars rows={taskSumRows} title={l.taskSumChart} />
	</ChartFigure>

	<Evidence id="stage-1-overview" summary={l.overviewTable}>
		<DataTable caption={l.overviewTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.route}</th>
					<th scope="col">{h.identity}</th>
					<th scope="col" class="num">{h.scored}</th>
					<th scope="col" class="num">{h.taskSum}</th>
					<th scope="col" class="num">{h.t5Cleared}</th>
					<th scope="col" class="num">{h.t3Page}</th>
					<th scope="col" class="num">{h.t2xProbe}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage1.overview as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td>{row.route}</td>
						<td>{row.identity}</td>
						<td class="num">{fraction(row.scored)}</td>
						<td class="num">{num(row.sumOfTaskMediansS, 2)}</td>
						<td class="num">{optFraction(row.t5Cleared)}</td>
						<td class="num">{optionalNum(row.t3PageKB)}</td>
						<td class="num">{optFraction(row.t2xProbe)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p>{l.footnote}</p>
	</Evidence>

	<Evidence id="stage-1-tasks" summary={l.tasksTable}>
		<DataTable caption={l.tasksTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					{#each scriptedTasks as task (task.id)}
						<th scope="col" class="num">{task.name}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each stage1.tasks as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						{#each scriptedTasks as task (task.id)}
							{@const cell = row.cells[task.id]}
							<td class="num">{cell === null ? notRun : `${cell.passed}/${cell.total}, ${num(cell.medianS, 2)}`}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</Evidence>

	<Evidence id="stage-1-failures" summary="{l.failuresTable} ({stage1.failures.length})">
		<DataTable caption={l.failuresTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.task}</th>
					<th scope="col" class="num">{h.run}</th>
					<th scope="col">{h.phase}</th>
					<th scope="col">{h.code}</th>
					<th scope="col" class="wide">{h.reason}</th>
					<th scope="col" class="num">{h.wall}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage1.failures as failure, index (index)}
					<tr style:--row={browserFill(failure.browser)}>
						<th scope="row">{browserName(failure.browser)}</th>
						<td>{taskName(failure.task)}</td>
						<td class="num">{failure.run}</td>
						<td>{failure.phase ?? labels.values.notAvailable}</td>
						<td>{failure.code ?? labels.values.notAvailable}</td>
						<td>{failure.reason}</td>
						<td class="num">{num(failure.wallS, 2)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</Evidence>
</StageSection>
