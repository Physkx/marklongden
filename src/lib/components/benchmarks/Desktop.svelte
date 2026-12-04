<script lang="ts">
	import { desktopLane, type DesktopToolRow, type RouteHold } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import StageSection from './StageSection.svelte';
	import { fraction, num } from './format.js';
	import { labels } from './labels.js';

	const l = labels.desktop;
	const m = l.measures;

	const measures: { label: string; value: (tool: DesktopToolRow) => string }[] = [
		{ label: m.passed, value: (tool) => fraction(tool.passed) },
		{ label: m.retriedRuns, value: (tool) => `${tool.retriedRuns}/${tool.passed.total}` },
		{ label: m.listWindows, value: (tool) => num(tool.listWindowsMs, 1) },
		{ label: m.tree, value: (tool) => num(tool.treeMs, 1) },
		{ label: m.treeNodes, value: (tool) => num(tool.treeNodes) },
		{ label: m.treeTokens, value: (tool) => num(tool.treeTokens) },
		{ label: m.screenshot, value: (tool) => num(tool.screenshotMs, 1) },
		{ label: m.screenshotKB, value: (tool) => num(tool.screenshotKB) },
		{ label: m.click, value: (tool) => num(tool.clickMs, 1) },
		{ label: m.type, value: (tool) => num(tool.typeMs, 1) },
		{ label: m.checkbox, value: (tool) => num(tool.checkboxMs, 1) },
		{ label: m.popup, value: (tool) => l.popup[tool.popup] },
		{ label: m.teardown, value: (tool) => num(tool.teardownMs, 1) },
		{ label: m.peakRss, value: (tool) => num(tool.peakRssMiB, 1) }
	];
</script>

{#snippet holdTable(caption: string, holds: readonly RouteHold[])}
	<div class="card">
		<DataTable {caption}>
			<thead>
				<tr>
					<th scope="col">{l.headers.tool}</th>
					<th scope="col" class="num">{l.headers.version}</th>
					<th scope="col" class="wide">{l.headers.reason}</th>
				</tr>
			</thead>
			<tbody>
				{#each holds as hold (hold.id)}
					<tr>
						<th scope="row">{hold.name}</th>
						<td class="num">{hold.version ?? labels.values.notAvailable}</td>
						<td>{hold.reason}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>
{/snippet}

<StageSection id={desktopLane.id} copy={agentBrowsersCopy.stages.desktop} status={desktopLane.status}>
	<div class="card">
		<DataTable caption={l.table}>
			<thead>
				<tr>
					<th scope="col">{l.headers.measure}</th>
					{#each desktopLane.tools as tool (tool.id)}
						<th scope="col" class="num">{tool.name} {tool.version}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each measures as measure (measure.label)}
					<tr>
						<th scope="row">{measure.label}</th>
						{#each desktopLane.tools as tool (tool.id)}
							<td class="num">{measure.value(tool)}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>

	{@render holdTable(l.holdsTable, desktopLane.holds)}
	{@render holdTable(l.agentHoldsTable, desktopLane.agentHolds)}
</StageSection>

<style>
	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}
</style>
