<script lang="ts">
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import TierLists from './TierLists.svelte';
</script>

<div class="summary">
	<TierLists ids={['overall-browser']} />

	<aside class="recommendations" aria-labelledby="summary-recommendations-heading">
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

	<div class="notable-mentions">
		{#each agentBrowsersCopy.summary.notableMentions as paragraph (paragraph)}
			<p>{paragraph}</p>
		{/each}
	</div>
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

</style>
