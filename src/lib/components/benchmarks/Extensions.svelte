<script lang="ts">
	import type { OrdinaryTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { extensionLane, sumOfTaskMedians } from '#lib/content/benchmarks/agent-browsers-drivers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Lane from './Lane.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { browserName, driverFill, num, optionalNum, taskName, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.extensions;
	const h = l.headers;
	const taskIds: OrdinaryTaskId[] = ['T1', 'T2a', 'T2b', 'T3', 'T4'];
	const rows = extensionLane.rows
		.map((row) => ({ ...row, taskSumS: sumOfTaskMedians(row.taskMedianS) ?? 0 }))
		.sort((a, b) => a.taskSumS - b.taskSumS);

	const chartRows: ChartRow[] = rows.map((row) => ({
		id: row.id,
		label: row.driverName,
		value: row.taskSumS,
		display: `${num(row.taskSumS, 2)} ${labels.units.seconds}`,
		fill: driverFill(row.driver)
	}));
</script>

{#snippet detailTables()}
	<DataTable caption={l.tasksTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				{#each taskIds as task (task)}
					<th scope="col" class="num">{taskName(task)}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.id)}
				<tr style:--row={driverFill(row.driver)}>
					<th scope="row">{row.driverName}</th>
					{#each taskIds as task (task)}
						<td class="num">{num(row.taskMedianS[task], 3)}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.resultsTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				<th scope="col" class="num">{h.version}</th>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.taskSeries}</th>
				<th scope="col" class="num">{h.warmOpen}</th>
				<th scope="col" class="num">{h.warmClose}</th>
				<th scope="col" class="num">{h.teardown}</th>
				<th scope="col" class="num">{h.schemaTokens}</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.id)}
				<tr style:--row={driverFill(row.driver)}>
					<th scope="row">{row.driverName}</th>
					<td class="num">{row.driverVersion}</td>
					<td>{browserName(row.browser)} {row.browserVersion}</td>
					<td class="num">{num(row.taskSumS, 3)}</td>
					<td class="num">{num(row.warmOpenMs)}</td>
					<td class="num">{num(row.warmCloseMs)}</td>
					<td class="num">{num(row.teardownS, 3)}</td>
					<td class="num">{optionalNum(row.schemaTokens)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<Lane heading={agentBrowsersCopy.stages.extensions.heading} result="Fastest: {chartRows[0].label} {chartRows[0].display}">
	<StageSection id={extensionLane.id} copy={agentBrowsersCopy.stages.extensions}>
		<ChartFigure id="chart-ext-drivers" title={l.taskChart} table={detailTables} tableLabel={labels.tablesToggle}>
			<RankedBars rows={chartRows} title={l.taskChart} ranked />
		</ChartFigure>
	</StageSection>
</Lane>

