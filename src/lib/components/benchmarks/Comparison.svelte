<script lang="ts" generics="T extends string">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';

	let { label, choices, active = $bindable(), children }: {
		label: string;
		choices: readonly { id: T; label: string; anchor?: string; hashes?: readonly string[] }[];
		active: T;
		children: Snippet;
	} = $props();

	function selectHash() {
		const hash = decodeURIComponent(location.hash.slice(1));
		const choice = hash && choices.find((option) => option.anchor === hash || option.hashes?.includes(hash));
		if (choice) active = choice.id;
	}

	afterNavigate(selectHash);
</script>

<svelte:window onhashchange={selectHash} />

<div class="comparison">
	<div class="choices" role="group" aria-label={label}>
		{#each choices as choice (choice.id)}
			<button type="button" id={choice.anchor} aria-pressed={active === choice.id} onclick={() => active = choice.id}>
				{choice.label}
			</button>
		{/each}
	</div>
	{@render children()}
</div>

<style>
	.comparison {
		container-type: inline-size;
		font: 0.84rem/1.5 var(--mono);
		font-variant-numeric: tabular-nums;
		color: var(--fg-strong);
	}

	.choices {
		display: flex;
		flex-wrap: wrap;
		border-bottom: 1px solid var(--border);
	}

	.choices + :global(ol) {
		margin-top: 1rem;
	}

	button {
		min-height: 44px;
		padding: 0.45rem 1rem;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--fg-muted);
		font: inherit;
		cursor: pointer;
		scroll-margin-top: 5rem;
	}

	button:hover, button:focus-visible, button[aria-pressed='true'] {
		color: var(--accent-strong);
	}

	button[aria-pressed='true'] {
		border-color: var(--accent);
	}

	.comparison :global(table) {
		width: 100%;
		table-layout: fixed;
		border-collapse: collapse;
		text-align: right;
	}

	.comparison :global(th), .comparison :global(td) {
		padding: 0.8rem 0.5rem;
		font-weight: 500;
	}

	.comparison :global(th:first-child) {
		text-align: left;
	}

	.comparison :global(thead th) {
		color: var(--fg-muted);
		font-size: 0.72rem;
	}

	.comparison :global(tbody tr) {
		border-top: 1px solid var(--border);
	}

	.comparison :global(.name) {
		display: flex;
		gap: 0.65rem;
		align-items: center;
		overflow-wrap: anywhere;
	}

	.comparison :global(.meter) {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.comparison :global(.meter .track) {
		flex: 1;
		height: 5px;
		background: var(--border);
	}

	.comparison :global(.meter .track span) {
		display: block;
		height: 100%;
		background: var(--accent);
	}

	@container (max-width: 540px) {
		.choices {
			display: grid;
			grid-template-columns: repeat(3, 1fr);
		}

		.choices:has(button:nth-child(4)) {
			grid-template-columns: 1fr 1fr;
		}

		button {
			padding-inline: 0.1rem;
			font-size: 0.76rem;
			white-space: nowrap;
		}

		.comparison :global(table) {
			font-size: 0.75rem;
		}

		.comparison :global(th), .comparison :global(td) {
			padding: 0.7rem 0.1rem;
		}

		.comparison :global(.name) {
			gap: 0.4rem;
		}

		.comparison :global(.meter) {
			flex-direction: column-reverse;
			gap: 0.35rem;
			align-items: end;
		}

		.comparison :global(.meter .track) {
			width: 85%;
			flex: none;
		}
	}
</style>
