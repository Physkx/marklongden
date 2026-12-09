<script lang="ts">
	import type { Snippet } from 'svelte';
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
		children?: Snippet;
	};

	let { id, copy, children }: Props = $props();
</script>

<section class="stage" {id} aria-labelledby="{id}-heading">
	<header class="stage-header">
		<h2 id="{id}-heading">{copy.heading}</h2>
	</header>
	<p class="stage-question">{copy.question}</p>
	{#if children}
		<div class="stage-data">
			{@render children()}
		</div>
	{/if}
	<div class="stage-findings">
		<h3>{labels.sectionParts.findings}</h3>
		<ul>
			{#each copy.findings as finding (finding)}
				<li>{finding}</li>
			{/each}
		</ul>
	</div>
	{#if copy.caveats.length}
		<div class="stage-caveats">
			<h3>{labels.sectionParts.caveats}</h3>
			<ul>
				{#each copy.caveats as caveat (caveat)}
					<li>{caveat}</li>
				{/each}
			</ul>
		</div>
	{/if}
</section>

<style>
	.stage {
		padding-top: 4.5rem;
		scroll-margin-top: 1rem;
	}

	.stage-header {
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

	.stage-question {
		margin-top: 1.1rem;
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
