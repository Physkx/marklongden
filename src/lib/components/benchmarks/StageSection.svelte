<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { StageStatus } from '#lib/content/benchmarks/agent-browsers.js';
	import { labels } from './labels.js';

	type StageCopy = {
		readonly heading: string;
		readonly question: string;
		readonly findings: readonly string[];
		readonly caveats: readonly string[];
	};

	type Props = {
		id: string;
		copy: StageCopy;
		status: StageStatus;
		children?: Snippet;
	};

	let { id, copy, status, children }: Props = $props();
</script>

<section class="stage" {id} aria-labelledby="{id}-heading">
	<header class="stage-header">
		<h2 id="{id}-heading">{copy.heading}</h2>
		<span class={['stage-status', `is-${status}`]}>{labels.status[status]}</span>
	</header>
	<p class="stage-question">{copy.question}</p>
	<div class="stage-findings">
		<h3>{labels.sectionParts.findings}</h3>
		<ul>
			{#each copy.findings as finding (finding)}
				<li>{finding}</li>
			{/each}
		</ul>
	</div>
	{#if children}
		<div class="stage-data">
			{@render children()}
		</div>
	{/if}
	<div class="stage-caveats">
		<h3>{labels.sectionParts.caveats}</h3>
		<ul>
			{#each copy.caveats as caveat (caveat)}
				<li>{caveat}</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.stage {
		padding-top: 4.5rem;
		scroll-margin-top: 1rem;
	}

	.stage-header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 1rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	h2 {
		font-family: var(--display);
		font-weight: 500;
		font-size: clamp(1.7rem, 4vw, 2.35rem);
		line-height: 1.12;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.stage-status {
		padding: 0.1rem 0.55rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		font-family: var(--mono);
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.stage-status.is-complete {
		color: var(--accent-strong);
		border-color: var(--accent-soft);
	}

	.stage-question {
		margin-top: 1.1rem;
		max-width: 46rem;
		font-family: var(--display);
		font-style: italic;
		font-size: 1.35rem;
		line-height: 1.45;
		color: var(--fg);
	}

	h3 {
		margin-bottom: 0.5rem;
		font-family: var(--mono);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.stage-findings,
	.stage-caveats {
		max-width: 46rem;
		margin-top: 1.75rem;
	}

	ul {
		display: grid;
		gap: 0.65rem;
		padding-left: 1.1rem;
	}

	li::marker {
		color: var(--accent-soft);
	}

	.stage-caveats li {
		font-size: 1.02rem;
		color: var(--fg-muted);
	}

	.stage-data {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		margin-top: 2rem;
	}
</style>
