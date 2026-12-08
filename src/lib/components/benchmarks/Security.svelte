<script lang="ts">
	import { security, type RubricRow, type ScoreCell } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.security;
	const h = l.headers;

	const toChartRows = <Id extends string>(rows: readonly RubricRow<Id>[]): ChartRow[] =>
		rows
			.flatMap((row) => (row.supportedMax === null ? [] : [{ browser: row.browser, score: row.supportedMax }]))
			.sort((a, b) => b.score - a.score || browserName(a.browser).localeCompare(browserName(b.browser)))
			.map(({ browser, score }) => ({
				id: browser,
				label: browserName(browser),
				value: score,
				display: String(score),
				fill: browserFill(browser)
			}));

	const securityRows = toChartRows(security.scorecard);
	const privacyRows = toChartRows(security.privacyScorecard);

	const cell = (score: ScoreCell): string => (score === 'n/a' ? labels.values.notAvailable : String(score.verified));
	const totalText = <Id extends string>(row: RubricRow<Id>): string =>
		row.supportedMin === null
			? labels.values.notAvailable
			: row.supportedMin === row.supportedMax
				? String(row.supportedMin)
				: `${row.supportedMin}-${row.supportedMax}`;

	const formatMissingCves = (missing: number | null, critical: number | null, note?: string): string => {
		if (missing === null) return `${labels.values.notAvailable}*`;
		if (missing === 0) return '0';
		const base = `${num(missing)} (${num(critical ?? 0)} critical)`;
		return note ? `${base} / ${note}` : base;
	};
</script>

{#snippet securityTables()}
	<DataTable id="table-sec-score" caption={l.securityScorecardTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				{#each security.categories as category (category.id)}
					<th scope="col" class="num" title={category.checks}>{category.name} ({category.weight})</th>
				{/each}
				<th scope="col" class="num">{h.score}</th>
			</tr>
		</thead>
		<tbody>
			{#each security.scorecard as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					{#each security.categories as category (category.id)}
						<td class="num">{cell(row.cells[category.id])}</td>
					{/each}
					<td class="num">{totalText(row)}</td>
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

{#snippet privacyTable()}
	<DataTable id="table-priv-score" caption={l.privacyScorecardTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				{#each security.privacyCategories as category (category.id)}
					<th scope="col" class="num" title={category.checks}>{category.name} ({category.weight})</th>
				{/each}
				<th scope="col" class="num">{h.score}</th>
			</tr>
		</thead>
		<tbody>
			{#each security.privacyScorecard as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					{#each security.privacyCategories as category (category.id)}
						<td class="num">{cell(row.cells[category.id])}</td>
					{/each}
					<td class="num">{totalText(row)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="security" copy={agentBrowsersCopy.stages.security}>
	<div class="split-charts">
		<ChartFigure id="chart-sec-score" title={l.securityChart} table={securityTables} tableLabel={labels.tablesToggle}>
			<HBarChart rows={securityRows} domain={[0, 100]} axisLabel={l.scoreAxis} title={l.securityChart} ticks={5} />
		</ChartFigure>
		<ChartFigure id="chart-priv-score" title={l.privacyChart} table={privacyTable} tableLabel={labels.tableToggle}>
			<HBarChart rows={privacyRows} domain={[0, 100]} axisLabel={l.scoreAxis} title={l.privacyChart} ticks={5} />
		</ChartFigure>
	</div>

	<div class="card">
		<DataTable id="table-sec-empirical" caption={l.empiricalTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.detectedEngine}</th>
					<th scope="col" class="num">{h.missingCves}</th>
					<th scope="col">{h.wildZeroDay}</th>
					<th scope="col">{h.safeBrowsing}</th>
					<th scope="col" class="num">{h.launchHosts}</th>
					<th scope="col" class="wide">{h.telemetry}</th>
				</tr>
			</thead>
			<tbody>
				{#each security.empiricalAudit as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="mono-cell">{row.detectedEngine}</td>
						<td class="num">{formatMissingCves(row.missingSecurityFixes, row.missingCriticalFixes, row.missingCvesNote)}</td>
						<td>
							{#if row.exploitedInWildMissing}
								{labels.values.yes} ({row.missingWildCves.join(', ')}{row.wildNote ? '*' : ''})
							{:else if row.wildNote}
								{labels.values.no} ({row.wildNote})
							{:else}
								{labels.values.no}
							{/if}
						</td>
						<td>{row.safeBrowsingState}</td>
						<td class="num">
							{#if row.launchHosts10s === null}
								{labels.values.notAvailable}*
							{:else if row.directBypassEndpoints > 0}
								{row.launchHosts10s} (+{row.directBypassEndpoints})
							{:else}
								{row.launchHosts10s}
							{/if}
						</td>
						<td>{row.telemetrySummary}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p class="footnote">{l.empiricalFootnote}</p>
	</div>
</StageSection>

<style>
	.split-charts {
		display: grid;
		gap: 1.5rem;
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

	.footnote {
		margin: 0.35rem 0 0.6rem;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}
</style>
