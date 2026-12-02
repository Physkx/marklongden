<script lang="ts">
	import type { Snippet } from 'svelte';
	import Legend from './Legend.svelte';
	import type { LegendItem } from './format.js';
	import { labels } from './labels.js';

	type Props = {
		id: string;
		title: string;
		legend?: readonly LegendItem[];
		children: Snippet;
		table?: Snippet;
		tableLabel?: string;
	};

	let { id, title, legend, children, table, tableLabel = labels.tableToggle }: Props = $props();
</script>

<figure class="chart-figure" {id}>
	<figcaption class="chart-title">{title}</figcaption>
	{#if legend}
		<Legend items={legend} />
	{/if}
	{@render children()}
	{#if table}
		<details class="chart-table">
			<summary>{tableLabel}</summary>
			{@render table()}
		</details>
	{/if}
</figure>

<style>
	.chart-figure {
		min-width: 0;
		padding: 1.1rem 1.1rem 0.9rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.chart-title {
		margin-bottom: 0.75rem;
		font-family: var(--mono);
		font-size: 0.8rem;
		line-height: 1.45;
		letter-spacing: 0.02em;
		color: var(--fg-strong);
	}

	.chart-table {
		margin-top: 1rem;
		border-top: 1px solid var(--border);
		padding-top: 0.6rem;
	}

	.chart-table summary {
		cursor: pointer;
		width: fit-content;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--fg-muted);
	}

	.chart-table summary:hover,
	.chart-table summary:focus-visible {
		color: var(--accent-strong);
	}

	.chart-table[open] summary {
		margin-bottom: 0.75rem;
	}
</style>
