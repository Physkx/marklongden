<script lang="ts">
	import type { Snippet } from 'svelte';
	import Legend from './Legend.svelte';
	import type { LegendItem } from './format.js';
	import { labels } from './labels.js';

	type Disclosure = {
		readonly label: string;
		readonly body: Snippet;
		readonly id?: string;
	};

	type Props = {
		id: string;
		title: string;
		subtitle?: string;
		legend?: readonly LegendItem[];
		footnote?: string;
		notes?: readonly string[];
		children: Snippet;
		table?: Snippet;
		tableLabel?: string;
		disclosures?: readonly Disclosure[];
	};

	let {
		id,
		title,
		subtitle,
		legend,
		footnote,
		notes = [],
		children,
		table,
		tableLabel = labels.tableToggle,
		disclosures = []
	}: Props = $props();
</script>

<figure class="chart-figure" {id}>
	<figcaption class="chart-head">
		<span class="chart-title">{title}</span>
		{#if subtitle}<span class="chart-subtitle">{subtitle}</span>{/if}
	</figcaption>
	{#if legend}
		<Legend items={legend} />
	{/if}
	{@render children()}
	{#each notes as note (note)}
		<p class="chart-footnote">{note}</p>
	{/each}
	{#if footnote && !table}<p class="chart-footnote">{footnote}</p>{/if}
	{#each disclosures as disclosure (disclosure.label)}
		<details class="chart-table" id={disclosure.id}>
			<summary>{disclosure.label}</summary>
			{@render disclosure.body()}
		</details>
	{/each}
	{#if table}
		<details class="chart-table">
			<summary>{tableLabel}</summary>
			{@render table()}
			{#if footnote}<p class="chart-footnote">{footnote}</p>{/if}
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
		font-family: var(--mono);
		font-size: 0.95rem;
		font-weight: 500;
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
		scroll-margin-top: 4.5rem;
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

	.chart-table + .chart-table {
		margin-top: 0;
	}

	.chart-table[open] summary {
		margin-bottom: 0.75rem;
	}
</style>
