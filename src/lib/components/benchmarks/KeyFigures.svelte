<script lang="ts">
	type Figure = {
		readonly value: string;
		readonly label: string;
	};

	let { figures }: { figures: readonly Figure[] } = $props();
</script>

<dl class="key-figures">
	{#each figures as figure (figure.label)}
		<div>
			<dt>{figure.label}</dt>
			<dd>{figure.value}</dd>
		</div>
	{/each}
</dl>

<style>
	.key-figures {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		gap: 0.75rem;
	}

	.key-figures div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		gap: 0.3rem;
		padding: 0.85rem 1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	dd {
		font-family: var(--display);
		font-size: 2rem;
		font-weight: 500;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--fg-strong);
	}

	dt {
		font-family: var(--mono);
		font-size: 0.75rem;
		line-height: 1.4;
		letter-spacing: 0.02em;
		color: var(--fg-muted);
	}
</style>
