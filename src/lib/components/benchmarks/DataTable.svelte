<script lang="ts">
	import type { Snippet } from 'svelte';
	import { labels } from './labels.js';

	type Props = {
		caption: string;
		children: Snippet;
	};

	let { caption, children }: Props = $props();

	const focusWhenScrollable = (node: HTMLElement) => {
		const update = () => {
			if (node.scrollWidth > node.clientWidth) node.tabIndex = 0;
			else node.removeAttribute('tabindex');
		};
		const observer = new ResizeObserver(update);
		observer.observe(node);
		return () => observer.disconnect();
	};

	const markMissing = (node: HTMLTableElement) => {
		for (const cell of node.querySelectorAll('td')) {
			cell.classList.toggle('missing', cell.textContent?.trim() === labels.values.notAvailable);
		}
	};
</script>

<div class="table-scroll" role="region" aria-label={caption} {@attach focusWhenScrollable}>
	<table {@attach markMissing}>
		<caption>{caption}</caption>
		{@render children()}
	</table>
</div>

<style>
	.table-scroll {
		max-width: 100%;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		margin-bottom: 1rem;
	}

	.table-scroll:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
		line-height: 1.4;
	}

	caption {
		caption-side: top;
		text-align: left;
		padding-bottom: 0.5rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	table :global(th),
	table :global(td) {
		padding: 0.4rem 0.75rem 0.4rem 0;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: top;
	}

	table :global(thead th) {
		font-family: var(--mono);
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.03em;
		color: var(--fg-muted);
		border-bottom-color: var(--border-strong);
		vertical-align: bottom;
		min-width: 5.5rem;
	}

	table :global(tbody th) {
		font-weight: 500;
		color: var(--fg-strong);
		white-space: nowrap;
	}

	table :global(.num) {
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
		text-align: right;
		white-space: nowrap;
	}

	table :global(thead th.num) {
		text-align: right;
		white-space: normal;
	}

	table :global(.wide) {
		min-width: 16rem;
	}

	table :global(tfoot th),
	table :global(tfoot td) {
		border-bottom: 0;
		border-top: 1px solid var(--border-strong);
		color: var(--fg-strong);
	}
</style>
