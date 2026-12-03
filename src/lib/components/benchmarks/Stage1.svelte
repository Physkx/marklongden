<script lang="ts">
	import { stage1, type CoreTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, fraction, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage1;
	const h = l.headers;
	const taskIds: CoreTaskId[] = ['T0', 'T1', 'T2a', 'T2b', 'T2c', 'T3', 'T4', 'T5', 'T2x'];

	const taskSumRows: ChartRow[] = [...stage1.overview]
		.sort((a, b) => a.sumOfTaskMediansS - b.sumOfTaskMediansS)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.sumOfTaskMediansS,
			display: `${num(row.sumOfTaskMediansS, 2)} ${labels.units.seconds}`,
			fill: browserFill(row.browser),
			details: [`${h.scored}: ${fraction(row.scored)}`, `${h.t5Cleared}: ${fraction(row.t5Cleared)}`]
		}));

	const ramRows: ChartRow[] = [...stage1.overview]
		.sort((a, b) => a.peakRamMB - b.peakRamMB)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.peakRamMB,
			display: `${num(row.peakRamMB)} ${labels.units.mb}`,
			fill: browserFill(row.browser),
			details: [`${h.peakCpu}: ${row.peakCpuPct}`]
		}));

</script>

{#snippet overviewTable()}
	<DataTable caption={l.overviewTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.identity}</th>
				<th scope="col" class="num">{h.scored}</th>
				<th scope="col" class="num">{h.taskSum}</th>
				<th scope="col" class="num">{h.tokens}</th>
				<th scope="col" class="num">{h.t5Cleared}</th>
				<th scope="col" class="num">{h.t3Page}</th>
				<th scope="col" class="num">{h.t2xProbe}</th>
				<th scope="col" class="num">{h.fallbacks}</th>
				<th scope="col" class="num">{h.peakRam}</th>
				<th scope="col" class="num">{h.peakCpu}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage1.overview as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.identity}</td>
					<td class="num">{fraction(row.scored)}</td>
					<td class="num">{num(row.sumOfTaskMediansS, 2)}</td>
					<td class="num">{num(row.tokensPerBattery)}</td>
					<td class="num">{fraction(row.t5Cleared)}</td>
					<td class="num">{row.t3PageKB}</td>
					<td class="num">{fraction(row.t2xProbe)}</td>
					<td class="num">{row.navigateFallbacks}</td>
					<td class="num">{num(row.peakRamMB)}</td>
					<td class="num">{row.peakCpuPct}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet detailTables()}
	{@render overviewTable()}
	<DataTable caption={l.tasksTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				{#each taskIds as task (task)}
					<th scope="col" class="num">{task}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each stage1.tasks as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					{#each taskIds as task (task)}
						{@const cell = row.cells[task]}
						<td class="num">{cell.passed}/{cell.total}, {num(cell.medianS, 2)}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</DataTable>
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
					<td>{failure.task}</td>
					<td class="num">{failure.run}</td>
					<td>{failure.phase ?? labels.values.notAvailable}</td>
					<td>{failure.code ?? labels.values.notAvailable}</td>
					<td>{failure.reason}</td>
					<td class="num">{num(failure.wallS, 2)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-1" copy={agentBrowsersCopy.stages.stage1} status={stage1.status}>
	<div class="pair">
		<ChartFigure id="chart-s1-task-sum" title={l.taskSumChart} table={detailTables} tableLabel={labels.tablesToggle}>
			<HBarChart rows={taskSumRows} domain={[0, 20]} axisLabel={l.taskSumAxis} title={l.taskSumChart} />
		</ChartFigure>
		<ChartFigure id="chart-s1-peak-ram" title={l.peakRamChart} table={overviewTable}>
			<HBarChart rows={ramRows} domain={[0, 8000]} axisLabel={l.peakRamAxis} title={l.peakRamChart} tickFormat={(v) => num(v)} />
		</ChartFigure>
	</div>
</StageSection>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		gap: 1rem;
		align-items: start;
	}

	.pair :global(.chart-figure:has(> .chart-table[open])) {
		grid-column: 1 / -1;
	}
</style>
