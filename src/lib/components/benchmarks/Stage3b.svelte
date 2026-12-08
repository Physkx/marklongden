<script lang="ts">
	import type { OrdinaryTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage3b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserName, driverFill, fraction, num, optionalNum, taskName, type ChartRow, type LegendItem } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage3b;
	const h = l.headers;
	const taskIds: OrdinaryTaskId[] = ['T0', 'T1', 'T2a', 'T2b', 'T2c', 'T3', 'T4'];
	const rows = [...stage3b.rows].sort((a, b) => a.taskSeriesS - b.taskSeriesS);

	const chartRows: ChartRow[] = rows.map((row) => ({
		id: row.id,
		label: row.driverName,
		value: row.taskSeriesS,
		display: `${num(row.taskSeriesS, 2)} ${labels.units.seconds}`,
		note: browserName(row.browser),
		fill: driverFill(row.driver),
		details: [`${h.wholeRun}: ${optionalNum(row.wholeRunS, 2)}${row.id === 'safaridriver-safari' ? '*' : ''}`]
	}));

	const notes = rows.flatMap((row) => (row.note ? [row.note] : []));

	const legend: LegendItem[] = [...new Map(rows.map((row) => [row.driver, row.driverName])).entries()].map(([driver, name]) => ({
		label: name,
		fill: driverFill(driver)
	}));
</script>

{#snippet taskTable()}
	<DataTable caption={l.tasksTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				<th scope="col">{h.browser}</th>
				{#each taskIds as task (task)}
					<th scope="col" class="num">{taskName(task)}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.id)}
				<tr style:--row={driverFill(row.driver)}>
					<th scope="row">{row.driverName}</th>
					<td>{browserName(row.browser)}</td>
					{#each taskIds as task (task)}
						<td class="num">{num(row.taskMedianS[task], 3)}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-3b" copy={agentBrowsersCopy.stages.stage3b}>
	<ChartFigure id="chart-s3b-drivers" title={l.taskChart} footnote={labels.platformNote} {legend} table={taskTable}>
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
					<th scope="col" class="num">{h.tokens}</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.id)}
					<tr style:--row={driverFill(row.driver)}>
						<th scope="row">{row.driverName}</th>
						<td class="num">{row.driverVersion}</td>
						<td>{browserName(row.browser)} {row.browserVersion}</td>
						<td class="num">{fraction(row.passed)}{row.note ? '*' : ''}</td>
						<td class="num">{num(row.taskSeriesS, 3)}</td>
						<td class="num">{optionalNum(row.wholeRunS, 3)}{row.id === 'safaridriver-safari' ? '*' : ''}</td>
						<td class="num">{optionalNum(row.warmOpenMs)}</td>
						<td class="num">{optionalNum(row.warmCloseMs)}</td>
						<td class="num">{optionalNum(row.teardownS, 3)}</td>
						<td class="num">{optionalNum(row.estimatedTokens)}{row.estimatedTokens !== null ? '*' : ''}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		{#each notes as note (note)}
			<p class="footnote">* {taskText(note)}</p>
		{/each}
	</div>

	<div class="card">
		<DataTable caption={l.separateTable}>
			<thead>
				<tr>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.version}</th>
					<th scope="col">{h.browser}</th>
					<th scope="col" class="num">{h.passed}</th>
					<th scope="col" class="num">{h.fullRuns}</th>
					<th scope="col" class="num">{h.taskSeries}</th>
					<th scope="col" class="num">{h.wholeRun}</th>
					<th scope="col" class="num">{h.warmOpen}</th>
					<th scope="col" class="num">{h.warmClose}</th>
					<th scope="col" class="num">{h.teardown}</th>
					<th scope="col" class="wide">{h.earlier}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage3b.separateHarness as row (row.id)}
					<tr>
						<th scope="row">{row.name}</th>
						<td class="num">{row.version}</td>
						<td>{browserName(row.browser)} {row.browserVersion}</td>
						<td class="num">{fraction(row.passed)}</td>
						<td class="num">{row.fullRuns}</td>
						<td class="num">{optionalNum(row.taskSeriesS, 3)}</td>
						<td class="num">{optionalNum(row.wholeRunS, 3)}</td>
						<td class="num">{num(row.warmOpenMs)}</td>
						<td class="num">{num(row.warmCloseMs)}</td>
						<td class="num">{num(row.teardownS, 3)}</td>
						<td>{taskText(row.earlier)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>

	{#if stage3b.holds.length}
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
					{#each stage3b.holds as hold (hold.id)}
						<tr>
							<th scope="row">{hold.name}*</th>
							<td class="num">{hold.version ?? labels.values.notAvailable}</td>
							<td>{taskText(hold.reason)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	{/if}
</StageSection>

<style>
	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.footnote {
		margin: 0.25rem 0 0.6rem;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}
</style>
