<script lang="ts">
	import type { Snippet } from 'svelte';

	let { heading, result, children }: { heading: string; result: string; children: Snippet } = $props();
</script>

<details class="lane">
	<summary>
		<span class="heading">{heading}</span>
		<span class="result">{result}</span>
		<svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.5">
			<path d="M3 10h14" />
			<path class="vertical" d="M10 3v14" />
		</svg>
	</summary>
	{@render children()}
</details>

<style>
	.lane {
		margin-top: 3rem;
		border-block: 1px solid var(--border);
	}

	.lane + :global(.lane) {
		margin-top: 0;
		border-top: 0;
	}

	summary {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 1rem;
		position: relative;
		padding: 1rem 2.5rem 1rem 0;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:focus-visible {
		outline: 2px solid var(--accent-strong);
		outline-offset: 3px;
	}

	.heading {
		font-family: var(--display);
		font-size: 1.35rem;
		font-weight: 500;
		line-height: 1.2;
		color: var(--fg-strong);
	}

	.result {
		font-family: var(--mono);
		font-size: 0.8rem;
		font-variant-numeric: tabular-nums;
		color: var(--accent-strong);
	}

	summary:hover .heading {
		color: var(--accent-strong);
	}

	svg {
		position: absolute;
		top: 50%;
		right: 0;
		translate: 0 -50%;
		color: var(--accent);
	}

	.vertical {
		transform-origin: center;
		transition: transform 200ms var(--ease-out);
	}

	.lane[open] .vertical {
		transform: rotate(90deg);
	}

	.lane :global(.stage) {
		padding: 0 0 1.5rem;
	}

	.lane :global(.stage-header) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.lane :global(.stage-question) {
		margin-top: 0;
	}
</style>
