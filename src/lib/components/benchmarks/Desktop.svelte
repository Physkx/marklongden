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

	const [left, right] = desktopLane.tools;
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
	const duelRows = duels.map(({ label, pick, digits }) => {
		const a = pick(left);
		const b = pick(right);
		const max = Math.max(a, b);
		return { label, a: { value: num(a, digits), share: a / max, wins: a < b }, b: { value: num(b, digits), share: b / max, wins: b < a } };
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
		<div class="duel" role="table" aria-label={l.compareChart}>
			<div class="duel-row duel-head" role="row">
				<span class="side left" role="columnheader">{left.name} <span class="version">{left.version}</span></span>
				<span class="measure" role="columnheader">{l.headers.measure}</span>
				<span class="side right" role="columnheader">{right.name} <span class="version">{right.version}</span></span>
			</div>
			{#each duelRows as row (row.label)}
				<div class="duel-row" role="row">
					<span class="side left" role="cell">
						<span class={['value', row.a.wins && 'wins']}>{row.a.value}</span>
						<span class="track"><span class={['bar', row.a.wins && 'wins']} style:--w={row.a.share}></span></span>
					</span>
					<span class="measure" role="rowheader">{row.label}</span>
					<span class="side right" role="cell">
						<span class="track"><span class={['bar', row.b.wins && 'wins']} style:--w={row.b.share}></span></span>
						<span class={['value', row.b.wins && 'wins']}>{row.b.value}</span>
					</span>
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
		grid-template-columns: minmax(0, 1fr) 10.5rem minmax(0, 1fr);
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
		align-items: center;
		gap: 0.6rem;
	}

	.side.left {
		grid-template-columns: 4rem minmax(0, 1fr);
		text-align: right;
	}

	.side.right {
		grid-template-columns: minmax(0, 1fr) 4rem;
	}

	.duel-head .side.left {
		display: block;
	}

	.duel-head .side.right {
		display: block;
	}

	.measure {
		text-align: center;
		color: var(--fg);
	}

	.track {
		position: relative;
		height: 0.7rem;
	}

	.bar {
		position: absolute;
		inset-block: 0;
		width: max(0.7rem, calc(var(--w) * 100%));
		border-radius: 999px;
		background: var(--chart-muted);
	}

	.left .bar {
		right: 0;
	}

	.right .bar {
		left: 0;
	}

	.bar.wins {
		background: var(--accent);
	}

	.value {
		color: var(--fg-muted);
	}

	.value.wins {
		font-weight: 600;
		color: var(--fg-strong);
	}
</style>
