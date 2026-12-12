<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { driverPoints, timeTicks, tokenTicks } from './driver-plot.js';
	import type { OrdinaryTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage3b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import FrontierPlot, { type FrontierPoint } from './FrontierPlot.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserName, driverFill, fraction, num, optionalNum, taskName } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage3b;
	const h = l.headers;
	const taskIds: OrdinaryTaskId[] = ['T0', 'T1', 'T2a', 'T2b', 'T2c', 'T3', 'T4'];
	const rows = [...stage3b.rows].sort((a, b) => a.taskSeriesS - b.taskSeriesS);

	const notes = rows.flatMap((row) => (row.note ? [row.note] : []));

	const expanded = new SvelteSet<string>();
	const frontierPoints: FrontierPoint[] = driverPoints.map(({ id, name, x, y, browser, passed }) => ({
		id, label: name, x, y,
		fill: driverFill(id),
		details: [browserName(browser), `${num(y, 2)} ${labels.units.seconds}`, `${num(x)} ${h.tokens.toLowerCase()}`, fraction(passed)]
	}));

	const maxTime = Math.max(...rows.map((row) => row.taskSeriesS));
	const minTokens = Math.min(...rows.flatMap((row) => (row.estimatedTokens === null ? [] : [row.estimatedTokens])));
	const rankOf = rows.map((row) => {
		const shown = num(row.taskSeriesS, 2);
		const first = rows.findIndex((other) => num(other.taskSeriesS, 2) === shown);
		const tied = rows.filter((other) => num(other.taskSeriesS, 2) === shown).length > 1;
		return `${tied ? '=' : ''}${first + 1}`;
	});
	const compact = (value: number): string => (value >= 1000 ? `${num(value / 1000)}k` : num(value));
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

{#snippet detailTables()}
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
	{@render taskTable()}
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
{/snippet}

<StageSection id="stage-3b" copy={agentBrowsersCopy.stages.stage3b}>
	<details id="chart-s3b-frontier" class="expanded">
		<summary>{l.frontierChart} <span>{l.frontierSubtitle}</span></summary>
		<FrontierPlot
			points={frontierPoints}
			title={l.frontierChart}
			xLabel={l.frontierX}
			yLabel={l.frontierY}
			xBetter="low"
			yBetter="low"
			xLog
			yLog
			xDomain={[tokenTicks[0], tokenTicks[tokenTicks.length - 1]]}
			yDomain={[timeTicks[0], timeTicks[timeTicks.length - 1]]}
			xTicks={tokenTicks}
			yTicks={timeTicks}
			xFormat={compact}
			betterLabel={l.better}
			frontierLabel={l.frontierLine}
			fadedLabel={l.frontierFaded}
			height={460}
		/>
	</details>

	<ChartFigure id="chart-s3b-drivers" title={l.taskChart} subtitle={l.taskAxis} table={detailTables} tableLabel={labels.tablesToggle}>
		<div class="board-scroll">
			<table class="board">
				<caption class="visually-hidden">{l.taskChart}</caption>
				<thead>
					<tr>
						<th scope="col" class="rank">#</th>
						<th scope="col">{h.driver}</th>
						<th scope="col" class="browser">{h.browser}</th>
						<th scope="col" class="time">{h.taskSeries}</th>
						<th scope="col" class="num">{h.tokens}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as row, index (row.id)}
						{@const open = expanded.has(row.id)}
						<tr>
							<td class="rank">{rankOf[index]}</td>
							<th scope="row">
								<button
									type="button"
									class="name"
									aria-label="{row.driverName} / {browserName(row.browser)}"
									aria-expanded={open}
									aria-controls={open ? `timing-${row.id}` : undefined}
									onclick={() => open ? expanded.delete(row.id) : expanded.add(row.id)}
								>
									<span class="arrow" aria-hidden="true">{open ? '▾' : '▸'}</span>{row.driverName}
								</button>
								<span class="sub mobile">{browserName(row.browser)}</span>
							</th>
							<td class="browser">{browserName(row.browser)}</td>
							<td class={['time', { best: index === 0 }]}>
								<span class="cell">
									<span class="meter" style:--w={row.taskSeriesS / maxTime} style:--fill={driverFill(row.driver)}></span>
									<span class="value">{num(row.taskSeriesS, 2)} {labels.units.seconds}</span>
									<span class="sub">{fraction(row.passed)}</span>
								</span>
							</td>
							<td class={['num', { best: row.estimatedTokens === minTokens }]}>{optionalNum(row.estimatedTokens)}</td>
						</tr>
						{#if open}
							<tr id="timing-{row.id}">
								<td colspan="5">
									<dl>
										<div><dt>{h.version}</dt><dd>{row.driverVersion}</dd></div>
										{#each taskIds as task (task)}
											<div><dt>{taskName(task)}</dt><dd>{num(row.taskMedianS[task], 3)} s</dd></div>
										{/each}
										<div><dt>{h.teardown}</dt><dd>{optionalNum(row.teardownS, 3)}</dd></div>
									</dl>
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
	</ChartFigure>
</StageSection>

<style>
	.footnote {
		margin: 0.25rem 0 0.6rem;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.board-scroll {
		overflow-x: auto;
	}

	.board {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
	}

	.board thead th {
		padding: 0 0.75rem 0.6rem;
		border-bottom: 1px solid var(--border-strong);
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-align: left;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.board thead th.num {
		text-align: right;
	}

	.board tbody tr {
		border-bottom: 1px solid var(--border);
	}

	.board tbody tr:hover {
		background: color-mix(in oklab, var(--surface-2) 70%, transparent);
	}

	.board td,
	.board tbody th {
		padding: 0.55rem 0.75rem;
		vertical-align: top;
		text-align: left;
		color: var(--fg);
	}

	.board .rank {
		width: 2.5rem;
		padding-right: 0;
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--fg-muted);
	}

	.board tbody th {
		font-weight: 500;
		color: var(--fg-strong);
		white-space: nowrap;
	}

	.expanded {
		padding: 0.8rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.expanded summary {
		font: 500 0.9rem/1.5 var(--mono);
		color: var(--fg-strong);
		cursor: pointer;
	}

	.expanded summary span {
		color: var(--fg-muted);
		margin-left: 0.5rem;
		font-size: 0.74rem;
	}

	.name {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		min-height: 2rem;
		padding: 0;
		border: 0;
		text-align: left;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.name:hover, .name:focus-visible, .arrow, summary:hover {
		color: var(--accent-strong);
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		padding: 0.9rem;
		background: var(--bg);
		overflow-wrap: anywhere;
	}

	dt { color: var(--fg-muted); }
	dd { color: var(--fg-strong); }
	.board .mobile { display: none; }

	.sub {
		display: block;
		margin-top: 0.15rem;
		font-size: 0.68rem;
		font-weight: 400;
		color: var(--fg-muted);
	}

	.board tbody th .sub {
		padding-left: 1.15rem;
	}

	.board .time {
		width: 40%;
		min-width: 14rem;
	}

	.cell {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 4.5rem;
		column-gap: 0.75rem;
		align-items: center;
	}

	.meter {
		position: relative;
		height: 0.6rem;
		border-radius: 999px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 1px var(--border);
	}

	.meter::after {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: calc(var(--w) * 100%);
		border-radius: 999px;
		background: var(--fill);
	}

	.cell .value {
		text-align: right;
		color: var(--fg-strong);
	}

	.cell .sub {
		grid-column: 1;
		margin-top: 0.1rem;
	}

	.board td.num {
		text-align: right;
	}

	.board td.best {
		background: color-mix(in oklab, var(--accent) 16%, transparent);
	}
	@media (max-width: 820px) {
		.board .rank, .board .browser { display: none; }
		.board .mobile { display: block; }
		.board { table-layout: auto; font-size: 0.72rem; }
		.board tbody th { white-space: normal; }
		.board .name { overflow-wrap: anywhere; min-height: auto; }
		.board .time { width: 29%; min-width: 0; }
		.board .num { width: 23%; }
		.board thead th, .board tbody th, .board td {
			padding: 0.65rem 0.2rem;
			overflow-wrap: anywhere;
		}
		.board thead th { letter-spacing: 0; }
		.cell { grid-template-columns: 1fr; gap: 0.3rem; text-align: right; }
		.cell .meter { grid-row: 2; height: 0.25rem; }
	}
</style>
