<script lang="ts">
	import { security, type RubricRow, type ScoreCell } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import FrontierPlot, { type FrontierPoint } from './FrontierPlot.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, num } from './format.js';
	import { labels } from './labels.js';

	const l = labels.security;
	const h = l.headers;

	const privacyByBrowser = new Map(security.privacyScorecard.map((row) => [row.browser, row.supportedMax]));
	const scorePoints: FrontierPoint[] = security.scorecard.flatMap((row) => {
		const privacy = privacyByBrowser.get(row.browser);
		if (row.supportedMax === null || privacy === null || privacy === undefined) return [];
		return [
			{
				id: row.browser,
				label: browserName(row.browser),
				x: privacy,
				y: row.supportedMax,
				fill: browserFill(row.browser),
				details: [`${l.scatterY}: ${row.supportedMax}`, `${l.scatterX}: ${privacy}`]
			}
		];
	});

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

{#snippet scoreTables()}
	{@render securityTables()}
	{@render privacyTable()}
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
	<ChartFigure id="chart-sec-score" title={l.scatterChart} subtitle={l.scatterSubtitle} table={scoreTables} tableLabel={labels.tablesToggle}>
		<FrontierPlot
			points={scorePoints}
			title={l.scatterChart}
			xLabel={l.scatterX}
			yLabel={l.scatterY}
			xBetter="high"
			yBetter="high"
			xDomain={[15, 100]}
			yDomain={[35, 100]}
			xTicks={[20, 40, 60, 80, 100]}
			yTicks={[40, 60, 80, 100]}
			betterLabel={labels.stage3b.better}
			frontierLabel={labels.stage3b.frontierLine}
			fadedLabel={labels.stage3b.frontierFaded}
			height={460}
		/>
	</ChartFigure>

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
