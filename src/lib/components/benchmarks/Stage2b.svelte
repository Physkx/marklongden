<script lang="ts">
	import { stage2b, type Stage2bBrowserRow, type Stage2bBrowserTable } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import Legend from './Legend.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, accent, browserFill, browserName, fraction, muted, num, optionalNum, taskName, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage2b;
	const h = l.headers;
	const combined = stage2b.browserTables.find((table) => table.id === 'combined') ?? stage2b.browserTables[0];

	const browserRows = (
		value: (row: Stage2bBrowserRow) => number,
		display: (row: Stage2bBrowserRow) => string
	): ChartRow[] =>
		combined.rows.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: value(row),
			display: display(row),
			fill: browserFill(row.browser),
			details: [`${fraction(row.strict)} ${labels.values.strict}`, `${row.completed} ${h.completed.toLowerCase()}`]
		}));

	const strictRows = browserRows(
		(row) => row.strictPct,
		(row) => `${num(row.strictPct, 1)}${labels.units.percent}`
	);
	const wallRows = browserRows(
		(row) => row.medianWallS,
		(row) => `${num(row.medianWallS, 1)} ${labels.units.seconds}`
	);
	const cpuRows = browserRows(
		(row) => row.medianCpuPct,
		(row) => `${num(row.medianCpuPct, 1)}${labels.units.percent}`
	);

	const browserLegend = combined.rows.map((row) => ({
		label: browserName(row.browser),
		fill: browserFill(row.browser)
	}));

	const routeRows: ChartRow[] = [...stage2b.routes]
		.sort((a, b) => a.medianWallS - b.medianWallS)
		.map((route) => ({
			id: route.route,
			label: route.route,
			value: route.medianWallS,
			display: `${num(route.medianWallS, 1)} ${labels.units.seconds}`,
			fill: route.strictPct === 100 ? accent : muted,
			details: [route.modelName, `${fraction(route.strict)} ${labels.values.strict}`, `${fraction(route.withRetry)} ${h.withRetry.toLowerCase()}`, `${h.cleanTimingN}: ${route.cleanTimingN}`]
		}));

	const routeLegend = [
		{ label: labels.legend.allPassed, fill: accent },
		{ label: labels.legend.someMissed, fill: muted }
	];

	const maxWall = Math.max(...stage2b.routes.map((route) => route.medianWallS));

	const followUp = stage2b.followUp;

	const followUpRouteRows: ChartRow[] = [...followUp.craBraveRoutes]
		.sort((a, b) => a.medianWallS - b.medianWallS)
		.map((route) => ({
			id: route.route,
			label: route.route,
			value: route.medianWallS,
			display: `${num(route.medianWallS, 1)} ${labels.units.seconds}`,
			fill: route.strictPct === 100 ? accent : muted,
			details: [
				route.modelName,
				`${fraction(route.strict)} ${labels.values.strict}`,
				`Brave: ${fraction(route.braveStrict)} (${num(route.braveMedianWallS, 1)} s)`,
				`Cra: ${fraction(route.craStrict)} (${num(route.craMedianWallS, 1)} s)`
			]
		}));

	const maxFollowUpWall = Math.max(...followUp.craBraveRoutes.map((route) => route.medianWallS));

	const terraRows: ChartRow[] = [...followUp.terraBrowsers]
		.sort((a, b) => a.medianWallS - b.medianWallS)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.medianWallS,
			display: `${num(row.medianWallS, 1)} ${labels.units.seconds}`,
			note: `${fraction(row.strict)} ${labels.values.strict}`,
			fill: browserFill(row.browser),
			details: [
				`${h.withRetry}: ${row.withRetry ? fraction(row.withRetry) : labels.values.notAvailable}`,
				`${h.medianPeakRss}: ${num(row.medianPeakRssMiB, 1)} ${labels.units.mib}`
			]
		}));
</script>

{#snippet browserTable(table: Stage2bBrowserTable)}
	<DataTable caption="{table.title}: {labels.resultsCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.versions}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
				<th scope="col" class="num">{h.medianWall}</th>
				<th scope="col" class="num">{h.meanWall}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each table.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.versions}</td>
					{@render resultMetrics(row)}
				</tr>
			{/each}
		</tbody>
		<tfoot>
			<tr>
				<th scope="row">{h.total}</th>
				<td></td>
				{@render resultMetrics(table.total)}
			</tr>
		</tfoot>
	</DataTable>
	<DataTable caption="{table.title}: {labels.cpuCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.medianCpu}</th>
				<th scope="col" class="num">{h.maxCpu}</th>
			</tr>
		</thead>
		<tbody>
			{#each table.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					{@render cpuMetrics(row)}
				</tr>
			{/each}
		</tbody>
		<tfoot>
			<tr>
				<th scope="row">{h.total}</th>
				{@render cpuMetrics(table.total)}
			</tr>
		</tfoot>
	</DataTable>
{/snippet}

{#snippet resultMetrics(row: Omit<Stage2bBrowserRow, 'browser' | 'versions'>)}
	<td class="num">{row.completed}</td>
	<td class="num">{row.exhausted}</td>
	<td class="num">{fraction(row.strict)} ({num(row.strictPct, 1)}%)</td>
	<td class="num">{row.withRetry ? `${fraction(row.withRetry)} (${optionalNum(row.withRetryPct, 1)}%)` : labels.values.notAvailable}</td>
	<td class="num">{row.cleanTimingN}</td>
	<td class="num">{num(row.medianWallS, 1)}</td>
	<td class="num">{num(row.meanWallS, 1)}</td>
	<td class="num">{num(row.medianTaskSumS, 1)}</td>
{/snippet}

{#snippet cpuMetrics(row: Omit<Stage2bBrowserRow, 'browser' | 'versions'>)}
	<td class="num">{num(row.medianCpuPct, 1)}</td>
	<td class="num">{num(row.maxCpuPct, 1)}</td>
{/snippet}

{#snippet browserTables()}
	{#each stage2b.browserTables as table (table.id)}
		{@render browserTable(table)}
	{/each}
{/snippet}

{#snippet routeTables()}
	<DataTable caption={l.routesTable}>
		<thead>
			<tr>
				<th scope="col">{h.route}</th>
				<th scope="col">{h.model}</th>
				<th scope="col">{h.suite}</th>
				<th scope="col">{h.reasoning}</th>
				<th scope="col" class="wide">{h.note}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2b.routes as route (route.route)}
				<tr>
					<th scope="row">{route.route}</th>
					<td>{route.modelName}</td>
					<td>{route.suite}</td>
					<td>{route.reasoning}</td>
					<td>{taskText(route.note)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.routeResultsTable}>
		<thead>
			<tr>
				<th scope="col">{h.route}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
				<th scope="col" class="num">{h.medianWall}</th>
				<th scope="col" class="num">{h.meanWall}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2b.routes as route (route.route)}
				<tr>
					<th scope="row">{route.route}</th>
					<td class="num">{route.completed}</td>
					<td class="num">{route.exhausted}</td>
					<td class="num">{fraction(route.strict)}</td>
					<td class="num">{fraction(route.withRetry)}</td>
					<td class="num">{route.cleanTimingN}</td>
					<td class="num">{num(route.medianWallS, 1)}</td>
					<td class="num">{num(route.meanWallS, 1)}</td>
					<td class="num">{num(route.medianTaskSumS, 1)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.failuresTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.route}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col">{h.failedTasks}</th>
				<th scope="col" class="wide">{h.note}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2b.failures as failure, index (index)}
				<tr style:--row={browserFill(failure.browser)}>
					<th scope="row">{browserName(failure.browser)}</th>
					<td>{failure.route}</td>
					<td class="num">{fraction(failure.passed)}</td>
					<td>{failure.failedTasks.map(taskName).join(', ')}</td>
					<td>{taskText(failure.note)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet followUpTables()}
	<DataTable caption={l.followUpBrowsersTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.versions}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
				<th scope="col" class="num">{h.medianWall}</th>
				<th scope="col" class="num">{h.meanWall}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each followUp.craBraveBrowsers as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.versions}</td>
					{@render resultMetrics(row)}
				</tr>
			{/each}
		</tbody>
		<tfoot>
			<tr>
				<th scope="row">{h.total}</th>
				<td></td>
				{@render resultMetrics(followUp.craBraveTotal)}
			</tr>
		</tfoot>
	</DataTable>
	<DataTable caption={l.followUpRoutesTable}>
		<thead>
			<tr>
				<th scope="col">{h.route}</th>
				<th scope="col">{h.model}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.medianWall}</th>
				<th scope="col" class="num">{h.braveResult}</th>
				<th scope="col" class="num">{h.craResult}</th>
			</tr>
		</thead>
		<tbody>
			{#each followUp.craBraveRoutes as route (route.route)}
				<tr>
					<th scope="row">{route.route}</th>
					<td>{route.modelName}</td>
					<td class="num">{fraction(route.strict)}</td>
					<td class="num">{fraction(route.withRetry)}</td>
					<td class="num">{num(route.medianWallS, 1)}</td>
					<td class="num">{fraction(route.braveStrict)} ({num(route.braveMedianWallS, 1)} s)</td>
					<td class="num">{fraction(route.craStrict)} ({num(route.craMedianWallS, 1)} s)</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.followUpFailuresTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.route}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col">{h.failedTasks}</th>
				<th scope="col" class="wide">{h.note}</th>
			</tr>
		</thead>
		<tbody>
			{#each followUp.failures as failure (`${failure.browser}-${failure.route}-${failure.note}`)}
				<tr style:--row={browserFill(failure.browser)}>
					<th scope="row">{browserName(failure.browser)}</th>
					<td>{failure.route}</td>
					<td class="num">{fraction(failure.passed)}</td>
					<td>{failure.failedTasks.map(taskName).join(', ')}</td>
					<td>{taskText(failure.note)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet terraTable()}
	<DataTable caption={l.terraTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.versions}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
				<th scope="col" class="num">{h.medianWall}</th>
				<th scope="col" class="num">{h.meanWall}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each followUp.terraBrowsers as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.versions}</td>
					{@render resultMetrics(row)}
				</tr>
			{/each}
		</tbody>
		<tfoot>
			<tr>
				<th scope="row">{h.total}</th>
				<td></td>
				{@render resultMetrics(followUp.terraTotal)}
			</tr>
		</tfoot>
	</DataTable>
{/snippet}

<StageSection id="stage-2b" copy={agentBrowsersCopy.stages.stage2b}>
	<div class="browser-block">
		<div class="block-legend">
			<span class="block-legend-label">{l.browserLegend}</span>
			<Legend items={browserLegend} />
		</div>
		<div class="chart-grid">
			<ChartFigure id="chart-s2b-strict" title={l.strictChart}>
				<HBarChart rows={strictRows} domain={[95, 100]} axisLabel={l.strictAxis} axisNote={labels.preliminary} title={l.strictChart} mark="dot" ticks={5} />
			</ChartFigure>
			<ChartFigure id="chart-s2b-wall" title={l.wallChart}>
				<HBarChart rows={wallRows} domain={[0, 150]} axisLabel={l.wallAxis} axisNote={labels.preliminary} title={l.wallChart} />
			</ChartFigure>
			<ChartFigure id="chart-s2b-cpu" title={l.cpuChart}>
				<HBarChart rows={cpuRows} domain={[0, 25]} axisLabel={l.cpuAxis} axisNote={labels.preliminary} title={l.cpuChart} />
			</ChartFigure>
		</div>
		<details class="block-table">
			<summary>{labels.tablesToggle}</summary>
			{@render browserTables()}
		</details>
	</div>
	<ChartFigure id="chart-s2b-routes" title={l.routesChart} legend={routeLegend} footnote={labels.platformNote} table={routeTables} tableLabel={labels.tablesToggle}>
		<HBarChart rows={routeRows} domain={[0, Math.ceil(maxWall / 50) * 50]} axisLabel={l.routesAxis} axisNote={labels.preliminary} title={l.routesChart} />
	</ChartFigure>
	<ChartFigure id="chart-s2b-followup-routes" title={l.followUpRoutesChart} legend={routeLegend} footnote={followUp.note} table={followUpTables} tableLabel={labels.tablesToggle}>
		<HBarChart rows={followUpRouteRows} domain={[0, Math.ceil(maxFollowUpWall / 50) * 50]} axisLabel={l.routesAxis} axisNote={labels.preliminary} title={l.followUpRoutesChart} />
	</ChartFigure>
	<ChartFigure id="chart-s2b-terra" title={l.terraChart} footnote={labels.platformNote} table={terraTable} tableLabel={labels.tableToggle}>
		<HBarChart rows={terraRows} domain={[0, 150]} axisLabel={l.wallAxis} axisNote={labels.preliminary} title={l.terraChart} />
	</ChartFigure>
</StageSection>

<style>
	.browser-block {
		display: grid;
		gap: 1rem;
	}

	.block-legend {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 1rem;
	}

	.block-legend-label {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.block-legend :global(.legend) {
		margin-bottom: 0;
	}

	.chart-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
		gap: 1rem;
	}

	.block-table {
		padding: 0.6rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.block-table summary {
		cursor: pointer;
		width: fit-content;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--fg-muted);
	}

	.block-table summary:hover,
	.block-table summary:focus-visible {
		color: var(--accent-strong);
	}

	.block-table[open] summary {
		margin-bottom: 0.75rem;
	}
</style>
