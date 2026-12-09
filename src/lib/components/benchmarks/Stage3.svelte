<script lang="ts">
	import { stage3, type BrowserId, type DriverId, type DriverPhases, type MatrixStatus } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, browserFill, browserName, driverFill, median, num, optionalNum, type ChartRow, type LegendItem } from './format.js';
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


	const bothFull = stage3.bskComparisons.filter(({ cli, mcp }) => cli.passed === cli.total && mcp.passed === mcp.total);
	const bskSideRows = (side: 'cli' | 'mcp'): ChartRow[] =>
		[...stage3.bskComparisons]
			.sort((a, b) => a[side].medianBatteryS - b[side].medianBatteryS)
			.map((row) => ({
				id: row.browser,
				label: browserName(row.browser),
				value: row[side].medianBatteryS,
				display: `${num(row[side].medianBatteryS, 2)} ${labels.units.seconds}`,
				note: row[side].passed < row[side].total ? `${row[side].passed}/${row[side].total}` : undefined,
				fill: browserFill(row.browser)
			}));
	const bskCards = [
		{ id: 'chart-s3-bsk', title: l.bskCliChart, rows: bskSideRows('cli') },
		{ id: 'chart-s3-bsk-mcp', title: l.bskMcpChart, rows: bskSideRows('mcp') }
	];
	const replyKB = (side: 'cli' | 'mcp'): number => median(bothFull.map((row) => row[side].compactTaskRepliesB)) / 1000;
	const replyRows: ChartRow[] = (['cli', 'mcp'] as const)
		.map((side) => ({
			id: side,
			label: side === 'cli' ? 'BrowserSkill CLI' : 'BrowserSkill MCP',
			value: replyKB(side),
			display: `${num(replyKB(side), 1)} KB`,
			fill: driverFill(side === 'cli' ? 'bsk-cli' : 'bsk-mcp')
		}))
		.sort((a, b) => a.value - b.value);

	const speedRows: ChartRow[] = stage3.drivers
		.map((driver) => ({ driver, phases: stage3.phases.filter((phase) => phase.driver === driver.id) }))
		.filter(({ phases }) => phases.length)
		.map(({ driver, phases }) => {
			const value = median(phases.map((phase) => phase.taskS));
			return {
				id: driver.id,
				label: driver.name,
				value,
				display: `${num(value, 2)} ${labels.units.seconds}`,
				fill: driverFill(driver.id),
				details: phases.map((phase) => `${browserName(phase.browser)}: ${num(phase.taskS, 2)} ${labels.units.seconds}`)
			};
		})
		.sort((a, b) => a.value - b.value);

	type PhaseField = 'coldStartMs' | 'warmStartMs' | 'shutdownMs';

	const phaseRows = (field: PhaseField): ChartRow[] =>
		stage3.drivers
			.map((driver) => {
				const measured = stage3.phases.filter(
					(phase): phase is DriverPhases & Record<PhaseField, number> => phase.driver === driver.id && phase[field] !== null
				);
				return { driver, measured, value: measured.length ? median(measured.map((phase) => phase[field])) : null };
			})
			.filter((entry) => entry.value !== null)
			.sort((a, b) => (a.value ?? 0) - (b.value ?? 0))
			.map(({ driver, measured, value }) => ({
				id: driver.id,
				label: driver.name,
				value: value ?? 0,
				display: `${num(value ?? 0)} ${labels.units.ms}`,
				fill: driverFill(driver.id),
				details: measured.map((phase) => `${browserName(phase.browser)}: ${num(phase[field])} ${labels.units.ms}`)
			}));

	const phaseCharts = [
		{ id: 'chart-s3-cold', title: l.coldChart, axis: l.coldAxis, rows: phaseRows('coldStartMs') },
		{ id: 'chart-s3-warm', title: l.warmChart, axis: l.warmAxis, rows: phaseRows('warmStartMs') },
		{ id: 'chart-s3-shutdown', title: l.shutdownChart, axis: l.shutdownAxis, rows: phaseRows('shutdownMs') }
	];

	const phaseOf = (browser: BrowserId, driver: DriverId): DriverPhases | undefined =>
		stage3.phases.find((phase) => phase.browser === browser && phase.driver === driver);
	const optionalMs = (value: number | null | undefined): string => (value == null ? labels.values.notAvailable : num(value));
</script>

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
				<th scope="col" class="num">{h.medianBattery}</th>
				<th scope="col" class="num">{h.calls}</th>
				<th scope="col" class="num">{h.replies}</th>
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
						<td class="num">{phase ? num(phase.taskS, 2) : labels.values.notAvailable}</td>
						<td class="num">{optionalMs(phase?.coldStartMs)}</td>
						<td class="num">{optionalMs(phase?.warmStartMs)}</td>
						<td class="num">{optionalMs(phase?.shutdownMs)}</td>
						<td class="num">{num(row.medianBatteryS, 2)}</td>
						<td class="num">{optionalNum(row.nativeTaskCalls)}</td>
						<td class="num">{optionalNum(row.nativeTaskRepliesKiB, 1)}</td>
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
				<th scope="col" class="num">{h.medianBattery}</th>
				<th scope="col" class="num">{h.calls}</th>
				<th scope="col" class="num">{h.replies}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage3.localCohorts as row (`${row.browser}-${row.driver}`)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{driverName(row.driver)}</td>
					<td class="num">{row.passed}/{row.total}</td>
					<td class="num">{num(row.taskS, 2)}</td>
					<td class="num">{num(row.coldStartMs)}</td>
					<td class="num">{num(row.warmStartMs)}</td>
					<td class="num">{num(row.shutdownMs)}</td>
					<td class="num">{num(row.medianBatteryS, 2)}</td>
					<td class="num">{optionalNum(row.nativeTaskCalls)}</td>
					<td class="num">{optionalNum(row.nativeTaskRepliesKiB, 1)}</td>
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
				<th scope="col" class="num">{h.paired}</th>
				<th scope="col" class="num">{h.cliReplies}</th>
				<th scope="col" class="num">{h.mcpReplies}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage3.bskComparisons as row (row.browser)}
				{@const n = row.note ? bskNoteIndex.get(row.note) : undefined}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td class="num">{row.cli.passed}/{row.cli.total}{n ? `*${n}` : ''}</td>
					<td class="num">{num(row.cli.medianBatteryS, 3)}</td>
					<td class="num">{row.mcp.passed}/{row.mcp.total}{n ? `*${n}` : ''}</td>
					<td class="num">{num(row.mcp.medianBatteryS, 3)}</td>
					<td class="num">{num(row.medianPairedCliMinusMcpS, 3)}</td>
					<td class="num">{num(row.cli.compactTaskRepliesB)}</td>
					<td class="num">{num(row.mcp.compactTaskRepliesB)}</td>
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
	<div class="phase-grid">
		<ChartFigure id="chart-s3-drivers" title={l.speedChart} subtitle={l.speedSubtitle} table={cohortTables} tableLabel={labels.tablesToggle}>
			<RankedBars rows={speedRows} title={l.speedChart} ranked />
		</ChartFigure>
		{#each phaseCharts as chart (chart.id)}
			<ChartFigure id={chart.id} title={chart.title} subtitle={chart.axis}>
				<RankedBars rows={chart.rows} title={chart.title} ranked />
			</ChartFigure>
		{/each}
	</div>

	<ChartFigure id="chart-s3-matrix" title={l.gridTitle} subtitle={l.gridSubtitle} legend={gridLegend} table={matrixNotes} tableLabel={l.reasons}>
		<div class="grid-scroll">
			<table class="pass-grid">
				<caption class="visually-hidden">{l.matrixTable}</caption>
				<thead>
					<tr>
						<th scope="col"><span class="visually-hidden">{h.browser}</span></th>
						{#each stage3.drivers as driver (driver.id)}
							<th scope="col">{driver.name}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each stage3.matrix as row (row.browser)}
						<tr>
							<th scope="row"><span class="swatch" style:background={browserFill(row.browser)}></span>{browserName(row.browser)}</th>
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

	<div class="phase-grid">
		{#each bskCards as card, index (card.id)}
			<ChartFigure id={card.id} title={card.title} subtitle={l.bskSubtitle} table={index === 0 ? bskTable : undefined}>
				<RankedBars rows={card.rows} title={card.title} domain={[0, 30]} ranked />
			</ChartFigure>
		{/each}
		<ChartFigure id="chart-s3-bsk-replies" title={l.replyChart} subtitle={l.replySubtitle}>
			<RankedBars rows={replyRows} title={l.replyChart} ranked />
		</ChartFigure>
	</div>
</StageSection>

<style>
	.phase-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 1rem;
		align-items: start;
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
