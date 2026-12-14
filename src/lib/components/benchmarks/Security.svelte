<script lang="ts">
	import { security, type RubricRow, type ScoreCell } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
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

	const sections = {
		empirical: 'Patch, Safe Browsing and launch traffic audit',
		security: 'Security scorecard',
		privacy: 'Privacy scorecard',
		evidence: 'Engine evidence'
	};

	const rankedPoints = [...scorePoints].sort((a, b) => b.y - a.y || b.x - a.x);
	let selectedBrowser = $state(rankedPoints[0].id);
	const selectedPoint = $derived(rankedPoints.find((point) => point.id === selectedBrowser) ?? rankedPoints[0]);

	const patchGaps = security.empiricalAudit
		.flatMap((row) => (row.missingSecurityFixes ? [{ ...row, missing: row.missingSecurityFixes }] : []))
		.sort((a, b) => b.missing - a.missing);
	const launchTraffic = security.empiricalAudit
		.flatMap((row) =>
			row.launchHosts10s !== null && (row.launchHosts10s >= 10 || row.directBypassEndpoints > 0)
				? [{ ...row, hosts: row.launchHosts10s + row.directBypassEndpoints }]
				: []
		)
		.sort((a, b) => b.hosts - a.hosts);

</script>

<StageSection id="security" copy={agentBrowsersCopy.stages.security}>
	<ChartFigure id="chart-sec-score" title={l.scatterChart}>
		<div class="selection">
			<select aria-label={h.browser} bind:value={selectedBrowser}>
				{#each rankedPoints as point (point.id)}
					<option value={point.id}>{point.label}</option>
				{/each}
			</select>
			<output>{l.scatterY} {selectedPoint.y} / {l.scatterX} {selectedPoint.x}</output>
		</div>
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

	<dl class="warnings">
		<div>
			<dt>{h.missingCves}</dt>
			<dd>
				{#each patchGaps as row (row.browser)}
					<span class="chip" class:severe={row.exploitedInWildMissing}>
						{browserName(row.browser)} {num(row.missing)}{row.exploitedInWildMissing ? ` + ${row.missingWildCves.length} exploited` : ''}
					</span>
				{/each}
			</dd>
		</div>
		<div>
			<dt>{h.launchHosts}</dt>
			<dd>
				{#each launchTraffic as row (row.browser)}
					<span class="chip">{browserName(row.browser)} {row.hosts}</span>
				{/each}
			</dd>
		</div>
	</dl>

	<Evidence id="security-empirical" summary={sections.empirical}>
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
	</Evidence>

	<Evidence id="security-scorecard" summary={sections.security}>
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
	</Evidence>

	<Evidence id="privacy-scorecard" summary={sections.privacy}>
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
	</Evidence>

	<Evidence id="security-engine-evidence" summary={sections.evidence}>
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
	</Evidence>
</StageSection>

<style>
	.selection {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.4rem;
		margin-bottom: 0.75rem;
	}

	select {
		min-height: 44px;
		padding: 0.35rem 0.6rem;
		border: 1px solid var(--border-strong);
		background: var(--bg);
		color: var(--fg-strong);
		font: 1.25rem/1.2 var(--serif);
		cursor: pointer;
	}

	output {
		font: 0.8rem/1.4 var(--mono);
		font-variant-numeric: tabular-nums;
		color: var(--accent-strong);
	}

	.warnings {
		display: grid;
		gap: 0.75rem;
	}

	.warnings div {
		display: grid;
		gap: 0.4rem;
	}

	dt {
		font: 500 0.75rem/1.4 var(--mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.chip {
		padding: 0.1rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface-2);
		font: 0.75rem/1.5 var(--mono);
		font-variant-numeric: tabular-nums;
		color: var(--fg);
		white-space: nowrap;
	}

	.chip.severe {
		border-color: var(--accent);
		color: var(--accent-strong);
	}

	.mono-cell {
		font-family: var(--mono);
		font-size: 0.76rem;
		font-variant-numeric: tabular-nums;
	}
</style>
