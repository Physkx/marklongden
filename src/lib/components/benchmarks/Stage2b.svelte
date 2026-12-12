<script lang="ts">
	import { stage2b, type Fraction, type Stage2bBrowserRow, type Stage2bBrowserTable, type Stage2bRoute } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Board, { type BoardCell, type BoardColumn, type BoardRow } from './Board.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, accent, browserFill, browserName, fraction, muted, num, optionalNum, taskName, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage2b;
	const h = l.headers;
	const combined = stage2b.browserTables.find((table) => table.id === 'combined') ?? stage2b.browserTables[0];

	const followUp = stage2b.followUp;
	const mcp = stage2b.mcp;
	const preliminary = labels.preliminary;

	const pctCell = (pct: number, strict: Fraction): BoardCell => ({
		value: pct,
		display: `${num(pct, 1)}${labels.units.percent}`,
		sub: fraction(strict)
	});
	const timeCell = (seconds: number): BoardCell => ({ value: seconds, display: num(seconds, 1) });

	const browserIds = [...new Set([...combined.rows, ...followUp.craBraveBrowsers, ...followUp.terraBrowsers, ...mcp.browsers].map((row) => row.browser))];
	const byBrowser = (rows: readonly Stage2bBrowserRow[]) => new Map(rows.map((row) => [row.browser, row]));
	const mainBrowsers = byBrowser(combined.rows);
	const followUpBrowsers = byBrowser(followUp.craBraveBrowsers);
	const terraBrowsers = byBrowser(followUp.terraBrowsers);
	const mcpBrowsers = byBrowser(mcp.browsers);

	const browserColumns: BoardColumn[] = [
		{ id: 'main-strict', label: l.firstTry, group: l.mainGroup, better: 'high' },
		{ id: 'main-time', label: l.time, group: l.mainGroup, better: 'low', bar: true },
		{ id: 'main-cpu', label: l.cpu, group: l.mainGroup, better: 'low' },
		{ id: 'follow-strict', label: l.firstTry, group: l.followUpGroup, better: 'high' },
		{ id: 'follow-time', label: l.time, group: l.followUpGroup, better: 'low', bar: true },
		{ id: 'terra-strict', label: l.firstTry, group: l.terraGroup, better: 'high' },
		{ id: 'terra-time', label: l.time, group: l.terraGroup, better: 'low', bar: true },
		{ id: 'mcp-strict', label: l.firstTry, group: l.mcpGroup, better: 'high' },
		{ id: 'mcp-time', label: l.time, group: l.mcpGroup, better: 'low', bar: true }
	];

	const browserBoardRows: BoardRow[] = browserIds.map((browser) => {
		const main = mainBrowsers.get(browser);
		const follow = followUpBrowsers.get(browser);
		const terra = terraBrowsers.get(browser);
		const mcpRow = mcpBrowsers.get(browser);
		return {
			id: browser,
			label: browserName(browser),
			swatch: browserFill(browser),
			fill: browserFill(browser),
			cells: {
				'main-strict': main ? pctCell(main.strictPct, main.strict) : null,
				'main-time': main ? timeCell(main.medianWallS) : null,
				'main-cpu': main ? { value: main.medianCpuPct, display: `${num(main.medianCpuPct, 1)}${labels.units.percent}` } : null,
				'follow-strict': follow ? pctCell(follow.strictPct, follow.strict) : null,
				'follow-time': follow ? timeCell(follow.medianWallS) : null,
				'terra-strict': terra ? pctCell(terra.strictPct, terra.strict) : null,
				'terra-time': terra ? timeCell(terra.medianWallS) : null,
				'mcp-strict': mcpRow ? pctCell(mcpRow.strictPct, mcpRow.strict) : null,
				'mcp-time': mcpRow ? timeCell(mcpRow.medianWallS) : null
			}
		};
	});

	const mainRoutes = new Map(stage2b.routes.map((route) => [route.route, route]));
	const followUpRoutes = new Map(followUp.craBraveRoutes.map((route) => [route.route, route]));
	const mcpRoutes = new Map(mcp.routes.map((route) => [route.route, route]));
	const setupNames = [
		...[...stage2b.routes].sort((a, b) => a.medianWallS - b.medianWallS).map((route) => route.route),
		...[...followUp.craBraveRoutes]
			.filter((route) => !mainRoutes.has(route.route))
			.sort((a, b) => a.medianWallS - b.medianWallS)
			.map((route) => route.route),
		...[...mcp.routes]
			.filter((route) => !mainRoutes.has(route.route) && !followUpRoutes.has(route.route))
			.sort((a, b) => a.medianWallS - b.medianWallS)
			.map((route) => route.route)
	];

	const setupColumns: BoardColumn[] = [
		{ id: 'main-strict', label: l.firstTry, group: l.mainGroup, better: 'high' },
		{ id: 'main-time', label: l.time, group: l.mainGroup, better: 'low', bar: true },
		{ id: 'follow-strict', label: l.firstTry, group: l.followUpGroup, better: 'high' },
		{ id: 'follow-time', label: l.time, group: l.followUpGroup, better: 'low', bar: true },
		{ id: 'mcp-strict', label: l.firstTry, group: l.mcpGroup, better: 'high' },
		{ id: 'mcp-time', label: l.time, group: l.mcpGroup, better: 'low', bar: true }
	];

	const setupBoardRows: BoardRow[] = setupNames.map((name) => {
		const main = mainRoutes.get(name);
		const follow = followUpRoutes.get(name);
		const mcpRoute = mcpRoutes.get(name);
		return {
			id: name,
			label: name,
			sub: (main ?? follow ?? mcpRoute)?.modelName,
			cells: {
				'main-strict': main ? pctCell(main.strictPct, main.strict) : null,
				'main-time': main ? timeCell(main.medianWallS) : null,
				'follow-strict': follow ? pctCell(follow.strictPct, follow.strict) : null,
				'follow-time': follow ? timeCell(follow.medianWallS) : null,
				'mcp-strict': mcpRoute ? pctCell(mcpRoute.strictPct, mcpRoute.strict) : null,
				'mcp-time': mcpRoute ? timeCell(mcpRoute.medianWallS) : null
			}
		};
	});
</script>

{#snippet browserTable(table: Pick<Stage2bBrowserTable, 'title' | 'rows' | 'total'>)}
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
	<td class="num">{optionalNum(row.meanWallS, 1)}</td>
	<td class="num">{num(row.medianTaskSumS, 1)}</td>
{/snippet}

{#snippet cpuMetrics(row: Omit<Stage2bBrowserRow, 'browser' | 'versions'>)}
	<td class="num">{num(row.medianCpuPct, 1)}</td>
	<td class="num">{optionalNum(row.maxCpuPct, 1)}</td>
{/snippet}

{#snippet browserBoardTables()}
	{@render browserTables()}
	{@render terraTable()}
	{@render browserTable({ title: l.mcpBrowsersTable, rows: mcp.browsers, total: mcp.total })}
{/snippet}

{#snippet setupBoardTables()}
	{@render routeTables(stage2b.routes, stage2b.failures, l.routesTable, l.routeResultsTable, l.failuresTable)}
	{@render followUpTables()}
	{@render routeTables(mcp.routes, mcp.failures, l.mcpRoutesTable, l.mcpRouteResultsTable, l.mcpFailuresTable)}
{/snippet}

{#snippet browserTables()}
	{#each stage2b.browserTables as table (table.id)}
		{@render browserTable(table)}
	{/each}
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
				<th scope="col" class="num">{h.strict}</th>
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
	<ChartFigure id="chart-s2b-browsers" title={l.browserBoard} subtitle={preliminary} table={browserBoardTables} tableLabel={labels.tablesToggle}>
		<Board caption={l.browserBoard} rowHeader={h.browser} columns={browserColumns} rows={browserBoardRows} />
	</ChartFigure>
	<ChartFigure id="chart-s2b-routes" title={l.setupBoard} subtitle={preliminary} table={setupBoardTables} tableLabel={labels.tablesToggle}>
		<Board caption={l.setupBoard} rowHeader={l.setupHeader} columns={setupColumns} rows={setupBoardRows} />
	</ChartFigure>
</StageSection>
