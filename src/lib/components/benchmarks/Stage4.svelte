<script lang="ts">
	import {
		stage4,
		type Stage4BrowserId,
		type Stage4Diagnostic,
		type Stage4DriverId,
		type Stage4EffFingerprint,
		type Stage4EffSummary
	} from '#lib/content/benchmarks/agent-browsers.js';
	import { bskLocal } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import OpeningMatrix from './OpeningMatrix.svelte';
	import RankedBars from './RankedBars.svelte';
	import { openingMatrix } from './opening-matrix.js';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName as baseBrowserName, fraction, num, optionalNum, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage4;
	const h = l.headers;
	const v = labels.values;

	const browserNames = new Map(stage4.browsers.map((browser) => [browser.id, browser.name]));
	const driverNames = new Map(stage4.drivers.map((driver) => [driver.id, driver.name]));
	const browserName = (id: Stage4BrowserId): string => browserNames.get(id) ?? id;
	const driverName = (id: Stage4DriverId): string => driverNames.get(id) ?? id;

	let privacy = $state(false);
	const matrix = openingMatrix();
	const assessedPairings = 126;

	const coldStartRows: ChartRow[] = [...stage4.coldStart]
		.sort((a, b) => a.readyMedianMs - b.readyMedianMs)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.readyMedianMs,
			display: `${num(row.readyMedianMs)} ${labels.units.ms}`,
			fill: browserFill(row.browser),
			details: [`${h.build}: ${row.build}`, `${h.readyP90}: ${num(row.readyP90Ms)}`]
		}));

	const effText: Record<Stage4EffSummary | Stage4EffFingerprint, string> = {
		strong: v.strong,
		some: v.some,
		no: v.no,
		randomized: v.randomized,
		unique: v.unique,
		'nearly-unique': v.nearlyUnique
	};

	const verdictText: Record<Stage4Diagnostic['browserScanVerdict'], string> = { robot: v.robot };
</script>

{#snippet coldStartTable()}
	<DataTable caption={l.coldStartTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.build}</th>
				<th scope="col" class="num">{h.readyMedian}</th>
				<th scope="col" class="num">{h.readyP90}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage4.coldStart as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.build}</td>
					<td class="num">{num(row.readyMedianMs)}</td>
					<td class="num">{num(row.readyP90Ms)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-4" copy={agentBrowsersCopy.stages.stage4}>
	<ChartFigure id="chart-s4-matrix" title={matrix.title} subtitle="{stage4.scored.length} of {assessedPairings} pairings scored">
		<div class="matrix">
			<OpeningMatrix figure={matrix} />
		</div>
	</ChartFigure>

	<details class="card" id="chart-s4-scored-pairs">
		<summary>{l.scoredTable} ({stage4.scored.length})</summary>
		<DataTable caption={l.scoredTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.core}</th>
					<th scope="col" class="num">{h.strict}</th>
					<th scope="col" class="num">{h.capability}</th>
					<th scope="col" class="num">{h.medianTask}</th>
					<th scope="col" class="num">{h.p90Task}</th>
					<th scope="col" class="num">{h.outputTokens}</th>
					<th scope="col" class="num">{h.toolTokens}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage4.scored as row (`${row.browser}-${row.driver}`)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="driver">{driverName(row.driver)}</td>
						<td class="num">{fraction(row.core)}</td>
						<td class="num">{fraction(row.strict)}</td>
						<td class="num">{fraction(row.capability)}</td>
						<td class="num">{num(row.medianTaskS, 2)}</td>
						<td class="num">{num(row.p90TaskS, 2)}</td>
						<td class="num">{num(row.medianOutputTokens)}</td>
						<td class="num">{optionalNum(row.toolDefinitionTokens)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</details>

	<details class="card">
		<summary>{l.bskLocalTable}</summary>
		<DataTable caption={l.bskLocalTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.build}</th>
					<th scope="col" class="num">{h.strict}</th>
					<th scope="col" class="num">{h.medianTask}</th>
					<th scope="col" class="num">{h.p90Task}</th>
					<th scope="col" class="num">{h.outputTokens}</th>
				</tr>
			</thead>
			<tbody>
				{#each bskLocal.rows as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{baseBrowserName(row.browser)}</th>
						<td>{row.version}</td>
						<td class="num">{fraction(row.strict)}</td>
						<td class="num">{num(row.medianTaskS, 2)}</td>
						<td class="num">{num(row.p90TaskS, 2)}</td>
						<td class="num">{num(row.medianOutputTokens)}*</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p class="footnote">{l.bskTokenFootnote}</p>
	</details>

	<details class="card" id="chart-s4-cold-start">
		<summary>{l.coldStartChart}</summary>
		<RankedBars rows={coldStartRows} title={l.coldStartChart} ranked />
		<div class="card-table">
			{@render coldStartTable()}
		</div>
	</details>

	<details class="card">
		<summary>Unscored observations ({stage4.diagnostics.length} pairs)</summary>
		<select aria-label="Observation" bind:value={privacy}>
			<option value={false}>Bot detection</option>
			<option value={true}>Tracking and privacy</option>
		</select>
		{#key privacy}
			<DataTable caption={privacy ? l.trackingChecksTable : l.botChecksTable}>
				<thead>
					<tr>
						<th scope="col">{h.browser}</th>
						<th scope="col">{h.driver}</th>
						{#if privacy}
							<th scope="col">{h.webrtcPublic}</th>
							<th scope="col" class="num">{h.adBlock}</th>
							<th scope="col">{h.effSummary}</th>
							<th scope="col">{h.effFingerprint}</th>
						{:else}
							<th scope="col" class="num">{h.sannysoft}</th>
							<th scope="col">{h.browserScan}</th>
							<th scope="col" class="num">{h.creepLikeHeadless}</th>
							<th scope="col" class="num">{h.creepHeadless}</th>
							<th scope="col" class="num">{h.creepStealth}</th>
						{/if}
					</tr>
				</thead>
				<tbody>
					{#each stage4.diagnostics as row (`${row.browser}-${row.driver}`)}
						<tr style:--row={browserFill(row.browser)}>
							<th scope="row">{browserName(row.browser)}</th>
							<td class="driver">{driverName(row.driver)}</td>
							{#if privacy}
								<td>{row.webrtcPublicExposed ? v.yes : v.no}</td>
								<td class="num">{row.adBlock === 'not-found' ? `${v.notFound}*` : `${row.adBlock.blocked}/${row.adBlock.total}`}</td>
								<td>{row.eff === 'not-found' ? `${v.notFound}*` : effText[row.eff.summary]}</td>
								<td>{row.eff === 'not-found' ? `${v.notFound}*` : effText[row.eff.fingerprint]}</td>
							{:else}
								<td class="num">{row.sannysoftFailed}/{row.sannysoftWarned}</td>
								<td>{verdictText[row.browserScanVerdict]}</td>
								<td class="num">{row.creepLikeHeadlessPct}</td>
								<td class="num">{row.creepHeadlessPct}</td>
								<td class="num">{row.creepStealthPct}</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			</DataTable>
		{/key}
		{#if privacy}<p class="footnote">{l.diagFootnote}</p>{/if}
	</details>
</StageSection>

<style>
	.card {
		padding: 0.9rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	summary {
		font: 500 0.9rem/1.6 var(--mono);
		color: var(--fg-strong);
		cursor: pointer;
	}

	summary:hover, summary:focus-visible { color: var(--accent-strong); }
	details[open] summary { margin-bottom: 1rem; }
	.card-table { margin-top: 1.25rem; }
	.matrix :global(th:first-child) { background: var(--surface); }

	select {
		min-height: 44px;
		max-width: 100%;
		padding-inline: 0.6rem;
		margin-bottom: 0.7rem;
		border: 1px solid var(--border);
		background: var(--bg);
		color: var(--fg-strong);
		font: 0.8rem var(--mono);
	}

	.driver {
		white-space: nowrap;
	}

	.footnote {
		margin: 0.25rem 0 0.6rem;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}
</style>
