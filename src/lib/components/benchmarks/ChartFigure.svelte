<script lang="ts">
	import type { Snippet } from 'svelte';
	import Legend from './Legend.svelte';
	import type { LegendItem } from './format.js';
	import { labels } from './labels.js';

	type Props = {
		id: string;
		title: string;
		subtitle?: string;
		legend?: readonly LegendItem[];
		footnote?: string;
		children: Snippet;
		table?: Snippet;
		tableLabel?: string;
	};

	let { id, title, subtitle, legend, footnote, children, table, tableLabel = labels.tableToggle }: Props = $props();
</script>

<figure class="chart-figure" {id}>
	{#if subtitle}
		<figcaption class="chart-head">
			<span class="chart-title">{title}</span>
			<span class="chart-subtitle">{subtitle}</span>
		</figcaption>
	{:else}
		<figcaption class="chart-title">{title}</figcaption>
	{/if}
	{#if legend}
		<Legend items={legend} />
	{/if}
	{@render children()}
	{#if footnote}
		<p class="chart-footnote">{footnote}</p>
	{/if}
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

	.chart-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 0.8rem;
		margin-bottom: 1rem;
	}

	.chart-head .chart-title {
		margin-bottom: 0;
		font-size: 0.95rem;
		font-weight: 500;
	}

	.chart-subtitle {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.02em;
		color: var(--fg-muted);
	}

	.chart-footnote {
		margin-top: 0.5rem;
		font-family: var(--mono);
		font-size: 0.78rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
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
