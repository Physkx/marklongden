<script lang="ts">
	import { method, stage1b, type CoverageCell, type CoverageTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { browserFill, browserName, optionalNum, seconds, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage1b;
	const h = l.headers;
	const tasks = method.coverageTasks as readonly { id: CoverageTaskId; name: string; description: string }[];
	const half = Math.ceil(tasks.length / 2);
	const taskGroups = [tasks.slice(0, half), tasks.slice(half)];

	const coverageRows: ChartRow[] = [...stage1b.summary]
		.sort((a, b) => b.passed - a.passed || browserName(a.browser).localeCompare(browserName(b.browser)))
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.passed,
			display: `${row.passed}/${row.total}`,
			fill: browserFill(row.browser),
			details: [`${h.unsupported}: ${row.unsupported}`, `${h.approvalRequired}: ${row.approvalRequired}`, `${h.otherFailure}: ${row.otherFailure}`]
		}));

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
</script>

{#snippet summaryTables()}
	<DataTable caption={l.summaryTable}>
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
			{#each stage1b.summary as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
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

<StageSection id="stage-1b" copy={agentBrowsersCopy.stages.stage1b} status={stage1b.status}>
	<div class="pair">
		<ChartFigure id="chart-s1b-coverage" title={l.coverageChart} table={summaryTables}>
			<HBarChart rows={coverageRows} domain={[0, 42]} axisLabel={l.coverageAxis} title={l.coverageChart} ticks={6} />
		</ChartFigure>
		<ChartFigure id="chart-s1b-ad-responses" title={l.adChart} table={adTable}>
			<HBarChart rows={adRows} domain={[0, 200]} axisLabel={l.adAxis} title={l.adChart} />
		</ChartFigure>
	</div>
	<div class="matrix-card">
		{#each taskGroups as group (group[0].id)}
			<DataTable caption="{l.matrixTable}, {group[0].id} to {group[group.length - 1].id}">
				<thead>
					<tr>
						<th scope="col">{h.browser}</th>
						{#each group as task (task.id)}
							<th scope="col" class="num" title={task.description}>{task.id}<br />{task.name}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each stage1b.matrix as row (row.browser)}
						<tr style:--row={browserFill(row.browser)}>
							<th scope="row">{browserName(row.browser)}</th>
							{#each group as task (task.id)}
								{@const cell = row.cells[task.id]}
								{@const chip = chipLabel(cell)}
								<td class="num">
									{#if chip}
										<StatusChip label="{chip} {cell.passed}/{cell.total}" />
									{:else}
										<span title={cell.medianPassS === null ? undefined : seconds(cell.medianPassS, 2)}
											>{cell.passed}/{cell.total}</span
										>
									{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</DataTable>
		{/each}
	</div>
</StageSection>

<style>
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
