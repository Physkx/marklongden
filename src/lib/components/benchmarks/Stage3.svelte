<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import type { BrowserId, DriverId, MatrixStatus } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage3, sumOfTaskMedians, type DriverPhases } from '#lib/content/benchmarks/agent-browsers-drivers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import Comparison from './Comparison.svelte';
	import DataTable from './DataTable.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserFill, browserName, driverFill, fraction, median, num, optionalNum, type ChartRow, type LegendItem } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage3;
	const h = l.headers;
	const driverNames = new Map(stage3.drivers.map((driver) => [driver.id, driver.name]));
	const driverName = (id: DriverId): string => driverNames.get(id) ?? id;

	const statusLabel: Record<Exclude<MatrixStatus, 'measured'>, string> = {
		unverified: labels.chips.unverified,
		ineligible: labels.chips.ineligible,
		'not-run': labels.chips.notRun,
		incompatible: labels.chips.incompatible
	};

	const gridLegend: LegendItem[] = [
		{ label: l.gridAll, fill: 'color-mix(in oklab, var(--accent) 14%, var(--surface))' },
		{ label: l.gridSome, fill: 'color-mix(in oklab, var(--accent) 40%, var(--surface))' },
		{ label: l.gridNone, fill: 'var(--surface-2)' }
	];

	const reasons: string[] = [];
	const reasonNumber = new Map<string, number>();
	for (const row of stage3.matrix) {
		for (const driver of stage3.drivers) {
			const cell = row.cells[driver.id];
			if (cell.status !== 'measured' && !reasonNumber.has(cell.reason)) {
				reasons.push(cell.reason);
				reasonNumber.set(cell.reason, reasons.length);
			}
		}
	}

	const bskNotes: string[] = [];
	const bskNoteIndex = new Map<string, number>();
	for (const row of stage3.bskComparisons) {
		if (row.note && !bskNoteIndex.has(row.note)) {
			bskNotes.push(row.note);
			bskNoteIndex.set(row.note, bskNotes.length);
		}
	}

	const sides = ['cli', 'mcp'] as const;
	const bskSums = stage3.bskComparisons.map((row) => ({
		row,
		cli: sumOfTaskMedians(row.cli.taskMedianS),
		mcp: sumOfTaskMedians(row.mcp.taskMedianS)
	}));
	const pairedRows = [...bskSums].sort((a, b) => (a.cli ?? Infinity) - (b.cli ?? Infinity));
	const pairedMax = Math.max(...bskSums.flatMap((sums) => sides.map((side) => sums[side] ?? 0)));
	const bothFull = stage3.bskComparisons.filter(({ cli, mcp }) => cli.passed === cli.total && mcp.passed === mcp.total);
	const replyKB = (side: 'cli' | 'mcp'): number =>
		median(bothFull.flatMap((row) => (row[side].t1SyncCompactB === null ? [] : [row[side].t1SyncCompactB]))) / 1000;
	const replyRows: ChartRow[] = sides
		.map((side) => ({
			id: side,
			label: side === 'cli' ? 'BrowserSkill CLI' : 'BrowserSkill MCP',
			value: replyKB(side),
			display: `${num(replyKB(side), 1)} KB`,
			fill: driverFill(side === 'cli' ? 'bsk-cli' : 'bsk-mcp')
		}))
		.sort((a, b) => a.value - b.value);

	const bskViews = [
		{ id: 'timings', label: 'Five-task sum' },
		{ id: 'replies', label: 'Reply size', anchor: 'chart-s3-bsk-replies' }
	] as const;
	let bskView = $state<(typeof bskViews)[number]['id']>('timings');

	const metrics = [
		{ field: 'taskS', id: undefined, title: l.speedChart, short: 'Task', label: h.taskTime, axis: l.driversAxis },
		{ field: 'coldStartMs', id: 'chart-s3-cold', title: l.coldChart, short: 'Cold', label: h.coldStart, axis: l.coldAxis },
		{ field: 'warmStartMs', id: 'chart-s3-warm', title: l.warmChart, short: 'Warm', label: h.warmStart, axis: l.warmAxis },
		{ field: 'shutdownMs', id: 'chart-s3-shutdown', title: l.shutdownChart, short: 'Exit', label: h.shutdown, axis: l.shutdownAxis }
	] as const;

	const cohortSum = (browser: BrowserId, driver: DriverId): number | null => {
		const row = stage3.cohorts.find((cohort) => cohort.browser === browser)?.rows.find((entry) => entry.driver === driver);
		if (row) return sumOfTaskMedians(row.taskMedianS);
		const side = driver === 'bsk-cli' ? 'cli' : driver === 'bsk-mcp' ? 'mcp' : null;
		const bsk = side && stage3.bskComparisons.find((comparison) => comparison.browser === browser);
		return bsk && side ? sumOfTaskMedians(bsk[side].taskMedianS) : null;
	};

	const phaseValue = (phase: DriverPhases, field: (typeof metrics)[number]['field']): number | null =>
		field === 'taskS' ? cohortSum(phase.browser, phase.driver) : phase[field];

	const driverRows = stage3.drivers.flatMap((driver) => {
		const phases = stage3.phases.filter((phase) => phase.driver === driver.id);
		if (!phases.length) return [];
		const values = metrics.map(({ field }) => {
			const measured = phases.map((phase) => phaseValue(phase, field)).filter((value) => value !== null);
			return measured.length ? median(measured) : null;
		});
		return [{ driver, values }];
	});

	let selected = $state(0);
	let descending = $state(false);
	const sortedDrivers = $derived([...driverRows].sort((a, b) => {
		const left = a.values[selected];
		const right = b.values[selected];
		if (left === null) return right === null ? 0 : 1;
		if (right === null) return -1;
		return descending ? right - left : left - right;
	}));
	const selectedMax = $derived(Math.max(...driverRows.map(({ values }) => values[selected] ?? 0)));

	function sortDrivers(index: number) {
		descending = index === selected && !descending;
		selected = index;
	}

	function selectMetric() {
		const hash = location.hash.slice(1);
		if (hash === 'chart-s3-bsk-replies') bskView = 'replies';
		if (hash === 'chart-s3-bsk-mcp') bskView = 'timings';
		const index = metrics.findIndex((metric) => (metric.id ?? 'chart-s3-drivers') === hash);
		if (index >= 0) {
			selected = index;
			descending = false;
		}
	}

	afterNavigate(selectMetric);

	const phaseOf = (browser: BrowserId, driver: DriverId): DriverPhases | undefined =>
		stage3.phases.find((phase) => phase.browser === browser && phase.driver === driver);
	const optionalMs = (value: number | null | undefined): string => (value == null ? labels.values.notAvailable : num(value));
	const optionalS = (value: number | null): string => (value === null ? labels.values.notAvailable : num(value, 2));
</script>

<svelte:window onhashchange={selectMetric} />

{#snippet timing(value: number, maximum: number, digits: number)}
	<span class="timing">
		<span class="track" aria-hidden="true" style:--size={`${100 * value / maximum}%`}></span>
		{num(value, digits)}
	</span>
{/snippet}

{#snippet cohortTables()}
	<DataTable caption={l.cohortsTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.driver}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.taskTime}</th>
				<th scope="col" class="num">{h.coldStart}</th>
				<th scope="col" class="num">{h.warmStart}</th>
				<th scope="col" class="num">{h.shutdown}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage3.cohorts as cohort (cohort.browser)}
				{#each cohort.rows as row (row.driver)}
					{@const phase = phaseOf(cohort.browser, row.driver)}
					<tr style:--row={browserFill(cohort.browser)}>
						<th scope="row">{browserName(cohort.browser)}</th>
						<td>{driverName(row.driver)}</td>
						<td class="num">{row.passed}/{row.total}</td>
						<td class="num">{optionalS(sumOfTaskMedians(row.taskMedianS))}</td>
						<td class="num">{optionalMs(phase?.coldStartMs)}</td>
						<td class="num">{optionalMs(phase?.warmStartMs)}</td>
						<td class="num">{optionalMs(phase?.shutdownMs)}</td>
					</tr>
				{/each}
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.localCohortsTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.driver}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.taskTime}</th>
				<th scope="col" class="num">{h.coldStart}</th>
				<th scope="col" class="num">{h.warmStart}</th>
				<th scope="col" class="num">{h.shutdown}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage3.localCohorts as row (`${row.browser}-${row.driver}`)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{driverName(row.driver)}</td>
					<td class="num">{row.passed}/{row.total}</td>
					<td class="num">{optionalS(sumOfTaskMedians(row.taskMedianS))}</td>
					<td class="num">{num(row.coldStartMs)}</td>
					<td class="num">{num(row.warmStartMs)}</td>
					<td class="num">{num(row.shutdownMs)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet matrixNotes()}
	<p class="same-mac-note">{l.matrixSameMacNote}</p>
	<ul class="reasons">
		{#each reasons as reason, index (reason)}
			<li id="reason-{index + 1}"><span class="fn-mark">*{index + 1}</span> {taskText(reason)}</li>
		{/each}
	</ul>
{/snippet}

{#snippet bskTable()}
	<DataTable caption={l.bskTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.cliPassed}</th>
				<th scope="col" class="num">{h.cliMedian}</th>
				<th scope="col" class="num">{h.mcpPassed}</th>
				<th scope="col" class="num">{h.mcpMedian}</th>
				<th scope="col" class="num">{h.cliReplies}</th>
				<th scope="col" class="num">{h.mcpReplies}</th>
			</tr>
		</thead>
		<tbody>
			{#each bskSums as { row, cli, mcp } (row.browser)}
				{@const n = row.note ? bskNoteIndex.get(row.note) : undefined}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td class="num">{row.cli.passed}/{row.cli.total}{n ? `*${n}` : ''}</td>
					<td class="num">{optionalS(cli)}</td>
					<td class="num">{row.mcp.passed}/{row.mcp.total}{n ? `*${n}` : ''}</td>
					<td class="num">{optionalS(mcp)}</td>
					<td class="num">{optionalNum(row.cli.t1SyncCompactB)}</td>
					<td class="num">{optionalNum(row.mcp.t1SyncCompactB)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	{#if bskNotes.length}
		<ul class="reasons">
			{#each bskNotes as note, index (note)}
				<li><span class="fn-mark">*{index + 1}</span> {taskText(note)}</li>
			{/each}
		</ul>
	{/if}
{/snippet}

<StageSection id="stage-3" copy={agentBrowsersCopy.stages.stage3}>
	<ChartFigure id="chart-s3-drivers" title="Driver timings" subtitle="Median across browsers" table={cohortTables} tableLabel={labels.tablesToggle}>
		<div class="comparison">
			<table class="drivers" aria-label="Median driver timings across browsers">
				<thead>
					<tr>
						<th scope="col">{h.driver}</th>
						{#each metrics as metric, index (metric.field)}
							{@const active = selected === index}
							<th scope="col" id={metric.id} aria-sort={active ? descending ? 'descending' : 'ascending' : undefined}>
								<button type="button" aria-label={metric.label} title={metric.axis} onclick={() => sortDrivers(index)}>
									<span class="full">{metric.title}</span><span class="short">{metric.short}</span>
									<span class="unit">({metric.field === 'taskS' ? labels.units.seconds : labels.units.ms})
										<span aria-hidden="true">{active ? descending ? '↓' : '↑' : '↕'}</span>
									</span>
								</button>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each sortedDrivers as { driver, values } (driver.id)}
						<tr style:--fill={driverFill(driver.id)}>
							<th scope="row">{driver.name}</th>
							{#each metrics as metric, index (metric.field)}
								{@const value = values[index]}
								{@const digits = metric.field === 'taskS' ? 2 : 0}
								<td class={{ missing: value === null }}>
									{#if selected === index && value !== null}
										{@render timing(value, selectedMax, digits)}
									{:else}
										{optionalNum(value, digits)}
									{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</ChartFigure>

	<ChartFigure id="chart-s3-matrix" title={l.gridTitle} subtitle={l.gridSubtitle} legend={gridLegend} table={matrixNotes} tableLabel={l.reasons}>
		<div class="grid-scroll">
			<table class="pass-grid">
				<caption class="visually-hidden">{l.matrixTable}</caption>
				<thead>
					<tr>
						<th scope="col"><span class="visually-hidden">{h.browser}</span></th>
						{#each stage3.drivers as driver (driver.id)}
							<th scope="col" translate="no">{driver.name}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each stage3.matrix as row (row.browser)}
						<tr>
							<th scope="row" translate="no"><span class="swatch" style:background={browserFill(row.browser)}></span>{browserName(row.browser)}</th>
							{#each stage3.drivers as driver (driver.id)}
								{@const cell = row.cells[driver.id]}
								{#if cell.status === 'measured'}
									<td class={cell.passed === cell.total ? 'all' : 'some'}>{cell.passed}/{cell.total}</td>
								{:else}
									<td class="none" title={taskText(cell.reason)}>{statusLabel[cell.status]}<sup>*{reasonNumber.get(cell.reason)}</sup></td>
								{/if}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</ChartFigure>

	<ChartFigure id="chart-s3-bsk" title={l.bskTable} subtitle={bskView === 'timings' ? l.bskSubtitle : l.replySubtitle} table={bskTable}>
		<Comparison label={l.bskTable} choices={bskViews} bind:active={bskView}>
			{#if bskView === 'timings'}
				<div class="comparison">
					<table class="paired" aria-label="BrowserSkill sums of five task medians in seconds">
						<thead>
							<tr>
								<th scope="col">{h.browser}</th>
								<th scope="col" aria-sort="ascending">CLI</th>
								<th scope="col" id="chart-s3-bsk-mcp">MCP</th>
							</tr>
						</thead>
						<tbody>
							{#each pairedRows as sums (sums.row.browser)}
								<tr style:--fill={browserFill(sums.row.browser)}>
									<th scope="row" translate="no">{browserName(sums.row.browser)}</th>
									{#each sides as side (side)}
										{@const result = sums.row[side]}
										{@const seconds = sums[side]}
										<td class={{ missing: seconds === null }}>
											{#if seconds === null}
												{labels.values.notAvailable}
											{:else}
												{@render timing(seconds, pairedMax, 2)}
											{/if}
											{#if result.passed < result.total}
												<small>{fraction(result)} <span class="visually-hidden">checks passed</span></small>
											{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<RankedBars rows={replyRows} title={l.replyChart} ranked />
			{/if}
		</Comparison>
	</ChartFigure>
</StageSection>

<style>
	.comparison {
		container-type: inline-size;
	}

	.comparison table {
		width: 100%;
		table-layout: fixed;
		border-collapse: collapse;
		font-family: var(--mono);
		font-size: 0.8rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.4;
	}

	.comparison th,
	.comparison td {
		padding: 0.65rem 0 0.65rem 1rem;
		text-align: right;
		border-bottom: 1px solid var(--border);
	}

	.comparison th {
		font-weight: 500;
	}

	.comparison th:first-child {
		width: 24%;
		padding-left: 0;
		text-align: left;
		overflow-wrap: anywhere;
	}

	.comparison thead th {
		font-size: 0.74rem;
		vertical-align: bottom;
		scroll-margin-top: 5rem;
	}

	.comparison tbody th,
	.timing {
		color: var(--fg-strong);
	}

	.comparison tbody tr:hover {
		background: var(--surface-2);
	}

	.drivers thead th:not(:first-child) {
		padding-block: 0;
	}

	.drivers button {
		width: 100%;
		padding: 0.65rem 0;
		min-height: 2.75rem;
		border: none;
		background: transparent;
		text-align: inherit;
		font: inherit;
		color: inherit;
		cursor: pointer;
	}

	.drivers [aria-sort] button,
	.drivers button:hover,
	.drivers button:focus-visible,
	.paired small {
		color: var(--accent-strong);
	}

	.short {
		display: none;
	}

	.unit {
		white-space: nowrap;
	}

	.timing {
		display: grid;
		grid-template-columns: 1fr 5ch;
		align-items: center;
		gap: 0.6rem;
	}

	.paired .timing {
		grid-template-columns: 1fr 6ch;
	}

	.track {
		height: 0.42rem;
		border-radius: 1rem;
		background: linear-gradient(to right, var(--fill) var(--size), var(--border) var(--size));
	}

	.paired small {
		display: block;
		margin-top: 0.2rem;
	}

	@container (max-width: 46rem) {
		.comparison th,
		.comparison td {
			padding-left: 0.4rem;
		}

		.unit {
			display: block;
		}

		.timing,
		.paired .timing {
			grid-template-columns: 1fr;
			gap: 0.25rem;
		}

		.track {
			grid-row: 2;
			height: 0.25rem;
		}
	}

	@container (max-width: 32rem) {
		.comparison table {
			font-size: 0.72rem;
		}

		.comparison thead th {
			font-size: 0.68rem;
		}

		.comparison th:first-child {
			width: 31%;
		}

		.comparison th,
		.comparison td {
			padding-left: 0.22rem;
		}

		.full {
			display: none;
		}

		.short {
			display: inline;
		}
	}

	@container (max-width: 285px) {
		.drivers .unit span {
			display: block;
		}
	}

	.grid-scroll {
		overflow-x: auto;
	}

	.pass-grid {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0.3rem;
		font-family: var(--mono);
		font-size: 0.74rem;
		font-variant-numeric: tabular-nums;
	}

	.pass-grid thead th {
		padding: 0 0.25rem 0.35rem;
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		text-align: center;
		vertical-align: bottom;
		color: var(--fg-muted);
	}

	.pass-grid tbody th {
		padding-right: 0.6rem;
		font-weight: 500;
		text-align: left;
		white-space: nowrap;
		color: var(--fg-strong);
	}

	.swatch {
		display: inline-block;
		width: 0.55rem;
		height: 0.55rem;
		margin-right: 0.55rem;
		border-radius: 2px;
	}

	.pass-grid td {
		padding: 0.35rem 0.4rem;
		border-radius: 4px;
		text-align: center;
		white-space: nowrap;
	}

	.pass-grid td.all {
		background: color-mix(in oklab, var(--accent) 14%, var(--surface));
		color: var(--fg);
	}

	.pass-grid td.some {
		background: color-mix(in oklab, var(--accent) 40%, var(--surface));
		box-shadow: inset 0 0 0 1px var(--accent);
		font-weight: 600;
		color: var(--fg-strong);
	}

	.pass-grid td.none {
		background: var(--surface-2);
		box-shadow: inset 0 0 0 1px var(--border);
		font-size: 0.66rem;
		color: var(--fg-muted);
		cursor: help;
	}

	.pass-grid sup {
		margin-left: 0.15rem;
		font-size: 0.6rem;
		color: var(--accent);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.same-mac-note {
		margin: 0.35rem 0 0;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}

	.reasons {
		display: grid;
		gap: 0.3rem;
		margin: 0.5rem 0 0.75rem;
		padding-left: 0;
		list-style: none;
		font-size: 0.9rem;
		color: var(--fg-muted);
	}

	.reasons li {
		scroll-margin-top: 1rem;
	}

	.fn-mark {
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--accent);
	}
</style>
