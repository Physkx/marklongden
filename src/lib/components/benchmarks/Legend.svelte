<script lang="ts">
	import type { LegendItem } from './format.js';

	type Props = { items: readonly LegendItem[] };

	let { items }: Props = $props();
</script>

<ul class="legend">
	{#each items as item (item.label)}
		<li><span class="swatch" style:background={item.fill}></span>{item.label}</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.1rem;
		margin-bottom: 0.75rem;
		list-style: none;
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--fg);
	}

	.legend li {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.swatch {
		width: 12px;
		height: 12px;
		border-radius: 3px;
	}
</style>
