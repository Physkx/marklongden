<script lang="ts">
	import { tick } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { tierLists, type TierItem, type TierListId } from '#lib/content/benchmarks/agent-browsers-tiers.js';
	import DataTable from './DataTable.svelte';
	import { taskText } from './format.js';
	import { labels } from './labels.js';

	let { ids, switcher }: { ids: readonly TierListId[]; switcher?: string } = $props();

	const l = labels.tiers;
	const h = l.headers;
	const anchorPrefix = 'tier-';

	const lists = $derived(tierLists.filter((list) => ids.includes(list.id)));
	let active = $state<TierListId>();
	const shown = $derived(active ?? lists[0]?.id);
	let root = $state<HTMLElement>();

	async function selectHash() {
		if (!switcher) return;
		const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
		const board = target?.closest('.board');
		const list = lists.find((entry) => board?.id === `${anchorPrefix}${entry.id}`);
		if (!list || !target) return;
		active = list.id;
		await tick();
		(target === board ? root : target)?.scrollIntoView();
	}

	afterNavigate(selectHash);
</script>

<svelte:window onhashchange={selectHash} />

{#snippet card(entry: TierItem)}
	{#if entry.logos.length}
		<span class={['logos', entry.logos.length > 1 && 'stacked']} aria-hidden="true">
			{#each entry.logos as logo (logo)}
				<img src="/logos/{logo}.webp" alt="" width="128" height="128" loading="lazy" decoding="async" />
			{/each}
		</span>
	{:else}
		<span class="logos monogram" aria-hidden="true">{entry.name.charAt(0)}</span>
	{/if}
	<span class="text">
		<span class="item-name">
			{#if entry.href}
				{entry.name}
			{:else}
				{#each entry.parts as part, index (index)}
					{#if part.href}<a class="part" href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a
						>{:else}{part.text}{/if}
				{/each}
			{/if}
		</span>
		{#if entry.rates}
			<span class="metric">{entry.metric}</span>
			<span class="rates">{entry.rates}</span>
		{/if}
		<span class="note">{taskText(entry.note)}</span>
	</span>
{/snippet}

<div class="tier-lists" bind:this={root}>
	{#if switcher}
		<div class="switcher" role="group" aria-label={switcher}>
			{#each lists as list (list.id)}
				<button type="button" aria-pressed={shown === list.id} onclick={() => (active = list.id)}>{list.name}</button>
			{/each}
		</div>
	{/if}
	{#each lists as list (list.id)}
		<section
			class="board"
			id="{anchorPrefix}{list.id}"
			aria-labelledby="{anchorPrefix}{list.id}-heading"
			hidden={switcher ? shown !== list.id : undefined}
		>
			<header class="board-header">
				<h2 id="{anchorPrefix}{list.id}-heading">{list.heading ?? list.name}</h2>
				{#if list.ratesLabel}<span class="board-footnote">{list.ratesLabel}</span>{/if}
			</header>

			<ol class="tiers">
				{#each list.tiers as tier (tier.rank)}
					<li class={['tier', `tier-${tier.rank.toLowerCase()}`]}>
						<span class="rank">{tier.rank}</span>
						<ul class="items">
							{#each tier.items as entry (entry.name)}
								<li class="item" style:--row={entry.color}>
									{#if entry.href}
										<a class="card linked" href={entry.href} target="_blank" rel="noopener noreferrer">
											{@render card(entry)}
										</a>
									{:else}
										<div class="card">{@render card(entry)}</div>
									{/if}
								</li>
							{/each}
						</ul>
					</li>
				{/each}
			</ol>

			{#if list.leadingFootnotes?.length || list.footnotes?.length}
				<div class="board-footnotes">
					{#each [...(list.leadingFootnotes ?? []), ...(list.footnotes ?? [])] as footnote (footnote)}
						<p class="board-footnote">{footnote}</p>
					{/each}
				</div>
			{/if}

			<details class="tier-table">
				<summary>{l.tableToggle}</summary>
				<DataTable caption={list.heading ?? list.name}>
					<thead>
						<tr>
							<th scope="col">{h.tier}</th>
							<th scope="col">{h.name}</th>
							<th scope="col">{h.metric}</th>
							<th scope="col" class="wide">{h.rationale}</th>
						</tr>
					</thead>
					<tbody>
						{#each list.tiers as tier (tier.rank)}
							{#each tier.items as entry (entry.name)}
								<tr>
									<th scope="row" class="tier-cell">{tier.rank}</th>
									<td class="name-cell" style:--row={entry.color}>
										{#if entry.color}<span class="swatch" aria-hidden="true"></span>{/if}{entry.name}
									</td>
									<td class="metric-cell">
										{taskText(entry.metric)}
										{#if entry.rates}<span class="rates">{entry.rates}</span>{/if}
									</td>
									<td>{taskText(entry.rationale)}</td>
								</tr>
							{/each}
						{/each}
					</tbody>
				</DataTable>
			</details>
		</section>
	{/each}
</div>

<style>
	.tier-lists {
		display: grid;
		gap: 1.5rem;
		scroll-margin-top: 4rem;
	}

	.switcher {
		display: flex;
		flex-wrap: wrap;
		margin-bottom: -0.75rem;
		border-bottom: 1px solid var(--border);
	}

	.switcher button {
		min-height: 44px;
		padding: 0.45rem 1rem;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--fg-muted);
		font: 0.84rem/1.5 var(--mono);
		cursor: pointer;
	}

	.switcher button:hover,
	.switcher button:focus-visible,
	.switcher button[aria-pressed='true'] {
		color: var(--accent-strong);
	}

	.switcher button[aria-pressed='true'] {
		border-color: var(--accent);
	}

	.board {
		display: grid;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		overflow: hidden;
		scroll-margin-top: 4rem;
		--table-bg: var(--surface);
	}

	.board[hidden] {
		display: none;
	}

	.board-header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 1rem;
		padding: 0.85rem 1.1rem;
	}

	.tier-lists .board-header h2 {
		font-family: var(--display);
		font-size: 1.4rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: normal;
		color: var(--fg-strong);
	}

	.tiers {
		display: grid;
		list-style: none;
		border-top: 1px solid var(--border);
	}

	.tier {
		display: grid;
		grid-template-columns: 5rem minmax(0, 1fr);
		border-bottom: 1px solid var(--border);
		--rank-bg: var(--border-strong);
		--rank-ink: var(--fg-strong);
	}

	.tier-s {
		--rank-bg: var(--dither-4);
		--rank-ink: var(--bg);
	}

	.tier-a {
		--rank-bg: var(--dither-3);
		--rank-ink: var(--bg);
	}

	.tier-b {
		--rank-bg: var(--dither-2);
		--rank-ink: var(--bg);
	}

	.tier-c {
		--rank-bg: var(--dither-1);
		--rank-ink: var(--fg-strong);
	}

	:global([data-theme='light']) .tier-b {
		--rank-ink: var(--fg-strong);
	}

	.rank {
		display: grid;
		place-items: center;
		background: var(--rank-bg);
		font-family: var(--display);
		font-size: 2.7rem;
		font-weight: 700;
		line-height: 1;
		color: var(--rank-ink);
	}

	.items {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14.5rem, 1fr));
		gap: 0.6rem;
		padding: 0.7rem;
		list-style: none;
	}

	.item {
		display: grid;
	}

	.card {
		display: grid;
		grid-template-columns: minmax(3.1rem, auto) minmax(0, 1fr);
		align-items: center;
		gap: 0.85rem;
		padding: 0.75rem 0.85rem;
		border: 1px solid transparent;
		border-radius: 6px;
		background: var(--surface-2);
	}

	.linked {
		color: inherit;
		text-decoration: none;
		transition: border-color 220ms ease;
	}

	.linked:hover,
	.linked:focus-visible {
		border-color: var(--accent-soft);
	}

	.linked:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	.logos {
		display: flex;
		justify-content: center;
		height: 3.1rem;
	}

	.logos img {
		width: 3.1rem;
		height: 3.1rem;
		border-radius: 11px;
		object-fit: contain;
	}

	.stacked {
		justify-content: start;
	}

	.stacked img {
		width: 2.1rem;
		height: 2.1rem;
		align-self: center;
		margin-left: -1.1rem;
		border-radius: 8px;
		box-shadow: 0 0 0 2.5px var(--surface-2);
		background: var(--surface-2);
	}

	.stacked img:first-child {
		margin-left: 0;
	}

	.monogram {
		display: grid;
		place-items: center;
		width: 3.1rem;
		border: 1px solid color-mix(in srgb, var(--row, var(--accent)) 55%, transparent);
		border-radius: 11px;
		background: color-mix(in srgb, var(--row, var(--accent)) 14%, var(--surface-2));
		font-family: var(--display);
		font-size: 1.5rem;
		font-weight: 600;
		color: var(--row, var(--accent-strong));
	}

	.text {
		display: grid;
		min-width: 0;
	}

	.part {
		color: inherit;
		text-decoration: none;
	}

	.part:hover,
	.part:focus-visible {
		color: var(--accent-strong);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.part:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	.item-name {
		font-size: 1.02rem;
		font-weight: 500;
		line-height: 1.25;
		color: var(--fg-strong);
	}

	.metric,
	.rates {
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.4;
	}

	.metric {
		color: var(--fg-strong);
	}

	.note {
		margin-top: 0.15rem;
		font-size: 0.86rem;
		line-height: 1.4;
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	.rates {
		color: var(--accent-strong);
	}

	.metric-cell .rates {
		display: block;
	}

	.swatch {
		display: inline-block;
		flex: none;
		width: 0.55rem;
		height: 0.55rem;
		margin-right: 0.5rem;
		border-radius: 2px;
		background: var(--row);
	}

	.board-footnotes {
		display: grid;
		gap: 0.25rem;
		padding: 0.6rem 1.1rem 0;
	}

	.board-footnote {
		font-family: var(--mono);
		font-variant-ligatures: none;
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	.tier-table {
		padding: 0.6rem 1.1rem 0.8rem;
	}

	@media (max-width: 40rem) {
		.tier {
			grid-template-columns: 2.9rem minmax(0, 1fr);
		}

		.rank {
			font-size: 1.75rem;
		}

		.items {
			grid-template-columns: repeat(auto-fill, minmax(8.25rem, 1fr));
			gap: 0.45rem;
			padding: 0.5rem;
		}

		.card {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			gap: 0.45rem;
			padding: 0.65rem 0.6rem 0.7rem;
		}

		.logos {
			justify-content: start;
		}

		.logos,
		.logos img,
		.monogram {
			width: 2.3rem;
			height: 2.3rem;
		}

		.stacked img {
			width: 1.55rem;
			height: 1.55rem;
			margin-left: -0.85rem;
		}

		.item-name {
			font-size: 0.9rem;
		}

		.metric,
		.rates {
			font-size: 0.7rem;
		}

		.note {
			font-size: 0.8rem;
		}
	}

	.tier-table summary {
		cursor: pointer;
		width: fit-content;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--fg-muted);
	}

	.tier-table summary:hover,
	.tier-table summary:focus-visible {
		color: var(--accent-strong);
	}

	.tier-table[open] summary {
		margin-bottom: 0.75rem;
	}

	.tier-cell,
	.metric-cell {
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
	}

	.name-cell {
		white-space: nowrap;
	}
</style>
