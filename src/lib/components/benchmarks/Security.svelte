<script lang="ts">
	import { security, type ScoreCell } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.security;
	const h = l.headers;

	const rangeRows: ChartRow[] = security.scorecard.flatMap((row) =>
		row.supportedMin === null || row.supportedMax === null
			? []
			: [
					{
						id: row.browser,
						label: browserName(row.browser),
						start: row.supportedMin,
						value: row.supportedMax,
						display: `${row.supportedMin}-${row.supportedMax}`,
						fill: browserFill(row.browser)
					}
				]
	);

	const cell = (score: ScoreCell): string =>
		score === 'n/a' ? labels.values.notAvailable : score.unresolved ? `${score.verified} +${score.unresolved}` : String(score.verified);
</script>

{#snippet tables()}
	<DataTable caption={l.scorecardTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				{#each security.categories as category (category.id)}
					<th scope="col" class="num" title={category.checks}>{category.name} ({category.weight})</th>
				{/each}
				<th scope="col" class="num">{h.range}</th>
			</tr>
		</thead>
		<tbody>
			{#each security.scorecard as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					{#each security.categories as category (category.id)}
						<td class="num">{cell(row.cells[category.id])}</td>
					{/each}
					<td class="num"
						>{row.supportedMin === null ? labels.values.notAvailable : `${row.supportedMin}-${row.supportedMax}`}</td
					>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.evidenceTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="wide">{h.evidence}</th>
			</tr>
		</thead>
		<tbody>
			{#each security.engineEvidence as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.evidence}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="security" copy={agentBrowsersCopy.stages.security} status={security.status}>
	<ChartFigure id="chart-sec-range" title={l.rangeChart} table={tables} tableLabel={labels.tablesToggle}>
		<HBarChart rows={rangeRows} domain={[0, 100]} axisLabel={l.rangeAxis} title={l.rangeChart} ticks={5} />
	</ChartFigure>
</StageSection>
