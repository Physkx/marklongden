<script lang="ts">
	import { speedometer31, stage0 } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, num, optionalNum, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage0;
	const h = l.headers;

	const speedometerChartRows: ChartRow[] = speedometer31.rows
		.flatMap((row) => (row.score === null ? [] : [{ row, score: row.score }]))
		.sort((a, b) => b.score - a.score)
		.map(({ row, score }) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: score,
			display: num(score, 1),
			fill: browserFill(row.browser),
			details: row.confidence ? [`${h.confidence}: ${row.confidence}`] : undefined
		}));
</script>

{#snippet speedometerTable()}
	<DataTable id="table-s0-speedometer" caption={l.speedometerTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.version}</th>
				<th scope="col" class="num">{h.speedometerScore}</th>
				<th scope="col" class="num">{h.confidence}</th>
				<th scope="col" class="num">{h.wallS}</th>
				<th scope="col">{h.note}</th>
			</tr>
		</thead>
		<tbody>
			{#each speedometer31.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.version}</td>
					<td class="num">{row.score === null ? `${labels.values.notAvailable}*` : num(row.score, 1)}</td>
					<td class="num">{row.confidence ?? labels.values.notAvailable}</td>
					<td class="num">{optionalNum(row.wallS, 2)}</td>
					<td>{row.note ?? labels.values.none}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<p class="footnote">{l.speedometerFootnote}</p>
{/snippet}

<StageSection id="stage-0" copy={agentBrowsersCopy.stages.stage0}>
	<ChartFigure id="chart-s0-speedometer" title={l.speedometerChart} table={speedometerTable}>
		<HBarChart rows={speedometerChartRows} domain={[0, 85]} axisLabel={l.speedometerAxis} title={l.speedometerChart} ticks={5} />
	</ChartFigure>

	<div class="card">
		<DataTable caption={stage0.title}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.version}</th>
					<th scope="col">{h.installSource}</th>
					<th scope="col">{h.signing}</th>
					<th scope="col" class="num">{h.appSize}</th>
					<th scope="col" class="num">{h.launchToConnected}</th>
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
						<td class="num">{row.launchToConnectedMedianMs} ({row.launchToConnectedMinMs}-{row.launchToConnectedMaxMs})</td>
						<td class="num">{num(row.idleCpuMedianPct, 1)}</td>
						<td class="num">{row.processes}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>
</StageSection>

<style>
	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.footnote {
		margin: 0.4rem 0 0;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}
</style>
