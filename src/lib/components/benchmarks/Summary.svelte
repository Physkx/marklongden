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

	<section class="use-cases" id="use-case-picks" aria-labelledby="use-case-picks-heading">
		<h2 id="use-case-picks-heading">{agentBrowsersCopy.summary.useCasePicksHeading}</h2>
		<ul class="use-case-grid">
			{#each agentBrowsersCopy.summary.useCasePicks as pick (pick.useCase)}
				<li class="use-case">
					<h3>{pick.useCase}</h3>
					<p class="use-case-pick">{pick.pick}</p>
					<p class="use-case-detail">{pick.detail}</p>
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

	.use-cases h2,
	.faq h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.use-case-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 1rem;
		list-style: none;
	}

	.use-case {
		display: grid;
		align-content: start;
		gap: 0.6rem;
		padding: 1.5rem 1.6rem;
		border: 1px solid var(--border);
		border-top: 2px solid var(--accent);
		border-radius: 6px;
		background: var(--surface);
	}

	.use-case h3 {
		font-family: var(--mono);
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.14em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.use-case-pick {
		font-family: var(--display);
		font-size: 1.35rem;
		font-weight: 600;
		line-height: 1.25;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.use-case-detail {
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--fg);
		text-wrap: pretty;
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
