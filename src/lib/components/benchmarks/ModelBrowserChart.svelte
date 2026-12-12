<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stage2b, type Stage2bBrowserRow, type Stage2bBrowserTable } from '#lib/content/benchmarks/agent-browsers.js';
	import ChartFigure from './ChartFigure.svelte';
	import Comparison from './Comparison.svelte';
	import { labels } from './labels.js';

	let { id, title, subtitle, children, browserTable }: {
		id: string;
		title: string;
		subtitle?: string;
		children: Snippet<[readonly Stage2bBrowserRow[], boolean]>;
		browserTable: Snippet<[Pick<Stage2bBrowserTable, 'title' | 'rows' | 'total'>, boolean]>;
	} = $props();

	const l = labels.stage2b;
	const { browserTables, followUp, mcp } = stage2b;
	const combined = browserTables.find((table) => table.id === 'combined') ?? browserTables[0];
	const choices = [
		{ id: 'cli', label: 'CLI' },
		{ id: 'terra', label: l.terraGroup },
		{ id: 'mcp', label: l.mcpGroup }
	] as const;
	const tables = {
		cli: [combined, { title: l.followUpBrowsersTable, rows: followUp.craBraveBrowsers, total: followUp.craBraveTotal }],
		terra: [{ title: l.terraTable, rows: followUp.terraBrowsers, total: followUp.terraTotal }],
		mcp: [{ title: l.mcpBrowsersTable, rows: mcp.browsers, total: mcp.total }]
	};
	let active = $state<(typeof choices)[number]['id']>('cli');
	const rows = $derived(tables[active].flatMap((table) => table.rows));
</script>

<ChartFigure {id} {title} {subtitle} tableLabel={active === 'cli' ? labels.tablesToggle : labels.tableToggle}>
	<Comparison label={title} {choices} bind:active>
		{@render children(rows, active === 'mcp')}
	</Comparison>
	{#snippet table()}
		{#each tables[active] as item (item.title)}
			{@render browserTable(item, active === 'mcp')}
		{/each}
		{#if active === 'cli'}
			{#each browserTables.filter((item) => item.id !== 'combined') as item (item.id)}
				<details>
					<summary>{item.title}</summary>
					{@render browserTable(item, false)}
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
