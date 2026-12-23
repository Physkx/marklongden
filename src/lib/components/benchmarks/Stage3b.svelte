<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import type { OrdinaryTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage3b, sumOfTaskMedians } from '#lib/content/benchmarks/agent-browsers-drivers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserName, driverFill, fraction, num, optionalNum, taskName } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage3b;
	const h = l.headers;
	const taskIds: OrdinaryTaskId[] = ['T1', 'T2a', 'T2b', 'T3', 'T4'];
	const rows = stage3b.rows
		.map((row) => ({ ...row, taskSumS: sumOfTaskMedians(row.taskMedianS) ?? 0 }))
		.sort((a, b) => a.taskSumS - b.taskSumS);

	const leaders = 6;

	const notes = rows.flatMap((row) => (row.note ? [row.note] : []));

	const expanded = new SvelteSet<string>();

	const maxTime = Math.max(...rows.map((row) => row.taskSumS));
	const rankOf = rows.map((row) => {
		const shown = num(row.taskSumS, 2);
		const first = rows.findIndex((other) => num(other.taskSumS, 2) === shown);
		const tied = rows.filter((other) => num(other.taskSumS, 2) === shown).length > 1;
		return `${tied ? '=' : ''}${first + 1}`;
	});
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
					<th scope="row" translate="no">{row.driverName}</th>
					<td translate="no">{browserName(row.browser)}</td>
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
				<th scope="col" class="num">{labels.stage3.headers.coldStart}</th>
				<th scope="col" class="num">{h.warmOpen}</th>
				<th scope="col" class="num">{h.warmClose}</th>
				<th scope="col" class="num">{h.teardown}</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.id)}
				<tr style:--row={driverFill(row.driver)}>
					<th scope="row" translate="no">{row.driverName}</th>
					<td class="num" translate="no">{row.driverVersion}</td>
					<td translate="no">{browserName(row.browser)} {row.browserVersion}</td>
					<td class="num">{fraction(row.passed)}{row.note ? '*' : ''}</td>
					<td class="num">{num(row.taskSumS, 3)}</td>
					<td class="num">{optionalNum(row.coldLaunchMs ?? null)}</td>
					<td class="num">{optionalNum(row.warmOpenMs)}</td>
					<td class="num">{optionalNum(row.warmCloseMs)}</td>
					<td class="num">{optionalNum(row.teardownS, 3)}</td>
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
				<th scope="col" class="num">{h.warmOpen}</th>
				<th scope="col" class="num">{h.warmClose}</th>
				<th scope="col" class="num">{h.teardown}</th>
				<th scope="col" class="wide">{h.earlier}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage3b.separateHarness as row (row.id)}
				<tr>
					<th scope="row" translate="no">{row.name}</th>
					<td class="num" translate="no">{row.version}</td>
					<td translate="no">{browserName(row.browser)} {row.browserVersion}</td>
					<td class="num">{fraction(row.passed)}</td>
					<td class="num">{row.fullRuns}</td>
					<td class="num">{num(row.warmOpenMs)}</td>
					<td class="num">{num(row.warmCloseMs)}</td>
					<td class="num">{num(row.teardownS, 3)}</td>
					<td>{taskText(row.earlier)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet board(count: number, scope: string)}
	<div class="board-scroll">
		<table class="board">
			<caption class="visually-hidden">{l.taskChart}</caption>
			<thead>
				<tr>
					<th scope="col" class="rank">#</th>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="browser">{h.browser}</th>
					<th scope="col" class="time">{h.taskSeries}</th>
				</tr>
			</thead>
			<tbody>
				{#each rows.slice(0, count) as row, index (row.id)}
					{@const key = `${scope}-${row.id}`}
					{@const open = expanded.has(key)}
					<tr>
						<td class="rank" translate="no">{rankOf[index]}</td>
						<th scope="row">
							<button
								type="button"
								class="name"
								aria-label="{row.driverName} / {browserName(row.browser)}"
								aria-expanded={open}
								aria-controls={open ? `timing-${key}` : undefined}
								translate="no"
								onclick={() => open ? expanded.delete(key) : expanded.add(key)}
							>
								<span class="arrow" aria-hidden="true">{open ? '▾' : '▸'}</span>{row.driverName}
							</button>
							<span class="sub mobile" translate="no">{browserName(row.browser)}</span>
						</th>
						<td class="browser" translate="no">{browserName(row.browser)}</td>
						<td class={['time', { best: index === 0 }]}>
							<span class="cell">
								<span class="meter" style:--w={row.taskSumS / maxTime} style:--fill={driverFill(row.driver)}></span>
								<span class="value" translate="no">{num(row.taskSumS, 2)} {labels.units.seconds}</span>
								<span class="sub" translate="no">{fraction(row.passed)}</span>
							</span>
						</td>
					</tr>
					{#if open}
						<tr id="timing-{key}">
							<td colspan="4">
								<dl>
									<div><dt>{h.version}</dt><dd translate="no">{row.driverVersion}</dd></div>
									{#each taskIds as task (task)}
										<div><dt>{taskName(task)}</dt><dd translate="no">{num(row.taskMedianS[task], 3)} s</dd></div>
									{/each}
									<div><dt>{h.teardown}</dt><dd translate="no">{optionalNum(row.teardownS, 3)}</dd></div>
								</dl>
							</td>
						</tr>
					{/if}
				{/each}
			</tbody>
		</table>
	</div>
{/snippet}

<StageSection id="stage-3b" copy={agentBrowsersCopy.stages.stage3b}>
	<ChartFigure id="chart-s3b-drivers" title={l.taskChart} table={detailTables} tableLabel={labels.tablesToggle}>
		<div class="leaders">{@render board(leaders, 'top')}</div>
		<details class="all-routes">
			<summary>All {rows.length} local routes</summary>
			{@render board(rows.length, 'all')}
		</details>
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

	.leaders:has(+ .all-routes[open]) {
		display: none;
	}

	.all-routes summary {
		width: fit-content;
		margin-top: 0.75rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--fg-muted);
		cursor: pointer;
	}

	.all-routes summary:hover,
	.all-routes summary:focus-visible {
		color: var(--accent-strong);
	}

	.all-routes[open] summary {
		margin: 0 0 0.75rem;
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

	.name:hover, .name:focus-visible, .arrow {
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

	.board td.best {
		background: color-mix(in oklab, var(--accent) 16%, transparent);
	}
	@media (max-width: 820px) {
		.board .rank, .board .browser { display: none; }
		.board .mobile { display: block; }
		.board { table-layout: auto; font-size: 0.72rem; }
		.board tbody th { white-space: normal; }
		.board .name { overflow-wrap: anywhere; min-height: auto; }
		.board .time { width: 40%; min-width: 0; }
		.board thead th, .board tbody th, .board td {
			padding: 0.65rem 0.2rem;
			overflow-wrap: anywhere;
		}
		.board thead th { letter-spacing: 0; }
		.cell { grid-template-columns: 1fr; gap: 0.3rem; text-align: right; }
		.cell .meter { grid-row: 2; height: 0.25rem; }
	}
</style>
