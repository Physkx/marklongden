<script lang="ts">
	import type { OrdinaryTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { extensionLane } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserName, driverFill, fraction, num, optionalNum, type ChartRow, type LegendItem } from './format.js';
	import { labels } from './labels.js';

	const l = labels.extensions;
	const h = l.headers;
	const taskIds: OrdinaryTaskId[] = ['T0', 'T1', 'T2a', 'T2b', 'T2c', 'T3', 'T4'];
	const rows = [...extensionLane.rows].sort((a, b) => a.taskSeriesS - b.taskSeriesS);

	const chartRows: ChartRow[] = rows.map((row) => ({
		id: row.id,
		label: row.driverName,
		value: row.taskSeriesS,
		display: `${num(row.taskSeriesS, 2)} ${labels.units.seconds}`,
		note: browserName(row.browser),
		fill: driverFill(row.driver),
		details: [`${h.wholeRun}: ${num(row.wholeRunS, 2)}`, `${h.browserPeak}: ${num(row.browserPeakRssMiB, 1)}`]
	}));

	const legend: LegendItem[] = rows.map((row) => ({ label: row.driverName, fill: driverFill(row.driver) }));
</script>

{#snippet taskTable()}
	<DataTable caption={l.tasksTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				{#each taskIds as task (task)}
					<th scope="col" class="num">{task}</th>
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
{/snippet}

<StageSection id={extensionLane.id} copy={agentBrowsersCopy.stages.extensions} status={extensionLane.status}>
	<ChartFigure id="chart-ext-drivers" title={l.taskChart} {legend} table={taskTable}>
		<HBarChart rows={chartRows} axisLabel={l.taskAxis} title={l.taskChart} ticks={5} />
	</ChartFigure>

	<div class="card">
		<DataTable caption={l.resultsTable}>
			<thead>
				<tr>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.version}</th>
					<th scope="col">{h.browser}</th>
					<th scope="col" class="num">{h.passed}</th>
					<th scope="col" class="num">{h.taskSeries}</th>
					<th scope="col" class="num">{h.wholeRun}</th>
					<th scope="col" class="num">{h.warmOpen}</th>
					<th scope="col" class="num">{h.warmClose}</th>
					<th scope="col" class="num">{h.teardown}</th>
					<th scope="col" class="num">{h.browserPeak}</th>
					<th scope="col" class="num">{h.bridgePeak}</th>
					<th scope="col" class="num">{h.tokens}</th>
					<th scope="col" class="num">{h.schemaTokens}</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.id)}
					<tr style:--row={driverFill(row.driver)}>
						<th scope="row">{row.driverName}</th>
						<td class="num">{row.driverVersion}</td>
						<td>{browserName(row.browser)} {row.browserVersion}</td>
						<td class="num">{fraction(row.passed)}</td>
						<td class="num">{num(row.taskSeriesS, 3)}</td>
						<td class="num">{num(row.wholeRunS, 3)}</td>
						<td class="num">{num(row.warmOpenMs)}</td>
						<td class="num">{num(row.warmCloseMs)}</td>
						<td class="num">{num(row.teardownS, 3)}</td>
						<td class="num">{num(row.browserPeakRssMiB, 1)}</td>
						<td class="num">{num(row.bridgePeakRssMiB, 1)}</td>
						<td class="num">{num(row.estimatedTokens)}</td>
						<td class="num">{optionalNum(row.schemaTokens)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>

	<div class="card">
		<DataTable caption={l.holdsTable}>
			<thead>
				<tr>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.version}</th>
					<th scope="col" class="wide">{h.reason}</th>
				</tr>
			</thead>
			<tbody>
				{#each extensionLane.holds as hold (hold.id)}
					<tr>
						<th scope="row">{hold.name}</th>
						<td class="num">{hold.version ?? labels.values.notAvailable}</td>
						<td>{hold.reason}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>
</StageSection>

<style>
	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}
</style>
