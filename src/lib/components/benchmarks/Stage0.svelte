<script lang="ts">
	import { stage0 } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, fraction, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage0;
	const h = l.headers;

	const rssRows: ChartRow[] = [...stage0.rows]
		.sort((a, b) => a.idleRssMedianMiB - b.idleRssMedianMiB)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.idleRssMedianMiB,
			display: `${num(row.idleRssMedianMiB)} ${labels.units.mib}`,
			fill: browserFill(row.browser),
			details: [`${h.idleRssPeak}: ${num(row.idleRssPeakMiB)}`, `${h.processes}: ${row.processes}`]
		}));
</script>

{#snippet table()}
	<DataTable caption={stage0.title}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.version}</th>
				<th scope="col">{h.installSource}</th>
				<th scope="col">{h.signing}</th>
				<th scope="col" class="num">{h.appSize}</th>
				<th scope="col" class="num">{h.startsConnected}</th>
				<th scope="col" class="num">{h.launchToConnected}</th>
				<th scope="col" class="num">{h.idleRssMedian}</th>
				<th scope="col" class="num">{h.idleRssPeak}</th>
				<th scope="col" class="num">{h.idleCpu}</th>
				<th scope="col" class="num">{h.processes}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage0.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.version}</td>
					<td>{row.installSource}</td>
					<td>{row.signing}</td>
					<td class="num">{num(row.appSizeMiB)}</td>
					<td class="num">{fraction(row.startsConnected)}</td>
					<td class="num">{row.launchToConnectedMedianMs} ({row.launchToConnectedMinMs}-{row.launchToConnectedMaxMs})</td>
					<td class="num">{num(row.idleRssMedianMiB)}</td>
					<td class="num">{num(row.idleRssPeakMiB)}</td>
					<td class="num">{num(row.idleCpuMedianPct, 1)}</td>
					<td class="num">{row.processes}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-0" copy={agentBrowsersCopy.stages.stage0} status={stage0.status}>
	<ChartFigure id="chart-s0-idle-rss" title={l.idleRssChart} {table}>
		<HBarChart rows={rssRows} domain={[0, 3000]} axisLabel={l.idleRssAxis} title={l.idleRssChart} tickFormat={(v) => num(v)} />
	</ChartFigure>
</StageSection>
