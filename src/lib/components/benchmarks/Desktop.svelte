<script lang="ts">
	import { desktopLane, type DesktopToolRow, type RouteHold } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import StageSection from './StageSection.svelte';
	import { num } from './format.js';
	import { labels } from './labels.js';

	const l = labels.desktop;
	const m = l.measures;

	const measures: { label: string; value: (tool: DesktopToolRow) => string }[] = [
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
		{ label: m.teardown, value: (tool) => num(tool.teardownMs, 1) }
	];

	const tools = desktopLane.tools;
	const duels: { label: string; pick: (tool: DesktopToolRow) => number; digits: number }[] = [
		{ label: m.tree, pick: (tool) => tool.treeMs, digits: 0 },
		{ label: m.listWindows, pick: (tool) => tool.listWindowsMs, digits: 0 },
		{ label: m.screenshot, pick: (tool) => tool.screenshotMs, digits: 0 },
		{ label: m.click, pick: (tool) => tool.clickMs, digits: 0 },
		{ label: m.type, pick: (tool) => tool.typeMs, digits: 0 },
		{ label: m.checkbox, pick: (tool) => tool.checkboxMs, digits: 0 },
		{ label: m.teardown, pick: (tool) => tool.teardownMs, digits: 1 },
		{ label: m.treeTokens, pick: (tool) => tool.treeTokens, digits: 0 }
	];
	const compareRows = duels.map(({ label, pick, digits }) => {
		const raw = tools.map((tool) => pick(tool));
		const max = Math.max(...raw);
		const min = Math.min(...raw);
		return {
			label,
			cells: tools.map((tool, index) => {
				const value = raw[index];
				return {
					id: tool.id,
					value: num(value, digits),
					share: max > 0 ? value / max : 0,
					wins: value === min
				};
			})
		};
	});
</script>

{#snippet holdTable(caption: string, holds: readonly RouteHold[])}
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
					<th scope="row">{hold.name}*</th>
					<td class="num">{hold.version ?? labels.values.notAvailable}</td>
					<td>{hold.reason}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet detailTables()}
	<DataTable caption={l.table} sortable={false}>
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
	{@render holdTable(l.holdsTable, desktopLane.holds)}
	{@render holdTable(l.agentHoldsTable, desktopLane.agentHolds)}
{/snippet}

<StageSection id={desktopLane.id} copy={agentBrowsersCopy.stages.desktop}>
	<ChartFigure id="chart-desktop-duel" title={l.compareChart} subtitle={l.compareSubtitle} table={detailTables} tableLabel={labels.tablesToggle}>
		<div class="duel" style:--cols={tools.length} role="table" aria-label={l.compareChart}>
			<div class="duel-row duel-head" role="row">
				<span class="measure" role="columnheader">{l.headers.measure}</span>
				{#each tools as tool (tool.id)}
					<span class="side" role="columnheader">{tool.name} <span class="version">{tool.version}</span></span>
				{/each}
			</div>
			{#each compareRows as row (row.label)}
				<div class="duel-row" role="row">
					<span class="measure" role="rowheader">{row.label}</span>
					{#each row.cells as cell (cell.id)}
						<span class="side" role="cell">
							<span class="track"><span class={['bar', cell.wins && 'wins']} style:--w={cell.share}></span></span>
							<span class={['value', cell.wins && 'wins']}>{cell.value}</span>
						</span>
					{/each}
				</div>
			{/each}
		</div>
	</ChartFigure>
</StageSection>

<style>
	.duel {
		display: grid;
		gap: 0.15rem;
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
	}

	.duel-row {
		display: grid;
		grid-template-columns: 10.5rem repeat(var(--cols), minmax(0, 1fr));
		align-items: center;
		gap: 0.9rem;
		min-height: 2rem;
	}

	.duel-head {
		margin-bottom: 0.4rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--border-strong);
		font-weight: 500;
		color: var(--fg-strong);
	}

	.duel-head .measure {
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.version {
		font-size: 0.68rem;
		font-weight: 400;
		color: var(--fg-muted);
	}

	.side {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 3.75rem;
		align-items: center;
		gap: 0.55rem;
	}

	.duel-head .side {
		display: block;
	}

	.measure {
		color: var(--fg);
	}

	.track {
		position: relative;
		height: 0.7rem;
	}

	.bar {
		position: absolute;
		inset-block: 0;
		left: 0;
		width: max(0.7rem, calc(var(--w) * 100%));
		border-radius: 999px;
		background: var(--chart-muted);
	}

	.bar.wins {
		background: var(--accent);
	}

	.value {
		text-align: right;
		color: var(--fg-muted);
	}

	.value.wins {
		font-weight: 600;
		color: var(--fg-strong);
	}
</style>
