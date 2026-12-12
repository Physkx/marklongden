<script module lang="ts">
	import { createContext } from 'svelte';

	const [getCoverage, setCoverage] = createContext<{ index: number }>();
	export { getCoverage };

	export function provideCoverage() {
		const selection = $state({ index: 0 });
		setCoverage(selection);
	}
</script>

<script lang="ts">
	import type { openingMatrix } from './opening-matrix.js';
	import { labels } from './labels.js';

	type Pairs = Extract<ReturnType<typeof openingMatrix>, { id: 'data' }>;
	let pair = $state<NonNullable<Pairs['browsers'][number]['scores'][number]>['detail']>();
	const h = labels.stage4.headers;

	let { figure }: { figure: ReturnType<typeof openingMatrix> } = $props();
	const uid = $props.id();
	const selection = getCoverage();
	let preview = $state<number>();
	const selected = $derived(preview ?? selection.index);
	let metricIndex = $state(0);

	function focusWhenScrollable(node: HTMLElement) {
		const observer = new ResizeObserver(() => {
			if (node.scrollWidth > node.clientWidth) node.tabIndex = 0;
			else node.removeAttribute('tabindex');
		});
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

{#if figure.id === 'scripting'}
	{@const total = figure.trials * figure.tasks.length}
	<div class="scroll">
		<table class="tasks" aria-label={figure.title} style:--tasks={figure.tasks.length} style:--browsers={figure.browsers.length}>
			<thead>
				<tr>
					<th scope="col">
						<a href="#chart-s1b-coverage">{figure.browsers[selection.index].name} results</a>
						Passes
						<span class="scale">
							{#each Array.from({ length: figure.trials + 1 }, (_, n) => n) as n (n)}
								<span data-score={n}>{n}</span>
							{/each}
						</span>
					</th>
					{#each figure.browsers as browser, i (browser.name)}
						<th scope="col" class="browser">
							<input
								type="radio"
								name={uid}
								value={i}
								bind:group={selection.index}
								aria-controls="chart-s1b-coverage"
								aria-label="{browser.name}, {browser.passed} of {total} passes"
								onpointerenter={(event) => { if (event.pointerType === 'mouse') preview = i; }}
								onpointerleave={() => preview = undefined}
								onfocus={() => preview = undefined}
							/>
							<span>{browser.name}</span>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each figure.tasks as task, t (task)}
					<tr>
						<th scope="row">{task}</th>
						{#each figure.browsers as browser, i (browser.name)}
							<td data-score={browser.scores[t]} class={{ active: selected === i }}>{browser.scores[t]}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">Total / {total}</th>
					{#each figure.browsers as browser, i (browser.name)}
						<td class={{ active: selected === i }}>{browser.passed}</td>
					{/each}
				</tr>
			</tfoot>
		</table>
	</div>
{:else}
	{@const metric = figure.metrics[metricIndex]}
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
						<th scope="col"><span>{driver}</span></th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each figure.browsers as browser (browser.name)}
					<tr>
						<th scope="row">{browser.name}</th>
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
			<strong>{pair.name}</strong>
			<dl>
				<div><dt>{h.medianTask}</dt><dd>{pair.median}</dd></div>
				<div><dt>{h.p90Task}</dt><dd>{pair.p90}</dd></div>
				<div><dt>{h.outputTokens}</dt><dd>{pair.output}</dd></div>
				<div><dt>{h.toolTokens}</dt><dd>{pair.tools}</dd></div>
			</dl>
		{/if}
	</div>
{/if}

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

	td, .scale, .metrics span, .missing {
		font: 0.75rem/1 var(--mono);
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	.tasks {
		--row: 1rem;
		min-width: calc(var(--pinned) + var(--browsers) * 1.3125rem);
	}

	.tasks thead th {
		vertical-align: bottom;
		padding-bottom: 0.4rem;
	}

	.tasks a {
		display: block;
		width: fit-content;
		padding-block: 0.25rem 0.5rem;
		color: var(--accent-strong);
		text-underline-offset: 0.15em;
	}

	.scale {
		display: flex;
		gap: 2px;
		margin-top: 0.3rem;
	}

	.scale span {
		width: 1.5rem;
		line-height: 1.25rem;
	}

	.browser {
		position: relative;
	}

	.browser span {
		pointer-events: none;
		display: inline-block;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		white-space: nowrap;
		vertical-align: bottom;
	}

	input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: calc(100% + (var(--tasks) + 1) * var(--row));
		opacity: 0;
		cursor: pointer;
	}

	input:focus-visible + span {
		outline: 2px solid var(--accent-strong);
		outline-offset: 1px;
	}

	input:checked + span, tfoot td.active {
		color: var(--accent-strong);
		font-weight: 600;
	}

	.tasks tbody th, .tasks tfoot th {
		height: var(--row);
		white-space: nowrap;
	}

	.tasks tfoot th, .tasks tfoot td {
		padding-top: 0.35rem;
	}

	[data-score] {
		background: var(--accent);
		color: var(--bg);
	}

	[data-score='0'] {
		background: var(--border);
		color: var(--fg-strong);
	}

	[data-score='1'] {
		background: var(--dither-1);
		color: var(--fg-strong);
	}

	[data-score='2'] {
		background: var(--accent-soft);
	}

	td[data-score] {
		border: 1px solid var(--bg);
		font-size: 0.6875rem;
	}

	td[data-score]:not(.active) {
		color: transparent;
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

	@media (pointer: coarse) {
		.tasks {
			min-width: calc(var(--pinned) + var(--browsers) * 1.625rem);
		}
	}
</style>
