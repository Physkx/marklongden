<script lang="ts">
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import TierLists from './TierLists.svelte';
</script>

<div class="summary">
	<TierLists ids={['overall-browser']} />

	<aside class="recommendations" id="summary-recommendations" aria-labelledby="summary-recommendations-heading">
		<h2 id="summary-recommendations-heading">{agentBrowsersCopy.summary.recommendationsHeading}</h2>
		<p class="recommendations-body">
			{#each agentBrowsersCopy.summary.recommendations as segment, index (index)}
				{#if segment.emphasis === 'pick'}
					<strong class="pick">{segment.text}</strong>
				{:else if segment.emphasis === 'metric'}
					<span class="metric">{segment.text}</span>
				{:else}
					{segment.text}
				{/if}
			{/each}
		</p>
	</aside>

	<section class="use-cases" id="use-case-picks" aria-label={agentBrowsersCopy.summary.useCasePicksHeading}>
		<ul class="use-case-grid">
			{#each agentBrowsersCopy.summary.useCasePicks as pick (pick.useCase)}
				<li class="use-case">
					<details>
						<summary>
							<span class="marks" aria-hidden="true">
								{#each pick.card.logos as logo (logo)}
									<img src="/logos/{logo}.webp" alt="" width="44" height="44" loading="lazy" />
								{/each}
							</span>
							<span class="workload">{pick.card.label}</span>
							<span class="use-case-pick">{'title' in pick.card ? pick.card.title : pick.pick}</span>
							{#if 'highlight' in pick.card}
								<span class="highlight">{pick.card.highlight}</span>
							{/if}
							<svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.5">
								<path d="M3 10h14" />
								<path class="vertical" d="M10 3v14" />
							</svg>
						</summary>
						<p class="use-case-detail">{pick.detail}</p>
					</details>
				</li>
			{/each}
		</ul>
	</section>

	<div class="notable-mentions">
		{#each agentBrowsersCopy.summary.notableMentions as paragraph (paragraph)}
			<p>{paragraph}</p>
		{/each}
	</div>

	<section class="faq" id="faq" aria-labelledby="faq-heading">
		<h2 id="faq-heading">{agentBrowsersCopy.summary.faqHeading}</h2>
		<div class="faq-list">
			{#each agentBrowsersCopy.summary.faqs as item (item.id)}
				<div class="faq-item">
					<h3 id={item.id}>{item.question}</h3>
					<p>{item.answer}</p>
				</div>
			{/each}
		</div>
	</section>
</div>

<style>
	.summary {
		display: grid;
		gap: 2.5rem;
	}

	.notable-mentions {
		display: grid;
		gap: 1rem;
		text-wrap: pretty;
	}

	.recommendations {
		display: grid;
		gap: 1.35rem;
		padding: clamp(1.75rem, 4vw, 3rem) clamp(1.5rem, 4.5vw, 3.25rem);
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		color: var(--fg);
	}

	:global(:root:not([data-theme='light'])) .recommendations {
		--fg: #fff;
		--fg-strong: #fff;

		& :is(h2, .metric) {
			color: var(--fg-strong);
		}
	}

	:global(:root[data-theme='light']) .recommendations {
		background: var(--surface-2);
	}

	.recommendations ::selection {
		background: color-mix(in srgb, var(--accent) 28%, transparent);
		color: var(--fg-strong);
	}

	div.summary aside.recommendations h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--accent-soft);
		font-family: var(--display);
		font-size: 2.05rem;
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.02em;
		color: var(--accent);
		text-wrap: balance;
	}

	.recommendations-body {
		font-family: var(--display);
		font-size: clamp(1.16rem, 2.1vw, 1.5rem);
		font-weight: 400;
		line-height: 1.58;
		color: var(--fg);
		text-wrap: pretty;
	}

	.pick {
		font-weight: 600;
		color: var(--fg-strong);
	}

	.metric {
		font-family: var(--mono);
		font-size: 0.78em;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		color: var(--accent-strong);
	}

	.use-cases,
	.faq {
		display: grid;
		gap: 1.5rem;
		scroll-margin-top: 4rem;
	}

	.faq h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.use-case-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: 1rem;
		align-items: start;
		list-style: none;
	}

	.use-case {
		--inset: clamp(1.15rem, 2vw, 1.6rem);
		container-type: inline-size;
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		transition: border-color 180ms ease, transform 180ms var(--ease-out);
	}

	.use-case summary:focus-visible {
		outline: 2px solid var(--accent-strong);
		outline-offset: 3px;
	}

	.use-case:focus-within,
	.use-case:has(details[open]) {
		border-color: var(--accent-soft);
	}

	@media (hover: hover) {
		.use-case:has(summary:hover) {
			border-color: var(--accent-soft);
			transform: translateY(-2px);
		}
	}

	.use-case summary {
		display: grid;
		position: relative;
		align-content: start;
		gap: 0.35rem;
		min-height: 12.6rem;
		padding: var(--inset);
		border-radius: inherit;
		list-style: none;
		cursor: pointer;
	}

	.use-case summary::-webkit-details-marker {
		display: none;
	}

	.marks {
		display: flex;
		gap: 0.65rem;
		align-items: center;
		margin-bottom: 0.85rem;
	}

	.marks img {
		display: block;
		border-radius: 10px;
		object-fit: contain;
	}

	.use-case svg {
		position: absolute;
		top: var(--inset);
		right: var(--inset);
		color: var(--accent);
	}

	.vertical {
		transform-origin: center;
		transition: transform 200ms var(--ease-out);
	}

	details[open] .vertical {
		transform: rotate(90deg);
	}

	.workload {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.use-case-pick {
		font-family: var(--display);
		font-size: clamp(1.25rem, 6.8cqi, 1.55rem);
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.1;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.highlight {
		font-size: 1rem;
		line-height: 1.4;
		color: var(--fg);
	}

	.use-case-detail {
		margin: 0 var(--inset) var(--inset);
		padding-top: 1rem;
		border-top: 1px solid var(--border);
		font-size: 1.05rem;
		line-height: 1.5;
		text-wrap: pretty;
	}

	@media (max-width: 42rem) {
		.use-case summary {
			min-height: 0;
		}
	}

	.faq-list {
		display: grid;
		gap: 1.75rem;
	}

	.faq-item {
		display: grid;
		gap: 0.6rem;
	}

	.faq-item h3 {
		font-family: var(--display);
		font-size: 1.3rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--fg-strong);
		text-wrap: balance;
		scroll-margin-top: 4.5rem;
	}

	.faq-item p {
		max-width: 48rem;
		line-height: 1.65;
		text-wrap: pretty;
	}
</style>
