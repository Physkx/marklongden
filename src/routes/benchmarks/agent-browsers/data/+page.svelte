<script lang="ts">
	import Features from '#lib/components/benchmarks/Features.svelte';
	import Stage4 from '#lib/components/benchmarks/Stage4.svelte';
	import { labels } from '#lib/components/benchmarks/labels.js';
</script>

<ul class="machines" aria-label={labels.machines.label}>
	<li class="machine current">{labels.machines.macos}</li>
	{#each labels.machines.comingSoon as name (name)}
		<li class="machine">{name}<span class="machine-status">{labels.machines.comingSoonStatus}</span></li>
	{/each}
</ul>
<Stage4 />
<span id="panel-features" class="panel-anchor"></span>
<Features />

<style>
	.machines {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		list-style: none;
	}

	.machine {
		display: grid;
		gap: 0.2rem;
		padding: 0.7rem 1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		font-family: var(--mono);
		font-size: 0.78rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.machine.current {
		align-content: center;
		border-color: var(--accent);
		color: var(--accent);
	}

	.machine-status {
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		text-transform: none;
		color: var(--fg-muted);
	}
</style>
