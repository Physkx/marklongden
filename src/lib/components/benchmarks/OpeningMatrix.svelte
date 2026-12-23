<script lang="ts">
	import type { openingMatrix } from './opening-matrix.js';
	import { labels } from './labels.js';

	type Pairs = ReturnType<typeof openingMatrix>;
	let pair = $state<NonNullable<Pairs['browsers'][number]['scores'][number]>['detail']>();
	const h = labels.stage4.headers;

	let { figure }: { figure: Pairs } = $props();
	let metricIndex = $state(0);
	const metric = $derived(figure.metrics[metricIndex]);

	function focusWhenScrollable(node: HTMLElement) {
		const observer = new ResizeObserver(() => {
			if (node.scrollWidth > node.clientWidth) node.tabIndex = 0;
			else node.removeAttribute('tabindex');
		});
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

<div class="metrics">
	{#each figure.metrics as option, i (option.key)}
		<button type="button" aria-pressed={metricIndex === i} onclick={() => metricIndex = i}>{option.name}</button>
	{/each}
	<span aria-live="polite">Passes / {metric.total}</span>
</div>
<div class="scroll" role="region" aria-label={figure.title} {@attach focusWhenScrollable}>
	<table class="pairs" aria-label="{metric.name} passes out of {metric.total}">
		<thead>
			<tr>
				<th scope="col"><span class="missing">- Unscored</span></th>
				{#each figure.drivers as driver (driver)}
					<th scope="col"><span translate="no">{driver}</span></th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each figure.browsers as browser (browser.name)}
				<tr>
					<th scope="row" translate="no">{browser.name}</th>
					{#each figure.drivers as driver, i (driver)}
						{@const result = browser.scores[i]}
						<td aria-label={!result ? 'Unscored' : undefined}>
							{#if result}
								{@const score = result[metric.key]}
								{@const selectedPair = pair?.name === result.detail.name}
								<button
									type="button"
									class="score"
									aria-label="{result.detail.name}, {score} of {metric.total} {metric.name} passes"
									aria-expanded={selectedPair}
									aria-controls="pair-details"
									onclick={() => pair = selectedPair ? undefined : result.detail}
								>
									<span class="track"><span style:width={score / metric.total * 100 + '%'}></span></span>
									{score}
								</button>
							{:else}
								<span class="missing">-</span>
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
<div id="pair-details" aria-live="polite">
	{#if pair}
		<strong translate="no">{pair.name}</strong>
		<dl>
			<div><dt>{h.medianTask}</dt><dd translate="no">{pair.median}</dd></div>
			<div><dt>{h.p90Task}</dt><dd translate="no">{pair.p90}</dd></div>
			<div><dt>{h.outputTokens}</dt><dd translate="no">{pair.output}</dd></div>
			<div><dt>{h.toolTokens}</dt><dd translate="no">{pair.tools}</dd></div>
		</dl>
	{/if}
</div>

<style>
	.scroll {
		--pinned: 8.75rem;
		overflow-x: auto;
		scroll-padding-inline-start: var(--pinned);
		scrollbar-color: var(--accent-soft) var(--bg);
		scrollbar-width: thin;
	}

	table {
		table-layout: fixed;
		border-spacing: 0;
		width: 100%;
		color: var(--fg-strong);
		font: 1rem/1 var(--serif);
	}

	th {
		font-weight: 400;
	}

	th:first-child {
		position: sticky;
		left: 0;
		z-index: 1;
		width: var(--pinned);
		text-align: left;
		background: var(--bg);
	}

	td, .metrics span, .missing {
		font: 0.75rem/1 var(--mono);
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	.metrics {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		column-gap: 0.85rem;
		border-bottom: 1px solid var(--border);
	}

	.metrics button {
		background: none;
		border: 0;
		border-bottom: 2px solid transparent;
		padding: 0.25rem 0 0.4rem;
		color: var(--fg);
		font: 1.125rem/1.1 var(--serif);
		cursor: pointer;
	}

	.metrics button[aria-pressed='true'], .metrics button:hover {
		color: var(--accent-strong);
		border-color: var(--accent);
	}

	.metrics span {
		margin-left: auto;
		padding-block: 0.3rem;
	}

	.pairs {
		min-width: 29rem;
	}

	.pairs thead th {
		padding-block: 0.6rem;
		text-wrap: balance;
		vertical-align: bottom;
	}

	.pairs tbody :is(th, td) {
		height: 1.5rem;
		border-top: 1px solid var(--border);
	}

	.pairs tbody tr:hover :is(th, td) {
		background: var(--surface);
	}

	.missing {
		color: var(--fg-muted);
	}

	.score {
		width: 100%;
		min-height: 2rem;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
		display: flex;
		gap: 0.4rem;
		align-items: center;
		padding-inline: 0.5rem;
	}

	.score:hover, .score[aria-expanded='true'] {
		background: var(--surface-2);
		color: var(--accent-strong);
	}

	#pair-details strong {
		display: block;
		padding-block: 0.85rem 0.4rem;
		color: var(--accent-strong);
	}

	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 0.6rem;
		font: 0.75rem/1.5 var(--mono);
	}

	dt { color: var(--fg-muted); }

	.track {
		flex: 1;
		background: var(--border);
	}

	.track span {
		display: block;
		height: 0.375rem;
		background: var(--accent);
	}

	@media (max-width: 580px) {
		.pairs { min-width: 0; }
		.pairs th:first-child { width: 36%; }
		.pairs thead th:not(:first-child) span {
			display: inline-block;
			writing-mode: vertical-rl;
			transform: rotate(180deg);
			white-space: nowrap;
		}
		.score {
			flex-direction: column-reverse;
			justify-content: center;
			padding-inline: 0.25rem;
			min-height: 2.5rem;
		}
		.track { width: 100%; flex: none; }
		.track span { height: 0.2rem; }
	}
</style>
