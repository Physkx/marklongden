<script lang="ts">
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import TierLists from './TierLists.svelte';
</script>

<div class="summary">
	<TierLists ids={['overall-browser']} />

	<section class="recommendations" id="summary-recommendations" aria-labelledby="summary-recommendations-heading">
		<h2 id="summary-recommendations-heading">{agentBrowsersCopy.summary.recommendationsHeading}</h2>
		<ul class="use-case-grid">
			{#each agentBrowsersCopy.summary.recommendations as pick (pick.useCase)}
				<li class="use-case">
					{#if 'detail' in pick}
						<details>
							<summary class="face">
								{@render face(pick.card, pick.pick)}
								{@render plus()}
							</summary>
							<p class="use-case-detail">{pick.detail}</p>
						</details>
					{:else}
						<div class="face">
							{@render face(pick.card, pick.pick)}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</section>

	<details class="disclosure notable-mentions">
		<summary>
			<span>{agentBrowsersCopy.summary.notableMentionsHeading}</span>
			{@render plus()}
		</summary>
		<div class="disclosure-body">
			{#each agentBrowsersCopy.summary.notableMentions as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
		</div>
	</details>

	<section class="faq" id="faq" aria-labelledby="faq-heading">
		<h2 id="faq-heading">{agentBrowsersCopy.summary.faqHeading}</h2>
		<div class="faq-list">
			{#each agentBrowsersCopy.summary.faqs as item (item.id)}
				<details class="disclosure faq-item" id={item.id}>
					<summary>
						<h3>{item.question}</h3>
						{@render plus()}
					</summary>
					<p class="disclosure-body">{item.answer}</p>
				</details>
			{/each}
		</div>
	</section>
</div>

{#snippet face(card: { label: string; logos: readonly string[]; title?: string; highlight?: string }, pick: string)}
	<span class="marks" aria-hidden="true">
		{#each card.logos as logo (logo)}
			<img src="/logos/{logo}.webp" alt="" width="36" height="36" loading="lazy" />
		{/each}
	</span>
	<span class="workload">{card.label}</span>
	<span class="use-case-pick" translate="no">{card.title ?? pick}</span>
	{#if card.highlight}
		<span class="highlight">{card.highlight}</span>
	{/if}
{/snippet}

{#snippet plus()}
	<svg class="plus" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.5">
		<path d="M3 10h14" />
		<path class="vertical" d="M10 3v14" />
	</svg>
{/snippet}

<style>
	.summary {
		display: grid;
		gap: 2.5rem;
	}

	.workload {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.recommendations,
	.faq {
		display: grid;
		gap: 1.25rem;
		scroll-margin-top: 4rem;
	}

	.recommendations h2,
	.faq h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.use-case-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: 0.75rem;
		align-items: start;
		list-style: none;
	}

	.use-case {
		--inset: clamp(1rem, 1.6vw, 1.25rem);
		container-type: inline-size;
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		transition: border-color 180ms ease, transform 180ms var(--ease-out);
	}

	summary:focus-visible {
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

	summary {
		position: relative;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.face {
		position: relative;
		display: grid;
		align-content: start;
		gap: 0.3rem;
		min-height: 10rem;
		padding: var(--inset);
		border-radius: inherit;
	}

	.marks {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.marks img {
		display: block;
		border-radius: 8px;
		object-fit: contain;
	}

	.plus {
		position: absolute;
		top: var(--inset, 0);
		right: var(--inset, 0);
		color: var(--accent);
	}

	.vertical {
		transform-origin: center;
		transition: transform 200ms var(--ease-out);
	}

	details[open] > summary .vertical {
		transform: rotate(90deg);
	}

	.use-case-pick {
		font-family: var(--display);
		font-size: clamp(1.2rem, 6.5cqi, 1.45rem);
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.1;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.highlight {
		font-size: 0.95rem;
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
		.face {
			min-height: 0;
		}
	}

	.disclosure {
		border-bottom: 1px solid var(--border);
		scroll-margin-top: 4.5rem;
	}

	.disclosure summary {
		display: flex;
		align-items: center;
		padding: 0.9rem 2.25rem 0.9rem 0;
	}

	.disclosure .plus {
		top: 50%;
		translate: 0 -50%;
	}

	.notable-mentions {
		border-top: 1px solid var(--border);
	}

	.notable-mentions summary span {
		font-family: var(--mono);
		font-size: 0.78rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.disclosure summary:hover span,
	.disclosure summary:hover h3 {
		color: var(--accent-strong);
	}

	.disclosure-body {
		display: grid;
		gap: 1rem;
		max-width: 48rem;
		padding-bottom: 1.25rem;
		line-height: 1.65;
		text-wrap: pretty;
	}

	.faq-list {
		display: grid;
		border-top: 1px solid var(--border);
	}

	.faq-item h3 {
		font-family: var(--display);
		font-size: 1.2rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--fg-strong);
		text-wrap: balance;
	}
</style>
