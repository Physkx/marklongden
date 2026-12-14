<script lang="ts">
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { cloudLanes } from '#lib/content/benchmarks/agent-browsers-cloud.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { taskText, fraction, num, optionalNum, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.cloudApis;
	const h = l.headers;
	const anchorPrefix = 'cl-reason';

	const notes = (refs: readonly number[]) =>
		refs.map((ref) => ({ id: `${anchorPrefix}-${ref}`, text: taskText(cloudLanes.footnotes[ref - 1]) }));
	const executionNotes = notes([1, 2, 3, 6]);
	const extractionNotes = notes([4]);
	const vaultNotes = notes([5]);

	const lanes = {
		execution: 'Interactive execution',
		extraction: 'Read and PDF extraction',
		vault: 'Live 1Password sign-in'
	};
	const extractionChart = 'Median read and PDF task sum';
	const vaultChart = 'Median end-to-end demo login';

	const untimedRows = cloudLanes.executionRows.filter((row) => row.taskSeriesS === null);

	const timedRows = cloudLanes.executionRows.flatMap((row) =>
		row.taskSeriesS === null ? [] : [{ ...row, taskSeriesS: row.taskSeriesS }]
	).sort((a, b) => a.taskSeriesS - b.taskSeriesS);

	const executionChartRows: ChartRow[] = timedRows.map((row) => ({
		id: row.id,
		label: row.name,
		value: row.taskSeriesS,
		display: `${num(row.taskSeriesS, 2)} ${labels.units.seconds}`,
		note: fraction(row.passed),
		fill: row.color,
		details: [row.lane, fraction(row.passed)]
	}));

	const extractionChartRows: ChartRow[] = cloudLanes.extractionRows
		.filter((row) => row.passed.passed === row.passed.total)
		.sort((a, b) => a.readSeriesS - b.readSeriesS)
		.map((row) => ({
			id: row.id,
			label: row.name,
			value: row.readSeriesS,
			display: `${num(row.readSeriesS, 2)} ${labels.units.seconds}`,
			note: fraction(row.passed),
			fill: row.color,
			details: [row.endpoint, row.rateLimitNote]
		}));
	const extractionFailures = cloudLanes.extractionRows.filter((row) => row.passed.passed < row.passed.total);

	const vaultChartRows: ChartRow[] = [...cloudLanes.liveVaultRows]
		.sort((a, b) => a.endToEndMedianS - b.endToEndMedianS)
		.map((row) => ({
			id: row.id,
			label: row.name,
			value: row.endToEndMedianS,
			display: `${num(row.endToEndMedianS, 2)} ${labels.units.seconds}`,
			note: row.decoySummary,
			fill: row.color,
			details: [row.channel, row.cloudflareOutcome]
		}));

</script>

{#snippet footnoteList(items: readonly { id: string; text: string }[])}
	<ol>
		{#each items as note (note.id)}
			<li id={note.id}>{note.text}</li>
		{/each}
	</ol>
{/snippet}

<StageSection id={cloudLanes.id} copy={copy.stages.cloudApis}>
	<div class="lane">
		<h3>{lanes.execution}</h3>
		<ChartFigure id="cloud-lanes-speed-chart" title={l.speedChart} subtitle={labels.preliminary}>
			<RankedBars rows={executionChartRows} title={l.speedChart} />
			{#each untimedRows as row (row.id)}
				<p class="untimed">
					<StatusChip label="{row.name}: {fraction(row.passed)}, untimed" note={row.persistenceNote} {anchorPrefix} />
				</p>
			{/each}
		</ChartFigure>
		<Evidence id="cloud-lanes-execution" summary={l.executionTable}>
			<DataTable caption={l.executionTable}>
				<thead>
					<tr>
						<th scope="col">{h.candidate}</th>
						<th scope="col">{h.lane}</th>
						<th scope="col" class="num">{h.passed}</th>
						<th scope="col" class="num">{h.coldBootMs}</th>
						<th scope="col" class="num">{h.rttMs}</th>
						<th scope="col" class="num">{h.taskSeriesS}</th>
						<th scope="col">{h.persistenceIo}</th>
						<th scope="col">{h.botLiveView}</th>
					</tr>
				</thead>
				<tbody>
					{#each cloudLanes.executionRows as row (row.id)}
						<tr style:--row={row.color}>
							<th scope="row">{row.name}</th>
							<td class="mono-cell">{row.lane}</td>
							<td class="num">{fraction(row.passed)}</td>
							<td class="num mono-cell">{row.coldBootMs === null ? `${labels.values.notAvailable}*` : `${num(row.coldBootMs, 0)}${row.id === 'kernel-cloud-headless' ? ' POST*' : ''}`}</td>
							<td class="num">{row.rttMs === null ? `${labels.values.notAvailable}*` : num(row.rttMs, 1)}</td>
							<td class="num">{optionalNum(row.taskSeriesS, 2)}</td>
							<td>
								{#if row.persistenceNote}
									<StatusChip label={row.persistenceAndIo} note={row.persistenceNote} {anchorPrefix} />
								{:else}
									{row.persistenceAndIo}
								{/if}
							</td>
							<td>
								{#if row.botNote}
									<StatusChip label={row.botAndLiveView} note={row.botNote} {anchorPrefix} />
								{:else}
									{row.botAndLiveView}
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
			{@render footnoteList(executionNotes)}
		</Evidence>
	</div>

	<div class="lane">
		<h3>{lanes.extraction}</h3>
		<ChartFigure id="cloud-lanes-extraction-chart" title={extractionChart} subtitle={labels.preliminary}>
			<RankedBars rows={extractionChartRows} title={extractionChart} />
			<p class="chart-note">
				{#each cloudLanes.extractionRows as row (row.id)}
					<StatusChip label="{row.name}: {row.rateLimitNote}{extractionFailures.includes(row) ? `, ${fraction(row.passed)}` : ''}" note={row.noteRef} {anchorPrefix} />
				{/each}
			</p>
		</ChartFigure>
		<Evidence id="cloud-lanes-extraction" summary={l.extractionTable}>
			<DataTable caption={l.extractionTable}>
				<thead>
					<tr>
						<th scope="col">{h.candidate}</th>
						<th scope="col">{h.endpoint}</th>
						<th scope="col" class="num">{h.passed}</th>
						<th scope="col" class="num">{h.readSeriesS}</th>
						<th scope="col" class="num">{h.t1S}</th>
						<th scope="col" class="num">{h.t3S}</th>
						<th scope="col" class="num">{h.c12PdfS}</th>
						<th scope="col" class="num">{h.tokens}</th>
						<th scope="col">{h.rateTier}</th>
					</tr>
				</thead>
				<tbody>
					{#each cloudLanes.extractionRows as row (row.id)}
						<tr style:--row={row.color}>
							<th scope="row">{row.name}</th>
							<td class="mono-cell">{row.endpoint}</td>
							<td class="num">{fraction(row.passed)}</td>
							<td class="num">{num(row.readSeriesS, 2)}</td>
							<td class="num">{num(row.t1S, 2)}</td>
							<td class="num">{num(row.t3S, 2)}</td>
							<td class="num">{num(row.c12PdfS, 2)}</td>
							<td class="num mono-cell">{num(row.tokensMedian)} {row.tokenUnit}</td>
							<td>
								{#if row.noteRef}
									<StatusChip label={row.rateLimitNote} note={row.noteRef} {anchorPrefix} />
								{:else}
									{row.rateLimitNote}
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
			{@render footnoteList(extractionNotes)}
		</Evidence>
	</div>

	<div class="lane">
		<h3>{lanes.vault}</h3>
		<ChartFigure id="cloud-lanes-vault-chart" title={vaultChart} subtitle={labels.preliminary}>
			<RankedBars rows={vaultChartRows} title={vaultChart} />
			<p class="chart-note">
				{#each cloudLanes.liveVaultRows as row (row.id)}
					<StatusChip label="{row.name}: Cloudflare {row.cloudflareOutcome}" note={row.noteRef} {anchorPrefix} />
				{/each}
			</p>
		</ChartFigure>
		<Evidence id="cloud-lanes-vault" summary={l.vaultTable}>
			<DataTable caption={l.vaultTable}>
				<thead>
					<tr>
						<th scope="col">{h.candidate}</th>
						<th scope="col">{h.secretChannel}</th>
						<th scope="col">{h.decoysRefused}</th>
						<th scope="col" class="num">{h.fillFlowS}</th>
						<th scope="col" class="num">{h.e2eAuthS}</th>
						<th scope="col" class="num">{h.secretMatches}</th>
						<th scope="col">{h.cloudflareProbe}</th>
					</tr>
				</thead>
				<tbody>
					{#each cloudLanes.liveVaultRows as row (row.id)}
						<tr style:--row={row.color}>
							<th scope="row">{row.name}</th>
							<td class="mono-cell">{row.channel}</td>
							<td class="mono-cell">{row.decoySummary}</td>
							<td class="num">{num(row.fillOrFlowMedianS, 2)}</td>
							<td class="num">{num(row.endToEndMedianS, 2)}</td>
							<td class="num">{row.secretMatches}</td>
							<td><StatusChip label={row.cloudflareOutcome} note={row.noteRef} {anchorPrefix} /></td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
			{@render footnoteList(vaultNotes)}
		</Evidence>
	</div>
</StageSection>

<style>
	.lane {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
	}

	h3 {
		font-family: var(--mono);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.untimed,
	.chart-note {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.8rem;
	}

	.mono-cell {
		font-family: var(--mono);
		font-size: 0.76rem;
		font-variant-numeric: tabular-nums;
	}
</style>
