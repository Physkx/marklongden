<script lang="ts">
	import { stage2a, stage2b, type BrowserId, type Stage2aTokens } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, fraction, median, muted, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage2a;
	const h = l.headers;
	const modelNames = new Map(stage2a.models.map((model) => [model.id, model.name]));
	const advanced = new Set<BrowserId>(stage2b.run.browsers);

	const byBrowser = new Map<BrowserId, (typeof stage2a.batteries)[number][]>();
	for (const battery of stage2a.batteries) {
		byBrowser.set(battery.browser, [...(byBrowser.get(battery.browser) ?? []), battery]);
	}

	const taskSumRows: ChartRow[] = [...byBrowser]
		.map(([browser, batteries]) => ({
			browser,
			batteries,
			value: median(batteries.map((battery) => battery.ordinaryTasks.taskSumS))
		}))
		.sort((a, b) => a.value - b.value)
		.map(({ browser, batteries, value }) => ({
			id: browser,
			label: browserName(browser),
			value,
			display: `${num(value, 1)} ${labels.units.seconds}`,
			fill: advanced.has(browser) ? browserFill(browser) : muted,
			details: batteries.map(
				(battery) => `${modelNames.get(battery.model) ?? battery.model}: ${num(battery.ordinaryTasks.taskSumS, 1)} ${labels.units.seconds}`
			)
		}));

	const legend = [{ label: labels.legend.screenedOut, fill: muted }];

	const outputTokens = (tokens: Stage2aTokens): string =>
		tokens.kind === 'unavailable' ? labels.values.notAvailable : num(tokens.outputTokens);
</script>

{#snippet table()}
	<DataTable caption="{stage2a.title}: {labels.resultsCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.model}</th>
				<th scope="col" class="num">{h.battery}</th>
				<th scope="col" class="num">{h.wall}</th>
				<th scope="col" class="num">{h.ordinary}</th>
				<th scope="col" class="num">{h.taskSum}</th>
				<th scope="col" class="num">{h.cliCalls}</th>
				<th scope="col">{h.t5Mode}</th>
				<th scope="col" class="num">{h.outputTokens}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2a.batteries as battery (`${battery.browser}-${battery.model}`)}
				<tr style:--row={browserFill(battery.browser)}>
					<th scope="row">{browserName(battery.browser)}</th>
					<td>{modelNames.get(battery.model)}</td>
					<td class="num">{fraction(battery.battery)}</td>
					<td class="num">{num(battery.batteryWallS, 1)}</td>
					<td class="num">{battery.ordinaryTasks.passed}/{battery.ordinaryTasks.total}</td>
					<td class="num">{num(battery.ordinaryTasks.taskSumS, 1)}</td>
					<td class="num">{battery.ordinaryTasks.cliCalls}</td>
					<td>{battery.t5Mode}</td>
					<td class="num">{outputTokens(battery.tokens)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption="{stage2a.title}: {labels.resourcesCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.model}</th>
				<th scope="col" class="num">{h.medianRss}</th>
				<th scope="col" class="num">{h.peakRss}</th>
				<th scope="col" class="num">{h.medianCpu}</th>
				<th scope="col" class="num">{h.peakCpu}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2a.batteries as battery (`${battery.browser}-${battery.model}`)}
				<tr style:--row={browserFill(battery.browser)}>
					<th scope="row">{browserName(battery.browser)}</th>
					<td>{modelNames.get(battery.model)}</td>
					{#if battery.resources}
						<td class="num">{num(battery.resources.medianRssMiB, 1)}</td>
						<td class="num">{num(battery.resources.peakRssMiB, 1)}</td>
						<td class="num">{num(battery.resources.medianCpuPct, 1)}</td>
						<td class="num">{num(battery.resources.peakCpuPct, 1)}</td>
					{:else}
						<td class="num" colspan="4">{labels.values.notAvailable}</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-2a" copy={agentBrowsersCopy.stages.stage2a} status={stage2a.status}>
	<ChartFigure id="chart-s2a-task-sum" title={l.taskSumChart} {legend} {table}>
		<HBarChart rows={taskSumRows} axisLabel={l.taskSumAxis} title={l.taskSumChart} ticks={5} />
	</ChartFigure>
</StageSection>
