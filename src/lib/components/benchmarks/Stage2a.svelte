<script lang="ts">
	import type { BrowserId } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage2a, stage2b, type ScreeningBattery } from '#lib/content/benchmarks/agent-browsers-models.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import Legend from './Legend.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, fraction, median, muted, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage2a;
	const h = l.headers;
	const modelNames = new Map(stage2a.models.map((model) => [model.id, model.name]));
	const advanced = new Set<BrowserId>(stage2b.browsers);

	const byBrowser = [...new Set(stage2a.batteries.map((battery) => battery.browser))].map(
		(browser): [BrowserId, ScreeningBattery[]] => [browser, stage2a.batteries.filter((battery) => battery.browser === browser)]
	);

	const taskSumRows: ChartRow[] = byBrowser
		.map(([browser, batteries]) => ({
			browser,
			batteries,
			value: median(batteries.map((battery) => battery.taskSumS))
		}))
		.sort((a, b) => a.value - b.value)
		.map(({ browser, batteries, value }) => ({
			id: browser,
			label: browserName(browser),
			value,
			display: `${num(value, 1)} ${labels.units.seconds}`,
			fill: advanced.has(browser) ? browserFill(browser) : muted,
			details: batteries.map(
				(battery) => `${modelNames.get(battery.model) ?? battery.model}: ${num(battery.taskSumS, 1)} ${labels.units.seconds}`
			)
		}));

	const legend = [{ label: labels.legend.screenedOut, fill: muted }];
</script>

{#snippet table()}
	<DataTable caption="{stage2a.title}: {labels.resultsCaption}">
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.model}</th>
				<th scope="col" class="num">{h.ordinary}</th>
				<th scope="col" class="num">{h.taskSum}</th>
				<th scope="col" class="num">{h.cliCalls}</th>
				<th scope="col">{h.t5Mode}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage2a.batteries as battery (`${battery.browser}-${battery.model}`)}
				<tr style:--row={browserFill(battery.browser)}>
					<th scope="row">{browserName(battery.browser)}</th>
					<td>{modelNames.get(battery.model)}</td>
					<td class="num">{fraction(battery.tasks)}</td>
					<td class="num">{num(battery.taskSumS, 1)}</td>
					<td class="num">{battery.cliCalls}</td>
					<td>{battery.t5}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-2a" copy={agentBrowsersCopy.stages.stage2a}>
	<Evidence id="chart-s2a-task-sum" summary={l.taskSumChart}>
		<Legend items={legend} />
		<RankedBars rows={taskSumRows} title={l.taskSumChart} />
		{@render table()}
	</Evidence>
</StageSection>
