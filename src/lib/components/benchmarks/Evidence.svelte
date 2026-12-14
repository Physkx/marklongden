<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		id?: string;
		summary: string;
		children: Snippet;
	};

	let { id, summary, children }: Props = $props();
</script>

<details class="evidence" {id}>
	<summary>{summary}</summary>
	<div class="evidence-body">
		{@render children()}
	</div>
</details>

<style>
	.evidence {
		min-width: 0;
		padding: 0.85rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		scroll-margin-top: 1rem;
	}

	summary {
		width: fit-content;
		font: 500 0.9rem/1.6 var(--mono);
		color: var(--fg-strong);
		cursor: pointer;
	}

	summary:hover,
	summary:focus-visible {
		color: var(--accent-strong);
	}

	summary::marker {
		color: var(--accent);
	}

	.evidence-body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.9rem;
		margin-top: 1rem;
	}

	.evidence-body :global(:is(p, ol)) {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.55;
		color: var(--fg-muted);
	}

	.evidence-body :global(ol) {
		display: grid;
		gap: 0.45rem;
		padding-left: 0;
		list-style: none;
	}

	.evidence-body :global(li) {
		scroll-margin-top: 1rem;
	}
</style>
