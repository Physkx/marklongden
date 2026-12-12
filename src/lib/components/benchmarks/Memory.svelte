<script lang="ts">
	import { settledFootprints, stage0, stage1, stage2a, stage2b, stage3, stage4, type DriverId, type Stage2bBrowserRow, type Stage4BrowserId, type Stage4DriverId } from '#lib/content/benchmarks/agent-browsers.js';
	import { bskLocal, desktopLane, extensionLane, stage3b, stage4b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { signedIn } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import MemoryComparison from './MemoryComparison.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { browserColour, browserFill, browserName, driverFill, num, optionalNum, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.memory;
	const mib = labels.units.mib;
	const stages = copy.stages;

	const workloads = [
		{ id: 'memory-stage-0', heading: l.idleHeading },
		{ id: 'memory-signed-in', heading: stages.signedIn.heading },
		{ id: 'memory-stage-1', heading: stages.stage1.heading },
		{ id: 'memory-stage-2a', heading: stages.stage2a.heading },
		{ id: 'memory-stage-2b', heading: stages.stage2b.heading },
		{ id: 'memory-stage-4b', heading: stages.stage4b.heading },
		{ id: 'memory-stage-3', heading: stages.stage3.heading },
		{ id: 'memory-stage-3b', heading: stages.stage3b.heading },
		{ id: 'memory-extensions', heading: stages.extensions.heading },
		{ id: 'memory-desktop', heading: stages.desktop.heading },
		{ id: 'memory-stage-4', heading: stages.stage4.heading }
	] as const;

	type WorkloadId = (typeof workloads)[number]['id'];
	const heading = (id: WorkloadId): string => workloads.find((workload) => workload.id === id)?.heading ?? id;
	const caption = (id: WorkloadId): string => `${heading(id)}: ${labels.memoryCaption}`;

	const s0 = labels.stage0.headers;
	const s1 = labels.stage1;
	const peakRamRows: ChartRow[] = stage1.overview
		.flatMap((row) => (row.peakRamMB === null ? [] : [{ ...row, peakRamMB: row.peakRamMB }]))
		.sort((a, b) => a.peakRamMB - b.peakRamMB)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.peakRamMB,
			display: `${num(row.peakRamMB)} ${mib}`,
			fill: browserFill(row.browser),
			details: [`${s1.headers.route}: ${row.route}`, `${s1.headers.peakCpu}: ${optionalNum(row.peakCpuPct)}`]
		}));

	const s2a = labels.stage2a.headers;
	const modelNames = new Map(stage2a.models.map((model) => [model.id, model.name]));

	const s2b = labels.stage2b;
	const datasets = [
		...stage2b.browserTables,
		{ id: 'follow', title: s2b.followUpBrowsersTable, rows: stage2b.followUp.craBraveBrowsers, total: stage2b.followUp.craBraveTotal },
		{ id: 'terra', title: s2b.terraTable, rows: stage2b.followUp.terraBrowsers, total: stage2b.followUp.terraTotal },
		{ id: 'mcp', title: s2b.mcpBrowsersTable, rows: stage2b.mcp.browsers, total: stage2b.mcp.total }
	];
	let dataset = $state('combined');
	const table = $derived(datasets.find((item) => item.id === dataset) ?? datasets[0]);
	const peakRssRows: ChartRow[] = $derived(table.rows.map((row) => ({
		id: row.browser,
		label: browserName(row.browser),
		value: row.medianPeakRssMiB,
		display: `${num(row.medianPeakRssMiB, 1)} ${mib}`,
		fill: browserFill(row.browser),
		details: [`${s2b.headers.medianRss}: ${optionalNum(row.medianRssMiB, 1)}`, `${s2b.headers.maxPeakRss}: ${num(row.maxPeakRssMiB, 1)}`]
	})));

	const s3 = labels.stage3.headers;
	const driverNames = new Map(stage3.drivers.map((driver) => [driver.id, driver.name]));
	const driverName = (id: DriverId): string => driverNames.get(id) ?? id;

	const s3b = labels.stage3b.headers;
	const sameMacRows = [...stage3b.rows].sort(
		(a, b) => (a.browserPeakRssMiB ?? Number.POSITIVE_INFINITY) - (b.browserPeakRssMiB ?? Number.POSITIVE_INFINITY)
	);

	const s4 = labels.stage4.headers;
	const stage4BrowserNames = new Map(stage4.browsers.map((browser) => [browser.id, browser.name]));
	const stage4DriverNames = new Map(stage4.drivers.map((driver) => [driver.id, driver.name]));
	const stage4Browser = (id: Stage4BrowserId): string => stage4BrowserNames.get(id) ?? id;
	const stage4Driver = (id: Stage4DriverId): string => stage4DriverNames.get(id) ?? id;
</script>

{#snippet stage2bMemory(row: Omit<Stage2bBrowserRow, 'browser' | 'versions'>)}
	<td class="num">{optionalNum(row.medianRssMiB, 1)}</td>
	<td class="num">{num(row.medianPeakRssMiB, 1)}</td>
	<td class="num">{num(row.maxPeakRssMiB, 1)}</td>
{/snippet}

{#snippet idleTable()}
	<DataTable caption={caption('memory-stage-0')}>
		<thead>
			<tr>
				<th scope="col">{s0.browser}</th>
				<th scope="col">{s0.version}</th>
				<th scope="col" class="num">{s0.idleRssMedian}</th>
				<th scope="col" class="num">{s0.idleRssTrialRange}</th>
				<th scope="col" class="num">{s0.idleRssPeak}</th>
				<th scope="col" class="num">{s0.processes}</th>
				<th scope="col" class="num">{s0.physFootprint60s}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage0.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.version}</td>
					<td class="num">{num(row.idleRssMedianMiB)}</td>
					<td class="num">{num(row.idleRssTrialMedianMinMiB)}-{num(row.idleRssTrialMedianMaxMiB)}</td>
					<td class="num">{num(row.idleRssPeakMiB)}</td>
					<td class="num">{row.processes}</td>
					<td class="num">{optionalNum(row.physFootprint60sMiB ?? null, 1)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable id="table-memory-footprint" caption={l.footprintTable}>
		<thead>
			<tr>
				<th scope="col">{l.headers.browser}</th>
				<th scope="col">{l.headers.version}</th>
				<th scope="col" class="num">{l.headers.settledFootprint}</th>
				<th scope="col" class="num">{l.headers.settledRss}</th>
				<th scope="col" class="num">{l.headers.processes}</th>
				<th scope="col" class="num">{l.headers.stage0Footprint}</th>
				<th scope="col">{l.headers.note}</th>
			</tr>
		</thead>
		<tbody>
			{#each settledFootprints.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td class="mono-cell">{row.version}</td>
					<td class="num">{row.settledPhysFootprintMiB === null ? `${labels.values.notAvailable}*` : num(row.settledPhysFootprintMiB, 1)}</td>
					<td class="num">{optionalNum(row.settledRssMiB, 1)}</td>
					<td class="num">{optionalNum(row.processes)}</td>
					<td class="num">{optionalNum(row.stage0Footprint60sMiB, 1)}</td>
					<td>{row.note ?? labels.values.none}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet peakRamTable()}
	<DataTable caption={caption('memory-stage-1')}>
		<thead>
			<tr>
				<th scope="col">{s1.headers.browser}</th>
				<th scope="col">{s1.headers.identity}</th>
				<th scope="col" class="num">{s1.headers.peakRam}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage1.overview as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.identity}</td>
					<td class="num">{optionalNum(row.peakRamMB)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet peakRssTable()}
	{#key dataset}
		<DataTable caption="{table.title}: {labels.memoryCaption}">
			<thead>
				<tr>
					<th scope="col">{s2b.headers.browser}</th>
					<th scope="col" class="num">{s2b.headers.medianRss}</th>
					<th scope="col" class="num">{s2b.headers.medianPeakRss}</th>
					<th scope="col" class="num">{s2b.headers.maxPeakRss}</th>
				</tr>
			</thead>
			<tbody>
				{#each table.rows as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						{@render stage2bMemory(row)}
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">{s2b.headers.total}</th>
					{@render stage2bMemory(table.total)}
				</tr>
			</tfoot>
		</DataTable>
	{/key}
{/snippet}

<StageSection id="memory" copy={copy.memory}>
	<h3>Browser</h3>
	<section class="workload" id="memory-stage-0" aria-label={l.idleHeading}>
		<div id="memory-stage-0-heading">
			<div id="chart-summary-idle">
				<ChartFigure id="chart-s0-idle-rss" title={l.idleHeading} subtitle="{stage0.rows.length} browsers" table={idleTable} tableLabel={labels.tablesToggle}>
					<MemoryComparison />
				</ChartFigure>
			</div>
		</div>
	</section>

	<details class="workload" id="memory-signed-in" aria-labelledby="memory-signed-in-heading">
		<summary id="memory-signed-in-heading">{heading('memory-signed-in')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-signed-in')}>
				<thead>
					<tr>
						<th scope="col">{labels.signedIn.headers.browser}</th>
						<th scope="col">{labels.signedIn.headers.version}</th>
						<th scope="col" class="num">{labels.signedIn.headers.ramDelta}</th>
					</tr>
				</thead>
				<tbody>
					{#each signedIn.rows as row (row.browser)}
						<tr style:--row={browserColour[row.browser]}>
							<th scope="row">{row.name}</th>
							<td class="mono-cell">{row.version}</td>
							<td class="num">{num(row.s0IdleRssMiB, 0)} -&gt; {num(row.s1WarmRssMiB, 0)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<section class="workload" id="memory-stage-1" aria-labelledby="memory-stage-1-heading">
		<h4 id="memory-stage-1-heading">{heading('memory-stage-1')}</h4>
		<ChartFigure id="chart-s1-peak-ram" title={s1.peakRamChart} subtitle={s1.peakRamAxis} table={peakRamTable}>
			<RankedBars rows={peakRamRows} domain={[0, 8000]} title={s1.peakRamChart} />
		</ChartFigure>
	</section>

	<h3>Model</h3>
	<details class="workload" id="memory-stage-2a" aria-labelledby="memory-stage-2a-heading">
		<summary id="memory-stage-2a-heading">{heading('memory-stage-2a')}</summary>
		<div class="card">
			<DataTable caption="{stage2a.title}: {labels.memoryCaption}">
				<thead>
					<tr>
						<th scope="col">{s2a.browser}</th>
						<th scope="col">{s2a.model}</th>
						<th scope="col" class="num">{s2a.samples}</th>
						<th scope="col" class="num">{s2a.medianRss}</th>
						<th scope="col" class="num">{s2a.peakRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage2a.batteries as battery (`${battery.browser}-${battery.model}`)}
						<tr style:--row={browserFill(battery.browser)}>
							<th scope="row">{browserName(battery.browser)}</th>
							<td>{modelNames.get(battery.model)}</td>
							{#if battery.resources}
								<td class="num">{battery.resources.samples}</td>
								<td class="num">{num(battery.resources.medianRssMiB, 1)}</td>
								<td class="num">{num(battery.resources.peakRssMiB, 1)}</td>
							{:else}
								<td class="num" colspan="3">{labels.values.notAvailable}</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<section class="workload" id="memory-stage-2b" aria-labelledby="memory-stage-2b-heading">
		<h4 id="memory-stage-2b-heading">{heading('memory-stage-2b')}</h4>
		<ChartFigure id="chart-s2b-peak-rss" title={s2b.peakRssChart} subtitle={s2b.peakRssAxis} table={peakRssTable}>
			<select aria-label="Model test set" bind:value={dataset}>
				{#each datasets as item (item.id)}
					<option value={item.id}>{item.title}</option>
				{/each}
			</select>
			<RankedBars rows={peakRssRows} title={s2b.peakRssChart} />
		</ChartFigure>
	</section>

	<details class="workload" id="memory-stage-4b" aria-labelledby="memory-stage-4b-heading">
		<summary id="memory-stage-4b-heading">{heading('memory-stage-4b')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-stage-4b')}>
				<thead>
					<tr>
						<th scope="col">{labels.stage4b.headers.driver}</th>
						<th scope="col">{labels.stage4b.headers.browser}</th>
						<th scope="col">{labels.stage4b.headers.harness}</th>
						<th scope="col" class="num">{labels.stage4b.headers.memory}</th>
						<th scope="col" class="num">{labels.stage4b.headers.peakMemory}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage4b.drivers as row (row.id)}
						<tr style:--row={driverFill(row.driver)}>
							<th scope="row">{row.driverName} {row.driverVersion}</th>
							<td>{row.browser} {row.browserVersion}</td>
							<td>{stage4b.harnesses[row.harness]}</td>
							<td class="num">{num(row.medianRssMiB, 1)}</td>
							<td class="num">{num(row.medianPeakRssMiB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<h3>Driver</h3>
	<details class="workload" id="memory-stage-3" aria-labelledby="memory-stage-3-heading">
		<summary id="memory-stage-3-heading">{heading('memory-stage-3')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-stage-3')}>
				<thead>
					<tr>
						<th scope="col">{s3.browser}</th>
						<th scope="col">{s3.driver}</th>
						<th scope="col" class="num">{s3.browserPeakRss}</th>
						<th scope="col" class="num">{s3.driverPeakRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage3.cohorts as cohort (cohort.browser)}
						{#each cohort.rows as row (row.driver)}
							<tr style:--row={browserFill(cohort.browser)}>
								<th scope="row">{browserName(cohort.browser)}</th>
								<td>{driverName(row.driver)}</td>
								<td class="num">{num(row.browserPeakRssMiB, 1)}</td>
								<td class="num">{num(row.driverPeakRssMiB, 1)}</td>
							</tr>
						{/each}
					{/each}
				</tbody>
			</DataTable>
			<DataTable caption="{labels.stage3.localCohortsTable}: {labels.memoryCaption}">
				<thead>
					<tr>
						<th scope="col">{s3.browser}</th>
						<th scope="col">{s3.driver}</th>
						<th scope="col" class="num">{s3.browserPeakRss}</th>
						<th scope="col" class="num">{s3.driverPeakRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage3.localCohorts as row (`${row.browser}-${row.driver}`)}
						<tr style:--row={browserFill(row.browser)}>
							<th scope="row">{browserName(row.browser)}</th>
							<td>{driverName(row.driver)}</td>
							<td class="num">{num(row.browserPeakRssMiB, 1)}</td>
							<td class="num">{num(row.driverPeakRssMiB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<details class="workload" id="memory-stage-3b" aria-labelledby="memory-stage-3b-heading">
		<summary id="memory-stage-3b-heading">{heading('memory-stage-3b')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-stage-3b')}>
				<thead>
					<tr>
						<th scope="col">{s3b.driver}</th>
						<th scope="col">{s3b.browser}</th>
						<th scope="col" class="num">{s3b.idleRss}</th>
						<th scope="col" class="num">{s3b.browserPeak}</th>
					</tr>
				</thead>
				<tbody>
					{#each sameMacRows as row (row.id)}
						<tr style:--row={driverFill(row.driver)}>
							<th scope="row">{row.driverName}</th>
							<td>{browserName(row.browser)} {row.browserVersion}</td>
							<td class="num">{optionalNum(row.idleRssMiB ?? null, 1)}</td>
							<td class="num">{optionalNum(row.browserPeakRssMiB, 1)}{row.id === 'safaridriver-safari' ? '*' : ''}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
			<p class="footnote">* {copy.memory.safariNote}</p>
			<DataTable caption="{labels.stage3b.separateTable}: {labels.memoryCaption}">
				<thead>
					<tr>
						<th scope="col">{s3b.driver}</th>
						<th scope="col">{s3b.browser}</th>
						<th scope="col" class="num">{s3b.browserPeak}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage3b.separateHarness as row (row.id)}
						<tr>
							<th scope="row">{row.name}</th>
							<td>{browserName(row.browser)} {row.browserVersion}</td>
							<td class="num">{num(row.browserPeakRssMiB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<details class="workload" id="memory-extensions" aria-labelledby="memory-extensions-heading">
		<summary id="memory-extensions-heading">{heading('memory-extensions')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-extensions')}>
				<thead>
					<tr>
						<th scope="col">{labels.extensions.headers.driver}</th>
						<th scope="col">{labels.extensions.headers.browser}</th>
						<th scope="col" class="num">{labels.extensions.headers.browserPeak}</th>
						<th scope="col" class="num">{labels.extensions.headers.bridgePeak}</th>
					</tr>
				</thead>
				<tbody>
					{#each extensionLane.rows as row (row.id)}
						<tr style:--row={driverFill(row.driver)}>
							<th scope="row">{row.driverName}</th>
							<td>{browserName(row.browser)} {row.browserVersion}</td>
							<td class="num">{num(row.browserPeakRssMiB, 1)}</td>
							<td class="num">{num(row.bridgePeakRssMiB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<details class="workload" id="memory-desktop" aria-labelledby="memory-desktop-heading">
		<summary id="memory-desktop-heading">{heading('memory-desktop')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-desktop')}>
				<thead>
					<tr>
						<th scope="col">{labels.desktop.headers.tool}</th>
						<th scope="col" class="num">{labels.desktop.headers.version}</th>
						<th scope="col" class="num">{labels.desktop.measures.peakRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each desktopLane.tools as tool (tool.id)}
						<tr>
							<th scope="row">{tool.name}</th>
							<td class="num">{tool.version}</td>
							<td class="num">{num(tool.peakRssMiB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<details class="workload" id="memory-stage-4" aria-labelledby="memory-stage-4-heading">
		<summary id="memory-stage-4-heading">{heading('memory-stage-4')}</summary>
		<div class="card">
			<DataTable caption="{labels.stage4.scoredTable}: {labels.memoryCaption}">
				<thead>
					<tr>
						<th scope="col">{s4.browser}</th>
						<th scope="col">{s4.driver}</th>
						<th scope="col" class="num">{s4.combinedRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage4.scored as row (`${row.browser}-${row.driver}`)}
						<tr style:--row={browserFill(row.browser)}>
							<th scope="row">{stage4Browser(row.browser)}</th>
							<td class="nowrap">{stage4Driver(row.driver)}</td>
							<td class="num">{num(row.medianCombinedRssMiB)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
			<DataTable caption="{labels.stage4.coldStartTable}: {labels.memoryCaption}">
				<thead>
					<tr>
						<th scope="col">{s4.browser}</th>
						<th scope="col">{s4.build}</th>
						<th scope="col" class="num">{s4.idleRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each stage4.coldStart as row (row.browser)}
						<tr style:--row={browserFill(row.browser)}>
							<th scope="row">{stage4Browser(row.browser)}</th>
							<td>{row.build}</td>
							<td class="num">{num(row.medianIdleRssMiB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
			<DataTable caption="{labels.stage4.bskLocalTable}: {labels.memoryCaption}">
				<thead>
					<tr>
						<th scope="col">{s4.browser}</th>
						<th scope="col">{s4.build}</th>
						<th scope="col" class="num">{s4.bskMedianRss}</th>
						<th scope="col" class="num">{s4.bskPeakRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each bskLocal.rows as row (row.browser)}
						<tr style:--row={browserFill(row.browser)}>
							<th scope="row">{browserName(row.browser)}</th>
							<td>{row.version}</td>
							<td class="num">{optionalNum(row.medianRssMB, 1)}</td>
							<td class="num">{optionalNum(row.peakRssMB, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>
</StageSection>

<style>
	.workload {
		min-width: 0;
		scroll-margin-top: 1rem;
	}

	section.workload {
		display: grid;
		gap: 1rem;
	}

	details.workload {
		border-bottom: 1px solid var(--border);
	}

	summary, h4 {
		color: var(--fg-strong);
		font: 500 0.88rem/1.5 var(--mono);
	}

	summary {
		padding: 0.85rem 0;
		cursor: pointer;
	}

	summary:hover, summary:focus-visible { color: var(--accent-strong); }

	select {
		width: 100%;
		max-width: 34rem;
		min-height: 44px;
		margin-bottom: 1rem;
		padding-inline: 0.55rem;
		font: 0.78rem var(--mono);
		border: 1px solid var(--border);
		border-radius: 4px;
		background: var(--bg);
		color: var(--fg-strong);
	}

	h3 {
		margin-top: 1.25rem;
		color: var(--accent-strong);
		font-family: var(--mono);
		font-size: 0.78rem;
		font-weight: 500;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.mono-cell {
		font-family: var(--mono);
		font-size: 0.76rem;
		font-variant-numeric: tabular-nums;
	}

	.nowrap {
		white-space: nowrap;
	}

	.footnote {
		margin: 0.25rem 0 0.6rem;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}
</style>
