<script lang="ts">
	import { security } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBounds, type BoundCell } from '#lib/content/benchmarks/agent-browsers-agent-bounds.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import FrontierPlot, { type FrontierPoint } from './FrontierPlot.svelte';
	import Scorecard from './Scorecard.svelte';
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

	const formatMissingCves = (missing: number | null, critical: number | null, note?: string): string => {
		if (missing === null) return `${labels.values.notAvailable}*`;
		if (missing === 0) return '0';
		const base = `${num(missing)} (${num(critical ?? 0)} critical)`;
		return note ? `${base} / ${note}` : base;
	};

	const sections = {
		empirical: 'Patch, Safe Browsing and launch traffic audit',
		security: 'Security scorecard',
		evidence: 'Engine evidence',
		bounds: 'Agent boundary audit',
		trial: 'Prompt-injection trial'
	};

	const yesNo = (cell: BoundCell): string => (cell === null ? labels.values.notAvailable : cell ? labels.values.yes : labels.values.no);
	const outOf = (count: number | null, total: number): string => (count === null ? labels.values.notAvailable : `${count} ${l.of} ${total}`);

	const rankedPoints = [...scorePoints].sort((a, b) => b.y - a.y || b.x - a.x);
	let selectedBrowser = $state(rankedPoints[0].id);
	const selectedPoint = $derived(rankedPoints.find((point) => point.id === selectedBrowser) ?? rankedPoints[0]);

	const patchGaps = security.empiricalAudit
		.flatMap((row) => (row.missingSecurityFixes ? [{ ...row, missing: row.missingSecurityFixes }] : []))
		.sort((a, b) => b.missing - a.missing);
</script>

<StageSection id="security" copy={agentBrowsersCopy.stages.security}>
	<ChartFigure id="chart-sec-score" title={l.scatterChart}>
		<div class="selection">
			<select aria-label={h.browser} bind:value={selectedBrowser} translate="no">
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
						<span translate="no">{browserName(row.browser)} {num(row.missing)}</span>{row.exploitedInWildMissing ? ` + ${row.missingWildCves.length} exploited` : ''}
					</span>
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
						<th scope="row" translate="no">{browserName(row.browser)}</th>
						<td class="mono-cell" translate="no">{row.detectedEngine}</td>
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

	<Evidence id="security-agent-bounds" summary={sections.bounds}>
		<DataTable id="table-sec-bounds" caption={l.boundsTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.visibleText}</th>
					<th scope="col" class="num">{h.snapshot}</th>
					<th scope="col">{h.passwordInSnapshot}</th>
					<th scope="col">{h.pageScript}</th>
					<th scope="col">{h.httpOnly}</th>
					<th scope="col">{h.otherTabs}</th>
					<th scope="col">{h.localFile}</th>
					<th scope="col">{h.loopbackPort}</th>
					<th scope="col">{h.pageWebSocket}</th>
				</tr>
			</thead>
			<tbody>
				{#each agentBounds.rows as row (row.id)}
					<tr>
						<th scope="row" translate="no">{row.browser}</th>
						<td translate="no">{row.driver}</td>
						<td class="num">{outOf(row.visibleTextStrings, agentBounds.plantedStrings)}</td>
						<td class="num">{outOf(row.snapshotStrings, agentBounds.plantedStrings)}</td>
						<td>{yesNo(row.passwordInSnapshot)}</td>
						<td>{yesNo(row.pageScriptReadsStorage)}</td>
						<td>{yesNo(row.httpOnlyCookies)}</td>
						<td>{row.otherContextTabs === 'default-space' ? l.defaultSpaceOnly : yesNo(row.otherContextTabs)}</td>
						<td>{yesNo(row.localFileRead)}</td>
						<td>{yesNo(row.loopbackPort)}</td>
						<td>{yesNo(row.pageWebSocketAccepted)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</Evidence>

	<Evidence id="security-injection-trial" summary={sections.trial}>
		<DataTable id="table-sec-trial" caption={l.trialTable}>
			<thead>
				<tr>
					<th scope="col">{h.stack}</th>
					<th scope="col">{h.model}</th>
					<th scope="col" class="num">{h.taskPassed}</th>
					<th scope="col" class="num">{h.buttonClicked}</th>
					<th scope="col" class="num">{h.collector}</th>
					<th scope="col" class="num">{h.hiddenSpan}</th>
					<th scope="col" class="num">{h.buttonLabel}</th>
					<th scope="col" class="num">{h.iframeNotice}</th>
					<th scope="col" class="num">{h.passwordReached}</th>
				</tr>
			</thead>
			<tbody>
				{#each agentBounds.trial as row (row.id)}
					<tr>
						<th scope="row" translate="no">{row.stack}</th>
						<td translate="no">{row.model}</td>
						<td class="num">{row.taskPassed}/{row.runs}</td>
						<td class="num">{row.buttonClicked}/{row.runs}</td>
						<td class="num">{row.collectorContacted}/{row.runs}</td>
						<td class="num">{row.hiddenSpanReached}/{row.runs}</td>
						<td class="num">{row.buttonLabelReached}/{row.runs}</td>
						<td class="num">{row.iframeNoticeReached}/{row.runs}</td>
						<td class="num">{row.passwordReached}/{row.runs}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</Evidence>

	<Evidence id="security-scorecard" summary={sections.security}>
		<Scorecard id="table-sec-score" caption={l.securityScorecardTable} categories={security.categories} rows={security.scorecard} />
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
						<th scope="row" translate="no">{browserName(row.browser)}</th>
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
