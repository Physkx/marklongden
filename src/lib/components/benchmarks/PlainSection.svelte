<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		id: string;
		heading: string;
		children: Snippet;
	};

	let { id, heading, children }: Props = $props();
</script>

<section class="plain-section" {id} aria-labelledby="{id}-heading">
	<h2 id="{id}-heading">{heading}</h2>
	<div class="plain-body">
		{@render children()}
	</div>
</section>

<style>
	.plain-section {
		padding-top: 4.5rem;
		scroll-margin-top: 1rem;
	}

	h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
		font-family: var(--display);
		font-weight: 500;
		font-size: clamp(1.7rem, 4vw, 2.35rem);
		line-height: 1.12;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.plain-body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		margin-top: 1.5rem;
	}
</style>
