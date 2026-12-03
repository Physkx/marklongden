<script lang="ts">
	import { stage3, type DriverId, type MatrixStatus } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { browserFill, browserName, num, optionalNum, type ChartRow } from './format.js';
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

	const panels = stage3.cohorts.map((cohort) => ({
		browser: cohort.browser,
		rows: [...cohort.rows]
			.sort((a, b) => a.medianBatteryS - b.medianBatteryS)
			.map(
				(row): ChartRow => ({
					id: row.driver,
					label: driverName(row.driver),
					value: row.medianBatteryS,
					display: `${num(row.medianBatteryS, 2)} ${labels.units.seconds}`,
					fill: browserFill(cohort.browser),
					details: [
						`${h.passed}: ${row.passed}/${row.total}`,
						`${h.batteryRange}: ${num(row.minBatteryS, 2)}-${num(row.maxBatteryS, 2)}`,
						`${h.attach}: ${num(row.medianAttachMs, 1)}`
					]
				})
			)
	}));
</script>

{#snippet cohortTables()}
	<DataTable caption={l.cohortsTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.driver}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.medianBattery}</th>
				<th scope="col" class="num">{h.batteryRange}</th>
				<th scope="col" class="num">{h.attach}</th>
				<th scope="col" class="num">{h.browserPeakRss}</th>
				<th scope="col" class="num">{h.driverPeakRss}</th>
				<th scope="col" class="num">{h.calls}</th>
				<th scope="col" class="num">{h.replies}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage3.cohorts as cohort (cohort.browser)}
				{#each cohort.rows as row (row.driver)}
					<tr style:--row={browserFill(cohort.browser)}>
						<th scope="row">{browserName(cohort.browser)}</th>
						<td>{driverName(row.driver)}</td>
						<td class="num">{row.passed}/{row.total}</td>
						<td class="num">{num(row.medianBatteryS, 2)}</td>
						<td class="num">{num(row.minBatteryS, 2)}-{num(row.maxBatteryS, 2)}</td>
						<td class="num">{num(row.medianAttachMs, 1)}</td>
						<td class="num">{num(row.browserPeakRssMiB, 1)}</td>
						<td class="num">{num(row.driverPeakRssMiB, 1)}</td>
						<td class="num">{optionalNum(row.nativeTaskCalls)}</td>
						<td class="num">{optionalNum(row.nativeTaskRepliesKiB, 1)}</td>
					</tr>
				{/each}
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-3" copy={agentBrowsersCopy.stages.stage3} status={stage3.status}>
	<ChartFigure id="chart-s3-drivers" title={l.driversChart} table={cohortTables}>
		<div class="multiples">
			{#each panels as panel (panel.browser)}
				<div class="panel">
					<p class="panel-title">{browserName(panel.browser)}</p>
					<HBarChart
						rows={panel.rows}
						domain={[0, 25]}
						axisLabel={l.driversAxis}
						title="{l.driversChart}: {browserName(panel.browser)}"
						ticks={5}
					/>
				</div>
			{/each}
		</div>
	</ChartFigure>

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
									{cell.passed}/{cell.total}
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
		<ol class="reasons">
			{#each reasons as reason, index (reason)}
				<li id="reason-{index + 1}">{reason}</li>
			{/each}
		</ol>
	</div>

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
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="num">{row.cli.passed}/{row.cli.total}</td>
						<td class="num">{num(row.cli.medianBatteryS, 3)}</td>
						<td class="num">{row.mcp.passed}/{row.mcp.total}</td>
						<td class="num">{num(row.mcp.medianBatteryS, 3)}</td>
						<td class="num">{num(row.medianPairedCliMinusMcpS, 3)}</td>
						<td class="num">{num(row.cli.compactTaskRepliesB)}</td>
						<td class="num">{num(row.mcp.compactTaskRepliesB)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>
</StageSection>

<style>
	.multiples {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		gap: 1.5rem 1.75rem;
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

	.reasons {
		display: grid;
		gap: 0.3rem;
		margin: 0.5rem 0 0.75rem;
		padding-left: 1.6rem;
		font-size: 0.9rem;
		color: var(--fg-muted);
	}

	.reasons li {
		scroll-margin-top: 1rem;
	}

	.reasons li::marker {
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--accent);
	}
</style>
