<script lang="ts">
	import type { Fraction } from '#lib/content/benchmarks/agent-browsers.js';
	import { cliSetups, stage2b, type BrowserTable, type ModelResult, type RouteResult, type TaskMiss } from '#lib/content/benchmarks/agent-browsers-models.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Comparison from './Comparison.svelte';
	import ModelBrowserChart from './ModelBrowserChart.svelte';
	import ModelResults from './ModelResults.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserFill, browserName, fraction, num, taskName } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage2b;
	const h = l.headers;
	const followUp = stage2b.followUp;
	const mcp = stage2b.mcp;

	const setupChoices = [
		{ id: 'cli', label: 'CLI' },
		{ id: 'mcp', label: l.mcpGroup }
	] as const;
	let setupView = $state<(typeof setupChoices)[number]['id']>('cli');

	const setupRows = {
		cli: cliSetups,
		mcp: [...mcp.routes].sort((a, b) => a.medianTaskSumS - b.medianTaskSumS)
	};

	const withPct = (value: Fraction): string => `${fraction(value)} (${num((100 * value.passed) / value.total, 1)}%)`;
</script>

{#snippet browserTable(table: BrowserTable & { readonly title: string })}
	<DataTable caption="{table.title}: {labels.resultsCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.versions}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{l.inOrder}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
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
{/snippet}

{#snippet resultMetrics(row: ModelResult)}
	<td class="num">{row.runs}</td>
	<td class="num">{row.exhausted}</td>
	<td class="num">{withPct(row.strict)}</td>
	<td class="num">{row.withRetry ? withPct(row.withRetry) : labels.values.notAvailable}</td>
	<td class="num">{row.timedRuns}</td>
	<td class="num">{num(row.medianTaskSumS, 1)}</td>
{/snippet}

{#snippet astraChart()}
	<ModelResults rows={mcp.astraLow.rows} />
{/snippet}

{#snippet astraTable()}
	<DataTable caption={l.astraLowTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.confirmed}</th>
				<th scope="col" class="num">{h.unclear}</th>
				<th scope="col" class="num">{l.inOrder}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each mcp.astraLow.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td class="num">{row.first?.confirmed}/{row.strict.total}</td>
					<td class="num">{row.first?.unclear}</td>
					<td class="num">{fraction(row.strict)}</td>
					<td class="num">{row.withRetry ? fraction(row.withRetry) : labels.values.notAvailable}</td>
					<td class="num">{num(row.medianTaskSumS, 1)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet setupBoardTables()}
	{#if setupView === 'cli'}
		{@render routeTables(stage2b.routes, stage2b.misses, l.routesTable, l.routeResultsTable, l.failuresTable)}
		{@render followUpTables()}
	{:else}
		{@render routeTables(setupRows.mcp, mcp.misses, l.mcpRoutesTable, l.mcpRouteResultsTable, l.mcpFailuresTable)}
	{/if}
{/snippet}

{#snippet routeTables(routes: readonly RouteResult[], misses: readonly TaskMiss[], routesCaption: string, resultsCaption: string, failuresCaption: string)}
	<DataTable caption={routesCaption}>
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
			{#each routes as route (route.route)}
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
	<DataTable caption={resultsCaption}>
		<thead>
			<tr>
				<th scope="col">{h.route}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{l.inOrder}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each routes as route (route.route)}
				<tr>
					<th scope="row">{route.route}</th>
					{@render resultMetrics(route)}
				</tr>
			{/each}
		</tbody>
	</DataTable>
	{@render missTable(misses, failuresCaption)}
{/snippet}

{#snippet missTable(misses: readonly TaskMiss[], caption: string)}
	<DataTable {caption}>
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
			{#each misses as miss, index (index)}
				<tr style:--row={browserFill(miss.browser)}>
					<th scope="row">{browserName(miss.browser)}</th>
					<td>{miss.route}</td>
					<td class="num">{fraction(miss.passed)}</td>
					<td>{miss.failedTasks.map(taskName).join(', ')}</td>
					<td>{taskText(miss.note)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet followUpTables()}
	<DataTable caption={l.followUpRoutesTable}>
		<thead>
			<tr>
				<th scope="col">{h.route}</th>
				<th scope="col">{h.model}</th>
				<th scope="col" class="num">{l.inOrder}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
				<th scope="col" class="num">{h.braveResult}</th>
				<th scope="col" class="num">{h.craResult}</th>
			</tr>
		</thead>
		<tbody>
			{#each followUp.routes as route (route.route)}
				<tr>
					<th scope="row">{route.route}</th>
					<td>{route.modelName}</td>
					<td class="num">{fraction(route.strict)}</td>
					<td class="num">{fraction(route.withRetry)}</td>
					<td class="num">{num(route.medianTaskSumS, 1)}</td>
					<td class="num">{fraction(route.brave.strict)} ({num(route.brave.medianTaskSumS, 1)} s)</td>
					<td class="num">{fraction(route.cra.strict)} ({num(route.cra.medianTaskSumS, 1)} s)</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	{@render missTable(followUp.misses, l.followUpFailuresTable)}
{/snippet}

<StageSection id="stage-2b" copy={agentBrowsersCopy.stages.stage2b}>
	<ModelBrowserChart id="chart-s2b-browsers" title={l.browserBoard} subtitle={labels.preliminary} {browserTable} low={{ label: l.astraLow, chart: astraChart, table: astraTable }}>
		{#snippet children(rows)}
			<ModelResults {rows} />
		{/snippet}
	</ModelBrowserChart>
	<ChartFigure id="chart-s2b-routes" title={l.setupBoard} subtitle={labels.preliminary} table={setupBoardTables} tableLabel={labels.tablesToggle}>
		<Comparison label={l.setupBoard} choices={setupChoices} bind:active={setupView}>
			<ModelResults rows={setupRows[setupView]} setups />
		</Comparison>
	</ChartFigure>
</StageSection>
