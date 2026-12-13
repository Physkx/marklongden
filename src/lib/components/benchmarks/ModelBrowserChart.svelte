<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stage2b, type BrowserResult, type BrowserTable } from '#lib/content/benchmarks/agent-browsers-models.js';
	import ChartFigure from './ChartFigure.svelte';
	import Comparison from './Comparison.svelte';
	import { labels } from './labels.js';

	type TitledTable = BrowserTable & { readonly title: string };
	let { id, title, subtitle, children, browserTable, low }: {
		id: string;
		title: string;
		subtitle?: string;
		low?: { label: string; chart: Snippet; table: Snippet };
		children: Snippet<[readonly BrowserResult[]]>;
		browserTable: Snippet<[TitledTable]>;
	} = $props();

	const l = labels.stage2b;
	const { browserTables, followUp, mcp } = stage2b;
	const combined = browserTables.find((table) => table.id === 'combined') ?? browserTables[0];
	const choices = $derived([
		{ id: 'cli', label: 'CLI' },
		{ id: 'terra', label: l.terraGroup },
		{ id: 'mcp', label: low ? l.mcpHigh : l.mcpGroup },
		...(low ? [{ id: 'low' as const, label: low.label }] : [])
	] as const);
	const tables: Record<'cli' | 'terra' | 'mcp', readonly TitledTable[]> = {
		cli: [combined, { title: l.followUpBrowsersTable, ...followUp.braveCra }],
		terra: [{ title: l.terraTable, ...followUp.terra }],
		mcp: [{ title: l.mcpBrowsersTable, ...mcp.sweep }]
	};
	let active = $state<(typeof choices)[number]['id']>('cli');
	const selected = $derived(active === 'low' ? [] : tables[active]);
	const rows = $derived(selected.flatMap((item) => item.rows));
</script>

<ChartFigure {id} {title} {subtitle} tableLabel={active === 'cli' ? labels.tablesToggle : labels.tableToggle}>
	<Comparison label={title} {choices} bind:active>
		{#if active === 'low' && low}
			{@render low.chart()}
		{:else}
			{@render children(rows)}
		{/if}
	</Comparison>
	{#snippet table()}
		{#if active === 'low' && low}
			{@render low.table()}
		{/if}
		{#each selected as item (item.title)}
			{@render browserTable(item)}
		{/each}
		{#if active === 'cli'}
			{#each browserTables.filter((item) => item.id !== 'combined') as item (item.id)}
				<details>
					<summary>{item.title}</summary>
					{@render browserTable(item)}
				</details>
			{/each}
		{/if}
	{/snippet}
</ChartFigure>

<style>
	summary {
		padding-block: 0.7rem;
		color: var(--fg-muted);
		font: 0.78rem/1.5 var(--mono);
		cursor: pointer;
	}

	summary:hover, summary:focus-visible { color: var(--accent-strong); }
</style>
