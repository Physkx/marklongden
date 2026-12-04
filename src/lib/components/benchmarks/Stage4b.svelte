<script lang="ts">
	import type { Fraction } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage4b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { accent, fraction, muted, num, optionalNum, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage4b;
	const h = l.headers;
	const allPassed = ({ passed, total }: Fraction): boolean => passed === total;
	const fillFor = (passed: Fraction): string => (allPassed(passed) ? accent : muted);
	const seconds = (value: number): string => `${num(value, 1)} ${labels.units.seconds}`;

	const webkitRows = [...stage4b.webkit.rows].sort((a, b) => a.medianWholeRunS - b.medianWholeRunS);
	const skyvernRows = [...stage4b.skyvern.rows].sort((a, b) => a.medianEndToEndS - b.medianEndToEndS);

	const webkitChart: ChartRow[] = webkitRows.map((row) => ({
		id: row.model,
		label: row.model,
		value: row.medianWholeRunS,
		display: seconds(row.medianWholeRunS),
		note: row.harness,
		fill: fillFor(row.passed),
		details: [`${h.passed}: ${fraction(row.passed)}`]
	}));

	const skyvernChart: ChartRow[] = skyvernRows.map((row) => ({
		id: row.id,
		label: row.preliminary ? `${row.model} ${labels.summary.preliminary}` : row.model,
		value: row.medianEndToEndS,
		display: seconds(row.medianEndToEndS),
		note: row.where,
		fill: fillFor(row.passed),
		details: [`${h.passed}: ${fraction(row.passed)}`]
	}));

	const legendFor = (rows: readonly { passed: Fraction }[]) =>
		[
			{ label: labels.legend.allPassed, fill: accent, shown: rows.some((row) => allPassed(row.passed)) },
			{ label: labels.legend.someMissed, fill: muted, shown: rows.some((row) => !allPassed(row.passed)) }
		]
			.filter((item) => item.shown)
			.map(({ label, fill }) => ({ label, fill }));
</script>

{#snippet webkitTable()}
	<DataTable caption={l.webkitTable}>
		<thead>
			<tr>
				<th scope="col">{h.model}</th>
				<th scope="col">{h.harness}</th>
				<th scope="col" class="num">{h.runs}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.wholeRun}</th>
				<th scope="col" class="num">{h.taskTotal}</th>
				<th scope="col" class="num">{h.peakRss}</th>
			</tr>
		</thead>
		<tbody>
			{#each webkitRows as row (row.model)}
				<tr>
					<th scope="row">{row.model}</th>
					<td>{row.harness}</td>
					<td class="num">{row.runs}</td>
					<td class="num">{fraction(row.passed)}</td>
					<td class="num">{num(row.medianWholeRunS, 3)}</td>
					<td class="num">{num(row.medianTaskTotalS, 3)}</td>
					<td class="num">{num(row.medianPeakCombinedRssMiB, 1)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet skyvernTable()}
	<DataTable caption={l.skyvernTable}>
		<thead>
			<tr>
				<th scope="col">{h.model}</th>
				<th scope="col">{h.where}</th>
				<th scope="col">{h.effort}</th>
				<th scope="col" class="num">{h.runs}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.endToEnd}</th>
				<th scope="col" class="num">{h.taskSeries}</th>
				<th scope="col" class="num">{h.calls}</th>
				<th scope="col" class="num">{h.outputTokens}</th>
			</tr>
		</thead>
		<tbody>
			{#each skyvernRows as row (row.id)}
				<tr>
					<th scope="row">{row.preliminary ? `${row.model} ${labels.summary.preliminary}` : row.model}</th>
					<td>{row.where}</td>
					<td>{row.effort ?? labels.values.notAvailable}</td>
					<td class="num">{fraction(row.runs)}</td>
					<td class="num">{fraction(row.passed)}</td>
					<td class="num">{num(row.medianEndToEndS, 3)}</td>
					<td class="num">{num(row.medianTaskSeriesS, 3)}</td>
					<td class="num">{optionalNum(row.modelCalls)}</td>
					<td class="num">{optionalNum(row.outputTokens)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-4b" copy={agentBrowsersCopy.stages.stage4b} status={stage4b.status}>
	<ChartFigure id="chart-s4b-webkit" title={l.webkitChart} legend={legendFor(webkitRows)} table={webkitTable}>
		<HBarChart rows={webkitChart} axisLabel={l.webkitAxis} title={l.webkitChart} />
	</ChartFigure>
	<ChartFigure id="chart-s4b-skyvern" title={l.skyvernChart} legend={legendFor(skyvernRows)} table={skyvernTable}>
		<HBarChart rows={skyvernChart} axisLabel={l.skyvernAxis} title={l.skyvernChart} />
	</ChartFigure>
</StageSection>
