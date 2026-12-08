<script lang="ts">
	import { stage3, type BrowserId, type DriverId, type DriverPhases, type MatrixStatus } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { taskText, browserFill, browserName, driverFill, median, num, optionalNum, type ChartRow } from './format.js';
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

	const phaseBrowsers = [...new Set(stage3.phases.map((phase) => phase.browser))];

	const bskPartialRows: ChartRow[] = stage3.bskComparisons
		.filter(({ cli, mcp }) => cli.passed < cli.total || mcp.passed < mcp.total)
		.flatMap(({ browser, cli, mcp }) => [
			{ browser, driver: 'bsk-cli' as const, result: cli },
			{ browser, driver: 'bsk-mcp' as const, result: mcp }
		])
		.map(({ browser, driver, result }) => ({
			id: `${browser}-${driver}`,
			label: `${browserName(browser)} · ${driver === 'bsk-cli' ? 'CLI' : 'MCP'}`,
			value: result.medianBatteryS,
			display: `${num(result.medianBatteryS, 3)} ${labels.units.seconds}`,
			note: `${result.passed}/${result.total} passed`,
			fill: driverFill(driver)
		}));

	const panels = phaseBrowsers.map((browser) => ({
		browser,
		rows: stage3.phases
			.filter((phase) => phase.browser === browser)
			.sort((a, b) => a.taskS - b.taskS)
			.map(
				(phase): ChartRow => ({
					id: phase.driver,
					label: driverName(phase.driver),
					value: phase.taskS,
					display: `${num(phase.taskS, 2)} ${labels.units.seconds}`,
					fill: driverFill(phase.driver)
				})
			)
	}));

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

<StageSection id="stage-3" copy={agentBrowsersCopy.stages.stage3}>
	<ChartFigure id="chart-s3-drivers" title={l.driversChart} footnote={labels.platformNote} table={cohortTables}>
		<div class="multiples">
			{#each panels as panel (panel.browser)}
				<div class="panel">
					<p class="panel-title">{browserName(panel.browser)}</p>
					<HBarChart
						rows={panel.rows}
						domain={[0, 20]}
						axisLabel={l.driversAxis}
						title="{l.driversChart}: {browserName(panel.browser)}"
						ticks={5}
					/>
				</div>
			{/each}
		</div>
	</ChartFigure>

	<div class="phase-grid">
		{#each phaseCharts as chart (chart.id)}
			<ChartFigure id={chart.id} title={chart.title}>
				<HBarChart rows={chart.rows} axisLabel={chart.axis} title={chart.title} ticks={3} tickFormat={(v) => num(v)} />
			</ChartFigure>
		{/each}
	</div>

	<div class="card">
		<DataTable caption={l.matrixTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					{#each stage3.drivers as driver (driver.id)}
						<th scope="col" class="num">{driver.name}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each stage3.matrix as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						{#each stage3.drivers as driver (driver.id)}
							{@const cell = row.cells[driver.id]}
							<td class="num">
								{#if cell.status === 'measured'}
									{cell.passed}/{cell.total}{cell.topology === 'same-mac' ? '*' : ''}
								{:else}
									<StatusChip label={statusLabel[cell.status]} reason={cell.reason} note={reasonNumber.get(cell.reason)} />
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p class="reasons-title">{l.reasons}</p>
		<p class="same-mac-note">{l.matrixSameMacNote}</p>
		<ul class="reasons">
			{#each reasons as reason, index (reason)}
				<li id="reason-{index + 1}"><span class="fn-mark">*{index + 1}</span> {taskText(reason)}</li>
			{/each}
		</ul>
	</div>

	<ChartFigure id="chart-s3-bsk-partial" title={l.bskPartialChart} footnote={l.bskPartialFootnote}>
		<HBarChart rows={bskPartialRows} axisLabel={l.bskPartialAxis} title={l.bskPartialChart} />
	</ChartFigure>

	<div class="card">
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
	</div>
</StageSection>

<style>
	.multiples {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		gap: 1.5rem 1.75rem;
	}

	.phase-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		gap: 1rem;
	}

	.panel-title {
		margin-bottom: 0.35rem;
		font-family: var(--mono);
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--fg-strong);
	}

	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.reasons-title {
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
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
