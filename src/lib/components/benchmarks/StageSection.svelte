<script lang="ts">
	import type { Snippet } from 'svelte';
	import { labels } from './labels.js';

	type StageCopy = {
		readonly heading: string;
		readonly question: string;
		readonly takeaway?: string;
		readonly findings: readonly string[];
		readonly caveats: readonly string[];
	};

	type Props = {
		id: string;
		copy: StageCopy;
		showQuestion?: boolean;
		dataFirst?: boolean;
		children?: Snippet;
	};

	let { id, copy, showQuestion = false, dataFirst = false, children }: Props = $props();

	const takeaway = $derived(copy.takeaway ?? copy.findings[0]);
	const findings = $derived(copy.takeaway ? copy.findings : copy.findings.slice(1));
	const disclosureLabel = $derived(
		findings.length && copy.caveats.length
			? labels.sectionParts.findingsAndCaveats
			: findings.length
				? labels.sectionParts.findings
				: labels.sectionParts.caveats
	);
</script>

<section class="stage" {id} aria-labelledby="{id}-heading">
	<header class="stage-header">
		<h2 id="{id}-heading">{copy.heading}</h2>
	</header>
	{#if showQuestion}
		<p class="stage-question">{copy.question}</p>
	{/if}
	{#if takeaway && !dataFirst}
		<p class="stage-takeaway">{takeaway}</p>
	{/if}
	{#if children}
		<div class="stage-data">
			{@render children()}
		</div>
	{/if}
	{#if takeaway && dataFirst}
		<p class="stage-takeaway trailing">{takeaway}</p>
	{/if}
	{#if findings.length || copy.caveats.length}
		<details class="stage-notes">
			<summary>{disclosureLabel}</summary>
			{#if findings.length}
				<div class="stage-findings">
					{#if copy.caveats.length}<h3>{labels.sectionParts.findings}</h3>{/if}
					<ul>
						{#each findings as finding (finding)}
							<li>{finding}</li>
						{/each}
					</ul>
				</div>
			{/if}
			{#if copy.caveats.length}
				<div class="stage-caveats">
					{#if findings.length}<h3>{labels.sectionParts.caveats}</h3>{/if}
					<ul>
						{#each copy.caveats as caveat (caveat)}
							<li>{caveat}</li>
						{/each}
					</ul>
				</div>
			{/if}
		</details>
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
		letter-spacing: calc(0.18em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.stage-takeaway {
		margin-top: 1.1rem;
		max-width: 70ch;
		font-size: 1.1rem;
		line-height: 1.55;
		color: var(--fg);
		text-wrap: pretty;
	}

	.stage-takeaway.trailing {
		margin-top: 2rem;
	}

	.stage-notes {
		margin-top: 2rem;
		border-top: 1px solid var(--border);
		padding-top: 0.75rem;
	}

	.stage-notes summary {
		cursor: pointer;
		width: fit-content;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--fg-muted);
	}

	.stage-notes summary:hover,
	.stage-notes summary:focus-visible {
		color: var(--accent-strong);
	}

	.stage-findings,
	.stage-caveats {
		margin-top: 1.25rem;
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
