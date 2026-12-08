<script lang="ts">
	import { settledFootprints, stage0, stage1, stage2a, stage2b, stage3, stage4, type DriverId, type Stage2bBrowserRow, type Stage4BrowserId, type Stage4DriverId } from '#lib/content/benchmarks/agent-browsers.js';
	import { bskLocal, desktopLane, extensionLane, stage3b, stage4b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { signedIn } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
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
	const idleRows: ChartRow[] = [...stage0.rows]
		.sort((a, b) => a.idleRssMedianMiB - b.idleRssMedianMiB)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.idleRssMedianMiB,
			display: `${num(row.idleRssMedianMiB)} ${mib}`,
			fill: browserFill(row.browser),
			details: [`${l.headers.version}: ${row.version}`, `${s0.idleRssPeak}: ${num(row.idleRssPeakMiB)}`, `${s0.processes}: ${row.processes}`]
		}));

	const signedInIdleRows: ChartRow[] = [...signedIn.rows]
		.sort((a, b) => a.s0IdleRssMiB - b.s0IdleRssMiB)
		.map((row) => ({
			id: row.browser,
			label: row.name,
			value: row.s0IdleRssMiB,
			display: `${num(row.s0IdleRssMiB, 1)} ${mib}`,
			fill: browserFill(row.browser),
			details: [`${l.headers.version}: ${row.version}`]
		}));

	const settledRows = (metric: 'settledRssMiB' | 'settledPhysFootprintMiB'): ChartRow[] =>
		settledFootprints.rows
			.flatMap((row) => {
				const value = row[metric];
				return value === null ? [] : [{
					id: row.browser,
					label: browserName(row.browser),
					value,
					display: `${num(value, 1)} ${mib}`,
					fill: browserFill(row.browser),
					details: [`${l.headers.version}: ${row.version}`, ...(row.note ? [row.note] : [])]
				}];
			})
			.sort((a, b) => a.value - b.value);
	const settledRssRows = settledRows('settledRssMiB');
	const settledFootprintRows = settledRows('settledPhysFootprintMiB');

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
	const combined = stage2b.browserTables.find((table) => table.id === 'combined') ?? stage2b.browserTables[0];
	const peakRssRows: ChartRow[] = combined.rows.map((row) => ({
		id: row.browser,
		label: browserName(row.browser),
		value: row.medianPeakRssMiB,
		display: `${num(row.medianPeakRssMiB, 1)} ${mib}`,
		fill: browserFill(row.browser),
		details: [`${s2b.headers.medianRss}: ${num(row.medianRssMiB, 1)}`, `${s2b.headers.maxPeakRss}: ${num(row.maxPeakRssMiB, 1)}`]
	}));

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
	<td class="num">{num(row.medianRssMiB, 1)}</td>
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
					<td class="num">{optionalNum(row.physFootprint60sMiB ?? null, 1)}</td>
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

{#snippet peakRssTables()}
	{#each stage2b.browserTables as table (table.id)}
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
	{/each}
	<DataTable caption={s2b.followUpMemoryTable}>
		<thead>
			<tr>
				<th scope="col">{s2b.headers.browser}</th>
				<th scope="col" class="num">{s2b.headers.medianRss}</th>
				<th scope="col" class="num">{s2b.headers.medianPeakRss}</th>
				<th scope="col" class="num">{s2b.headers.maxPeakRss}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2b.followUp.craBraveBrowsers as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)} (8 routes)</th>
					{@render stage2bMemory(row)}
				</tr>
			{/each}
			{#each stage2b.followUp.terraBrowsers as row (`terra-${row.browser}`)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)} (Terra)</th>
					{@render stage2bMemory(row)}
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="memory" copy={copy.memory}>
	<nav class="workload-index" aria-label={l.index}>
		<ol>
			{#each workloads as workload (workload.id)}
				<li><a href="#{workload.id}">{workload.heading}</a></li>
			{/each}
		</ol>
	</nav>

	<section class="workload" id="memory-stage-0" aria-labelledby="memory-stage-0-heading">
		<h3 id="memory-stage-0-heading">{heading('memory-stage-0')}</h3>
		<div id="chart-summary-idle">
			<ChartFigure id="chart-s0-idle-rss" title={labels.stage0.idleRssChart} footnote={l.stage0Footnote} table={idleTable}>
				<HBarChart rows={idleRows} domain={[0, 3200]} axisLabel={labels.stage0.idleRssAxis} title={labels.stage0.idleRssChart} tickFormat={(v) => num(v)} />
			</ChartFigure>
		</div>
		<ChartFigure id="chart-signed-in-idle-rss" title={l.signedInIdleChart} footnote={labels.platformNote}>
			<HBarChart rows={signedInIdleRows} axisLabel={labels.stage0.idleRssAxis} title={l.signedInIdleChart} tickFormat={(v) => num(v)} />
		</ChartFigure>
		<ChartFigure id="chart-settled-rss" title={l.settledRssChart}>
			<HBarChart rows={settledRssRows} axisLabel={l.headers.settledRss} title={l.settledRssChart} tickFormat={(v) => num(v)} />
		</ChartFigure>
		<ChartFigure id="chart-settled-footprint" title={l.settledFootprintChart} footnote={l.footprintFootnote}>
			<HBarChart rows={settledFootprintRows} axisLabel={l.headers.settledFootprint} title={l.settledFootprintChart} tickFormat={(v) => num(v)} />
		</ChartFigure>
		<div class="card">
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
		</div>
	</section>

	<section class="workload" id="memory-signed-in" aria-labelledby="memory-signed-in-heading">
		<h3 id="memory-signed-in-heading">{heading('memory-signed-in')}</h3>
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
	</section>

	<section class="workload" id="memory-stage-1" aria-labelledby="memory-stage-1-heading">
		<h3 id="memory-stage-1-heading">{heading('memory-stage-1')}</h3>
		<ChartFigure id="chart-s1-peak-ram" title={s1.peakRamChart} footnote={labels.platformNote} table={peakRamTable}>
			<HBarChart rows={peakRamRows} domain={[0, 8000]} axisLabel={s1.peakRamAxis} title={s1.peakRamChart} tickFormat={(v) => num(v)} />
		</ChartFigure>
	</section>

	<section class="workload" id="memory-stage-2a" aria-labelledby="memory-stage-2a-heading">
		<h3 id="memory-stage-2a-heading">{heading('memory-stage-2a')}</h3>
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
	</section>

	<section class="workload" id="memory-stage-2b" aria-labelledby="memory-stage-2b-heading">
		<h3 id="memory-stage-2b-heading">{heading('memory-stage-2b')}</h3>
		<ChartFigure id="chart-s2b-peak-rss" title={s2b.peakRssChart} footnote={labels.platformNote} table={peakRssTables} tableLabel={labels.tablesToggle}>
			<HBarChart rows={peakRssRows} domain={[0, 4500]} ticks={3} axisLabel={s2b.peakRssAxis} title={s2b.peakRssChart} tickFormat={(v) => num(v)} />
		</ChartFigure>
	</section>

	<section class="workload" id="memory-stage-4b" aria-labelledby="memory-stage-4b-heading">
		<h3 id="memory-stage-4b-heading">{heading('memory-stage-4b')}</h3>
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
	</section>

	<section class="workload" id="memory-stage-3" aria-labelledby="memory-stage-3-heading">
		<h3 id="memory-stage-3-heading">{heading('memory-stage-3')}</h3>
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
	</section>

	<section class="workload" id="memory-stage-3b" aria-labelledby="memory-stage-3b-heading">
		<h3 id="memory-stage-3b-heading">{heading('memory-stage-3b')}</h3>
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
	</section>

	<section class="workload" id="memory-extensions" aria-labelledby="memory-extensions-heading">
		<h3 id="memory-extensions-heading">{heading('memory-extensions')}</h3>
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
	</section>

	<section class="workload" id="memory-desktop" aria-labelledby="memory-desktop-heading">
		<h3 id="memory-desktop-heading">{heading('memory-desktop')}</h3>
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
	</section>

	<section class="workload" id="memory-stage-4" aria-labelledby="memory-stage-4-heading">
		<h3 id="memory-stage-4-heading">{heading('memory-stage-4')}</h3>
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
	</section>
</StageSection>

<style>
	.workload-index ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.25rem;
		padding-left: 0;
		list-style: none;
		font-family: var(--mono);
		font-size: 0.78rem;
	}

	.workload-index a {
		color: var(--fg-muted);
	}

	.workload-index a:hover,
	.workload-index a:focus-visible {
		color: var(--accent-strong);
	}

	.workload {
		display: grid;
		gap: 1rem;
		padding-top: 1.5rem;
		scroll-margin-top: 1rem;
	}

	h3 {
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
