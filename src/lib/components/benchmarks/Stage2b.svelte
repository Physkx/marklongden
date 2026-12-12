<script lang="ts">
	import { stage2b, type Stage2bBrowserRow, type Stage2bBrowserTable, type Stage2bRoute } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Comparison from './Comparison.svelte';
	import ModelResults from './ModelResults.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserFill, browserName, fraction, num, optionalNum, taskName } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage2b;
	const h = l.headers;
	const combined = stage2b.browserTables.find((table) => table.id === 'combined') ?? stage2b.browserTables[0];

	const followUp = stage2b.followUp;
	const mcp = stage2b.mcp;
	const preliminary = labels.preliminary;

	const browserChoices = [
		{ id: 'cli', label: 'CLI' },
		{ id: 'terra', label: l.terraGroup },
		{ id: 'mcp', label: l.mcpGroup }
	] as const;
	const setupChoices = [
		{ id: 'main', label: l.mainGroup },
		{ id: 'follow', label: l.followUpGroup },
		{ id: 'compare', label: 'Compare' },
		{ id: 'mcp', label: l.mcpGroup }
	] as const;
	let browserView = $state<(typeof browserChoices)[number]['id']>('cli');
	let setupView = $state<(typeof setupChoices)[number]['id']>('main');

	const main = 'Two hosts / 9 setups / 5 repeats';
	const follow = 'Same Mac / 8 setups / 3 repeats';
	const sweep = 'MCP / 4 setups / 5 repeats';
	const browserGroups = {
		cli: [{ label: main, rows: combined.rows }, { label: follow, rows: followUp.craBraveBrowsers }],
		terra: [{ label: 'Same Mac / Terra on Codex / 3 repeats', rows: followUp.terraBrowsers }],
		mcp: [{ label: sweep, rows: mcp.browsers }]
	};

	const byTime = (a: { medianWallS: number }, b: { medianWallS: number }) => a.medianWallS - b.medianWallS;
	const mainRoutes = [...stage2b.routes].sort(byTime);
	const shared = mainRoutes.filter((row) => followUp.craBraveRoutes.some((other) => other.route === row.route));
	const setupGroups = {
		main: [{ label: main, rows: mainRoutes }],
		follow: [{ label: follow, rows: [...followUp.craBraveRoutes].sort(byTime) }],
		compare: [{ label: 'Shared setups / Median time & first try', rows: shared }],
		mcp: [{ label: sweep, rows: [...mcp.routes].sort(byTime) }]
	};
</script>

{#snippet browserTable(table: Pick<Stage2bBrowserTable, 'title' | 'rows' | 'total'>)}
	<DataTable caption="{table.title}: {labels.resultsCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.versions}</th>
				<th scope="col" class="num">{h.completed}</th>
				<th scope="col" class="num">{h.exhausted}</th>
				<th scope="col" class="num">{browserView === 'mcp' ? l.inOrder : h.strict}</th>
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
	<td class="num">{optionalNum(row.meanWallS, 1)}</td>
	<td class="num">{num(row.medianTaskSumS, 1)}</td>
{/snippet}

{#snippet cpuMetrics(row: Omit<Stage2bBrowserRow, 'browser' | 'versions'>)}
	<td class="num">{num(row.medianCpuPct, 1)}</td>
	<td class="num">{optionalNum(row.maxCpuPct, 1)}</td>
{/snippet}

{#snippet browserBoardTables()}
	{#if browserView === 'cli'}
		{@render browserTable(combined)}
		{@render browserTable({ title: l.followUpBrowsersTable, rows: followUp.craBraveBrowsers, total: followUp.craBraveTotal })}
		{#each stage2b.browserTables.filter((table) => table.id !== 'combined') as table (table.id)}
			<details>
				<summary>{table.title}</summary>
				{@render browserTable(table)}
			</details>
		{/each}
	{:else if browserView === 'terra'}
		{@render browserTable({ title: l.terraTable, rows: followUp.terraBrowsers, total: followUp.terraTotal })}
	{:else}
		{@render browserTable({ title: l.mcpBrowsersTable, rows: mcp.browsers, total: mcp.total })}
	{/if}
{/snippet}

{#snippet setupBoardTables()}
	{#if setupView === 'main' || setupView === 'compare'}
		{@render routeTables(stage2b.routes, stage2b.failures, l.routesTable, l.routeResultsTable, l.failuresTable)}
	{/if}
	{#if setupView === 'follow' || setupView === 'compare'}
		{@render followUpTables()}
	{/if}
	{#if setupView === 'mcp'}
		{@render routeTables(mcp.routes, mcp.failures, l.mcpRoutesTable, l.mcpRouteResultsTable, l.mcpFailuresTable)}
	{/if}
{/snippet}

{#snippet routeTables(routes: readonly Stage2bRoute[], failures: typeof stage2b.failures, routesCaption: string, resultsCaption: string, failuresCaption: string)}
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
				<th scope="col" class="num">{setupView === 'mcp' ? l.inOrder : h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.cleanTimingN}</th>
				<th scope="col" class="num">{h.medianWall}</th>
				<th scope="col" class="num">{h.meanWall}</th>
				<th scope="col" class="num">{h.medianTaskSum}</th>
			</tr>
		</thead>
		<tbody>
			{#each routes as route (route.route)}
				<tr>
					<th scope="row">{route.route}</th>
					<td class="num">{route.completed}</td>
					<td class="num">{route.exhausted}</td>
					<td class="num">{fraction(route.strict)}</td>
					<td class="num">{fraction(route.withRetry)}</td>
					<td class="num">{route.cleanTimingN}</td>
					<td class="num">{num(route.medianWallS, 1)}</td>
					<td class="num">{optionalNum(route.meanWallS, 1)}</td>
					<td class="num">{num(route.medianTaskSumS, 1)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	{@render failureTable(failures, failuresCaption)}
{/snippet}

{#snippet failureTable(failures: typeof stage2b.failures, failuresCaption: string)}
	<DataTable caption={failuresCaption}>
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
			{#each failures as failure, index (index)}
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
	{@render failureTable(followUp.failures, l.followUpFailuresTable)}
{/snippet}

<StageSection id="stage-2b" copy={agentBrowsersCopy.stages.stage2b}>
	<ChartFigure id="chart-s2b-browsers" title={l.browserBoard} subtitle={preliminary} table={browserBoardTables} tableLabel={labels.tablesToggle}>
		<Comparison label={l.browserBoard} choices={browserChoices} bind:active={browserView}>
			<ModelResults groups={browserGroups[browserView]} mcp={browserView === 'mcp'} />
		</Comparison>
	</ChartFigure>
	<ChartFigure id="chart-s2b-routes" title={l.setupBoard} subtitle={preliminary} table={setupBoardTables} tableLabel={labels.tablesToggle}>
		<Comparison label={l.setupBoard} choices={setupChoices} bind:active={setupView}>
			<ModelResults groups={setupGroups[setupView]} setups compare={setupView === 'compare'} mcp={setupView === 'mcp'} />
		</Comparison>
	</ChartFigure>
</StageSection>

<style>
	summary {
		padding-block: 0.7rem;
		color: var(--fg-muted);
		font: 0.78rem/1.5 var(--mono);
		cursor: pointer;
	}

	summary:hover, summary:focus-visible { color: var(--accent-strong); }
</style>
