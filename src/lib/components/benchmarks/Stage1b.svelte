<script lang="ts">
	import { stage1b, type CoverageCell } from '#lib/content/benchmarks/agent-browsers.js';
	import { domFriction, type DomFrictionTaskResult } from '#lib/content/benchmarks/agent-browsers-stage1.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { browserFill, browserName, coverageTasks, optionalNum, seconds, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage1b;
	const h = l.headers;
	const coverage = stage1b.summary
		.map((row) => ({
			...row,
			name: browserName(row.browser),
			cells: stage1b.matrix.find(({ browser }) => browser === row.browser)!.cells
		}))
		.sort((a, b) => b.passed - a.passed || a.name.localeCompare(b.name));
	let selected = $state(0);
	const result = $derived(coverage[selected]);

	const adRows: ChartRow[] = stage1b.adHeavyPage
		.flatMap((row) => (row.networkResponses === null ? [] : [{ ...row, networkResponses: row.networkResponses }]))
		.sort((a, b) => a.networkResponses - b.networkResponses)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.networkResponses,
			display: String(row.networkResponses),
			fill: browserFill(row.browser),
			details: [`${h.getHtml}: ${optionalNum(row.getHtmlKB)}`]
		}));

	const chipLabel = (cell: CoverageCell): string | null => {
		if (!cell.nonPass) return null;
		if (cell.nonPass === 'unsupported') return labels.chips.unsupported;
		if (cell.nonPass === 'needs-human') return labels.chips.needsHuman;
		return labels.chips.fail;
	};

	const frictionLabel = (cell: DomFrictionTaskResult): string =>
		cell.medianMs === null ? `${cell.passed}/${cell.total}` : `${cell.passed}/${cell.total} (${cell.medianMs} ms)`;
	const adapterLabels: Record<(typeof domFriction.rows)[number]['adapter'], string> = {
		playwright: 'Playwright',
		'raw-cdp': 'Raw CDP',
		'webdriver-bidi': 'WebDriver BiDi',
		'playwright-mcp': 'Playwright MCP 0.0.86',
		'playwright-cdp': 'Playwright over CDP',
		'playwright-headful': 'Playwright (headful)',
		safaridriver: 'safaridriver W3C',
		'yab-exec': 'Yab Exec CLI'
	};
</script>

{#snippet summaryTables()}
	<DataTable id="table-s1b-summary" caption={l.summaryTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.unsupported}</th>
				<th scope="col" class="num">{h.approvalRequired}</th>
				<th scope="col" class="num">{h.otherFailure}</th>
			</tr>
		</thead>
		<tbody>
			{#each coverage as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{row.name}</th>
					<td class="num">{row.passed}</td>
					<td class="num">{row.unsupported}</td>
					<td class="num">{row.approvalRequired}</td>
					<td class="num">{row.otherFailure}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet adTable()}
	<DataTable caption={l.adTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.snapshot}</th>
				<th scope="col" class="num">{h.observe}</th>
				<th scope="col" class="num">{h.getHtml}</th>
				<th scope="col" class="num">{h.readH1}</th>
				<th scope="col" class="num">{h.responses}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage1b.adHeavyPage as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					{#if row.networkResponses === null}
						<td class="num" colspan="5">{labels.values.noReading}</td>
					{:else}
						<td class="num">{optionalNum(row.snapshotKB)}</td>
						<td class="num">{optionalNum(row.observeKB)}</td>
						<td class="num">{optionalNum(row.getHtmlKB)}</td>
						<td class="num">{optionalNum(row.readH1KB)}</td>
						<td class="num">{row.networkResponses}</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-1b" copy={agentBrowsersCopy.stages.stage1b}>
	<div class="pair">
		<ChartFigure id="chart-s1b-coverage" title={l.coverageChart} table={summaryTables} tableLabel="Compare all browsers">
			<div class="selection">
				<select aria-label={h.browser} bind:value={selected} aria-controls="s1b-results">
					{#each coverage as row, i (row.browser)}
						<option value={i}>{row.name}</option>
					{/each}
				</select>
				<output>{result.passed}/{result.total} passed</output>
			</div>
			<dl class="counts">
				<div><dt>{h.unsupported}</dt><dd>{result.unsupported}</dd></div>
				<div><dt>{h.approvalRequired}</dt><dd>{result.approvalRequired}</dd></div>
				<div><dt>{h.otherFailure}</dt><dd>{result.otherFailure}</dd></div>
			</dl>
			<table id="s1b-results" aria-label="{result.name} feature tests">
				<thead>
					<tr>
						<th scope="col">Feature</th>
						<th scope="col">Passed</th>
						<th scope="col">Median / status</th>
					</tr>
				</thead>
				<tbody>
					{#each coverageTasks as task (task.id)}
						{@const cell = result.cells[task.id]}
						{@const chip = chipLabel(cell)}
						<tr>
							<th scope="row">
								<details>
									<summary>{task.name}</summary>
									{task.description}
								</details>
							</th>
							<td>{cell.passed}/{cell.total}</td>
							<td>
								{#if chip}<span>{chip}</span>{/if}
								{#if cell.medianPassS !== null}{seconds(cell.medianPassS, 3)}{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</ChartFigure>
		<ChartFigure id="chart-s1b-ad-responses" title={l.adChart} subtitle={l.adAxis} table={adTable}>
			<RankedBars rows={adRows} domain={[0, 400]} title={l.adChart} />
		</ChartFigure>
	</div>
	<p class="footnote">{l.footnote}</p>
	<div class="matrix-card">
		<DataTable id="table-s1b-dom-friction" caption={l.domFrictionTable}>
			<thead>
				<tr>
					<th scope="col">{h.adapter}</th>
					<th scope="col">{h.browser}</th>
					<th scope="col" class="num">{h.domPassed}</th>
					<th scope="col" class="num">{h.c15}</th>
					<th scope="col" class="num">{h.c16}</th>
					<th scope="col" class="num">{h.c17}</th>
					<th scope="col" class="num">{h.c18}</th>
				</tr>
			</thead>
			<tbody>
				{#each domFriction.rows as row (`${row.adapter}-${row.browser}`)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{adapterLabels[row.adapter]}</th>
						<td>{browserName(row.browser)}</td>
						<td class="num">{row.passed}/{row.total}</td>
						<td class="num">
							{#if row.c15.passed === 0}
								<StatusChip label="{labels.chips.fail} {row.c15.passed}/{row.c15.total}" />
							{:else}
								{frictionLabel(row.c15)}
							{/if}
						</td>
						<td class="num">
							{#if row.c16.passed === 0}
								<StatusChip label="{labels.chips.fail} {row.c16.passed}/{row.c16.total}" />
							{:else}
								{frictionLabel(row.c16)}
							{/if}
						</td>
						<td class="num">{frictionLabel(row.c17)}</td>
						<td class="num">{frictionLabel(row.c18)}</td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">Playwright total</th>
					<td>10 browsers</td>
					<td class="num">{domFriction.playwrightTotal.passed}/{domFriction.playwrightTotal.total}</td>
					<td colspan="4"></td>
				</tr>
				<tr>
					<th scope="row">Raw CDP total</th>
					<td>11 browsers</td>
					<td class="num">{domFriction.rawCdpTotal.passed}/{domFriction.rawCdpTotal.total}</td>
					<td colspan="4"></td>
				</tr>
				<tr>
					<th scope="row">WebDriver BiDi total</th>
					<td>2 browsers</td>
					<td class="num">{domFriction.webDriverBidiTotal.passed}/{domFriction.webDriverBidiTotal.total}</td>
					<td colspan="4"></td>
				</tr>
				<tr>
					<th scope="row">Playwright MCP 0.0.86 total</th>
					<td>2 browsers</td>
					<td class="num">{domFriction.playwrightMcpTotal.passed}/{domFriction.playwrightMcpTotal.total}</td>
					<td colspan="4"></td>
				</tr>
			</tfoot>
		</DataTable>
		<p class="footnote">{domFriction.note}</p>
	</div>
</StageSection>

<style>
	.selection, .counts, .counts div {
		display: flex;
		gap: 0.4rem;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
	}

	select {
		font: 1.25rem/1.2 var(--serif);
		background: var(--bg);
		color: var(--fg-strong);
		border: 1px solid var(--border-strong);
		padding: 0.35rem 0.6rem;
		min-height: 44px;
		cursor: pointer;
	}

	output, dd {
		color: var(--accent-strong);
	}

	output, dd, td {
		font: 0.8rem/1.4 var(--mono);
		font-variant-numeric: tabular-nums;
	}

	.counts {
		margin: 0.65rem 0 1rem;
		font-size: 1rem;
		line-height: 1.25;
	}

	#s1b-results {
		width: 100%;
		border-collapse: collapse;
		line-height: 1.3;
	}

	#s1b-results :is(th, td) {
		border-bottom: 1px solid var(--border);
		padding-block: 0.35rem;
		text-align: right;
		vertical-align: baseline;
	}

	#s1b-results thead th, #s1b-results td span {
		font: 0.75rem/1.35 var(--mono);
		color: var(--fg-muted);
	}

	#s1b-results th:first-child {
		text-align: left;
		width: 44%;
		overflow-wrap: anywhere;
	}

	#s1b-results :is(td, th):last-child {
		width: 38%;
		padding-left: 0.6rem;
	}

	#s1b-results td span {
		display: block;
	}

	#s1b-results details {
		font-size: 0.95rem;
		font-weight: 400;
		color: var(--fg-muted);
	}

	#s1b-results summary {
		font-size: 1.0625rem;
		color: var(--fg-strong);
		cursor: pointer;
	}

	#s1b-results summary::marker {
		font-size: 0.7em;
		color: var(--accent);
	}

	.footnote {
		margin: 0.15rem 0 0;
		font-size: 0.88rem;
		line-height: 1.55;
		color: var(--fg-muted);
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		gap: 1rem;
		align-items: start;
	}

	.pair :global(.chart-figure:has(> .chart-table[open])) {
		grid-column: 1 / -1;
	}

	.matrix-card {
		padding: 1.1rem 1.1rem 0.25rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}
</style>
