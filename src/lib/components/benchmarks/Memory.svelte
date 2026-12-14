<script lang="ts">
	import { settledFootprints, stage0, stage4, type Stage4BrowserId, type Stage4DriverId } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage3b } from '#lib/content/benchmarks/agent-browsers-drivers.js';
	import { desktopLane } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { signedIn } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import MemoryComparison from './MemoryComparison.svelte';
	import StageSection from './StageSection.svelte';
	import { browserColour, browserFill, browserName, driverFill, num, optionalNum } from './format.js';
	import { labels } from './labels.js';

	const l = labels.memory;
	const stages = copy.stages;

	const workloads = [
		{ id: 'memory-stage-0', heading: l.idleHeading, summary: l.idleHeading },
		{ id: 'memory-signed-in', heading: stages.signedIn.heading, summary: 'Signed-in profiles' },
		{ id: 'memory-desktop', heading: stages.desktop.heading, summary: 'Desktop tools' },
		{ id: 'memory-stage-3b', heading: stages.stage3b.heading, summary: 'Local drivers' },
		{ id: 'memory-stage-4', heading: stages.stage4.heading, summary: 'Pairing peaks' }
	] as const;

	type WorkloadId = (typeof workloads)[number]['id'];
	const workload = (id: WorkloadId) => workloads.find((item) => item.id === id) ?? workloads[0];
	const heading = (id: WorkloadId): string => workload(id).heading;
	const summary = (id: WorkloadId): string => workload(id).summary;
	const caption = (id: WorkloadId): string => `${heading(id)}: ${labels.memoryCaption}`;

	const s0 = labels.stage0.headers;
	const s3b = labels.stage3b.headers;
	const sameMacRows = stage3b.rows.filter((row) => row.idleRssMiB !== undefined);
	const s4 = labels.stage4.headers;
	const stage4BrowserNames = new Map(stage4.browsers.map((browser) => [browser.id, browser.name]));
	const stage4DriverNames = new Map(stage4.drivers.map((driver) => [driver.id, driver.name]));
	const stage4Browser = (id: Stage4BrowserId): string => stage4BrowserNames.get(id) ?? id;
	const stage4Driver = (id: Stage4DriverId): string => stage4DriverNames.get(id) ?? id;
</script>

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

<StageSection id="memory" copy={copy.memory} dataFirst>
	<h3>Browser</h3>
	<section class="workload" id="memory-stage-0" aria-label={l.idleHeading}>
		<div id="memory-stage-0-heading">
			<div id="chart-summary-idle">
				<ChartFigure id="chart-s0-idle-rss" title={l.idleHeading} table={idleTable} tableLabel={labels.tablesToggle}>
					<MemoryComparison />
				</ChartFigure>
			</div>
		</div>
	</section>

	<details class="workload" id="memory-signed-in" aria-labelledby="memory-signed-in-heading">
		<summary id="memory-signed-in-heading">{summary('memory-signed-in')}</summary>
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

	<h3>Drivers</h3>
	<details class="workload" id="memory-desktop" aria-labelledby="memory-desktop-heading">
		<summary id="memory-desktop-heading">{summary('memory-desktop')}</summary>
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

	<details class="workload" id="memory-stage-3b" aria-labelledby="memory-stage-3b-heading">
		<summary id="memory-stage-3b-heading">{summary('memory-stage-3b')}</summary>
		<div class="card">
			<DataTable caption={caption('memory-stage-3b')}>
				<thead>
					<tr>
						<th scope="col">{s3b.driver}</th>
						<th scope="col">{s3b.browser}</th>
						<th scope="col" class="num">{s3b.idleRss}</th>
					</tr>
				</thead>
				<tbody>
					{#each sameMacRows as row (row.id)}
						<tr style:--row={driverFill(row.driver)}>
							<th scope="row">{row.driverName}</th>
							<td>{browserName(row.browser)} {row.browserVersion}</td>
							<td class="num">{optionalNum(row.idleRssMiB ?? null, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		</div>
	</details>

	<details class="workload" id="memory-stage-4" aria-labelledby="memory-stage-4-heading">
		<summary id="memory-stage-4-heading"><span id="chart-s1-peak-ram"><span id="chart-s2b-peak-rss">{summary('memory-stage-4')}</span></span></summary>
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

	summary {
		color: var(--fg-strong);
		font: 500 0.88rem/1.5 var(--mono);
		padding: 0.85rem 0;
		cursor: pointer;
	}

	summary:hover, summary:focus-visible { color: var(--accent-strong); }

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
</style>
