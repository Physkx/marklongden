<script lang="ts">
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { cloudLanes } from '#lib/content/benchmarks/agent-browsers-cloud.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { taskText, fraction, num, optionalNum, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.cloudApis;
	const h = l.headers;
	const anchorPrefix = 'cl-reason';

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
</script>

<StageSection id={cloudLanes.id} copy={copy.stages.cloudApis}>
	<ChartFigure id="cloud-lanes-speed-chart" title={l.speedChart} subtitle={labels.preliminary}>
		<RankedBars rows={executionChartRows} title={l.speedChart} />
	</ChartFigure>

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

	<ol class="footnotes">
		{#each cloudLanes.footnotes as note, idx (note)}
			<li id="{anchorPrefix}-{idx + 1}">{taskText(note)}</li>
		{/each}
	</ol>
</StageSection>

<style>
	.mono-cell {
		font-family: var(--mono);
		font-size: 0.76rem;
		font-variant-numeric: tabular-nums;
	}

	.footnotes {
		display: grid;
		gap: 0.45rem;
		padding-left: 0;
		list-style: none;
		font-size: 0.92rem;
		line-height: 1.55;
		color: var(--fg-muted);
	}
</style>
