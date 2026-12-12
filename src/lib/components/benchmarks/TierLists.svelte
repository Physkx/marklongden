<script lang="ts">
	import { tierLists, type TierItem, type TierListId } from '#lib/content/benchmarks/agent-browsers-tiers.js';
	import DataTable from './DataTable.svelte';
	import { taskText } from './format.js';
	import { labels } from './labels.js';

	let { ids }: { ids: readonly TierListId[] } = $props();

	const l = labels.tiers;
	const h = l.headers;
	const anchorPrefix = 'tier-';

	const lists = $derived(tierLists.filter((list) => ids.includes(list.id)));
</script>

{#snippet card(entry: TierItem, winner: boolean)}
	{#if entry.logos.length}
		<span class={['logos', entry.logos.length > 1 && 'stacked']} aria-hidden="true">
			{#each entry.logos as logo (logo)}
				<img src="/logos/{logo}.webp" alt="" width="128" height="128" loading="lazy" decoding="async" />
			{/each}
		</span>
	{:else}
		<span class="logos monogram" aria-hidden="true">{entry.name.charAt(0)}</span>
	{/if}
	<span class="item-name">
		{#if entry.href}
			{entry.name}
		{:else}
			{#each entry.parts as part (part)}
				{#if part.href}<a class="part" href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a
					>{:else}{part.text}{/if}
			{/each}
		{/if}
	</span>
	{#if winner}<span class="note">{taskText(entry.note)}</span>{/if}
{/snippet}

<div class="tier-lists">
	{#each lists as list (list.id)}
		<section class="board" id="{anchorPrefix}{list.id}" aria-labelledby="{anchorPrefix}{list.id}-heading">
			<header class="board-header">
				<h2 id="{anchorPrefix}{list.id}-heading">{list.heading ?? list.name}</h2>
			</header>

			<ol class="tiers">
				{#each list.tiers as tier (tier.rank)}
					<li class={['tier', `tier-${tier.rank.toLowerCase()}`]}>
						<span class="rank">{tier.rank}</span>
						<ul class={['items', { compact: tier.rank !== 'S' && tier.items.every((entry) => entry.name.length <= 13) }]}>
							{#each tier.items as entry (entry.name)}
								<li class="item" style:--row={entry.color}>
									{#if entry.href}
										<a class="card linked" href={entry.href} target="_blank" rel="noopener noreferrer">
											{@render card(entry, tier.rank === 'S')}
										</a>
									{:else}
										<div class="card">{@render card(entry, tier.rank === 'S')}</div>
									{/if}
								</li>
							{/each}
						</ul>
						<details class="reasons">
							<summary aria-label="{h.rationale}, {h.tier} {tier.rank}" title={h.rationale}>
								<span>{h.rationale}</span>
								<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
									<path d="M3 6l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
								</svg>
							</summary>
							<dl>
								{#each tier.items as entry (entry.name)}
									<div>
										<dt>{entry.name}<span class="metric-cell">{taskText(entry.metric)}</span></dt>
										<dd>
											{#if tier.rank !== 'S'}<strong>{taskText(entry.note)}</strong>{/if}
											{taskText(entry.rationale)}
										</dd>
									</div>
								{/each}
							</dl>
						</details>
					</li>
				{/each}
			</ol>

			<div class="board-footnotes">
				{#each list.leadingFootnotes ?? [] as footnote (footnote)}
					<p class="board-footnote">{footnote}</p>
				{/each}
				{#if !list.omitPlatformNote}
					<p class="board-footnote">{labels.platformNote}</p>
				{/if}
				{#each list.footnotes ?? [] as footnote (footnote)}
					<p class="board-footnote">{footnote}</p>
				{/each}
			</div>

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
									<td class="metric-cell">{taskText(entry.metric)}</td>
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
	}

	.board {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		overflow: hidden;
		scroll-margin-top: 4rem;
		--table-bg: var(--surface);
	}

	.board-header {
		padding: 1.1rem 1.25rem 1rem;
	}

	.tier-lists .board-header h2 {
		font-family: var(--display);
		font-size: 1.6rem;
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
		--toggle: 7.5rem;
		--item-min: 11rem;
		--logo: 2.1rem;
		position: relative;
		display: grid;
		grid-template-columns: clamp(2.25rem, 5cqi, 3.5rem) minmax(0, 1fr);
		border-bottom: 1px solid var(--border);
		--rank-bg: var(--border-strong);
		--rank-ink: var(--fg-strong);
	}

	.tier-s {
		--logo: 2.75rem;
		--item-min: 18rem;
		background: color-mix(in srgb, var(--dither-4) 5%, var(--surface));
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
		font-size: clamp(1.6rem, 3.5cqi, 2.4rem);
		font-weight: 700;
		line-height: 1;
		color: var(--rank-ink);
	}

	.items {
		display: flex;
		align-items: stretch;
		flex-wrap: wrap;
		margin-right: var(--toggle);
		padding-block: 0.4rem;
		list-style: none;
	}

	.item {
		position: relative;
		display: grid;
		min-width: 0;
		flex: 1 1 max(var(--basis, 0%), var(--item-min));
	}

	.items:has(> :is(:nth-child(6), :nth-child(9)):last-child) {
		--basis: 33.33%;
	}

	.items:has(> :nth-child(7):last-child) {
		--basis: 25%;
	}

	.tier-s .items:has(> :nth-child(4):last-child) {
		--basis: 50%;
	}

	.item::before {
		content: '';
		position: absolute;
		inset: 0.65rem 0 0.65rem auto;
		border-right: 1px solid var(--border);
	}

	.card {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		align-content: center;
		gap: 0.25rem 0.65rem;
		padding: 0.5rem clamp(0.75rem, 1.5cqi, 1.15rem);
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.tier-s .card {
		padding-block: 0.9rem;
		column-gap: 0.9rem;
	}

	.tier-s .items:not(:has(> :nth-child(3))) {
		--logo: 3.75rem;
	}

	.logos {
		display: flex;
		align-items: center;
	}

	.tier-s .logos {
		grid-row: 1 / span 2;
	}

	.logos img {
		width: var(--logo);
		height: var(--logo);
		border-radius: 22%;
		object-fit: contain;
	}

	.stacked {
		display: grid;
		grid-template-columns: repeat(2, auto);
		gap: 2px;
	}

	.stacked img {
		width: calc(var(--logo) * 0.65);
		height: auto;
	}

	.monogram {
		display: grid;
		place-items: center;
		width: var(--logo);
		height: var(--logo);
		border-radius: 22%;
		background: color-mix(in srgb, var(--row, var(--accent)) 18%, var(--surface-2));
		font-family: var(--display);
		font-size: calc(var(--logo) * 0.66);
		font-weight: 600;
		line-height: 1;
		color: var(--fg-strong);
	}

	.item-name {
		font-size: 1.08rem;
		font-weight: 500;
		line-height: 1.2;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.tier-s .item-name {
		font-family: var(--display);
		font-size: 1.35rem;
		font-weight: 700;
	}

	.tier-s .items:not(:has(> :nth-child(3))) .item-name {
		font-size: 1.65rem;
	}

	.part {
		color: inherit;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 0.15em;
	}

	.linked:is(:hover, :focus-visible) .item-name,
	.part:is(:hover, :focus-visible) {
		color: var(--accent-strong);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.linked:focus-visible,
	.reasons summary:focus-visible {
		box-shadow: none;
		outline: 2px solid var(--accent-strong);
		outline-offset: -3px;
	}

	.note {
		max-width: 60ch;
		font-size: 1rem;
		line-height: 1.35;
		color: var(--fg);
		text-wrap: pretty;
	}

	.reasons {
		grid-column: 1 / -1;
	}

	.reasons summary {
		position: absolute;
		top: 0.4rem;
		right: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		width: var(--toggle);
		min-height: 3.125rem;
		font: 0.78rem var(--mono);
		color: var(--fg-muted);
		list-style: none;
		cursor: pointer;
	}

	.reasons summary::-webkit-details-marker {
		display: none;
	}

	.reasons summary:is(:hover, :focus-visible),
	.reasons[open] summary {
		color: var(--accent-strong);
	}

	.reasons[open] svg {
		transform: rotate(180deg);
	}

	.reasons dl {
		padding-inline: clamp(0.9rem, 3cqi, 2rem);
		background: var(--bg);
		overflow-wrap: anywhere;
	}

	.reasons dl > div {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
		gap: 0.5rem 2rem;
		padding-block: 1rem;
		border-top: 1px solid var(--border);
		font-size: 1rem;
		line-height: 1.5;
	}

	.reasons dt,
	.reasons strong {
		color: var(--fg-strong);
		font-weight: 600;
	}

	.reasons .metric-cell {
		display: block;
		margin-top: 0.2rem;
		color: var(--fg-muted);
		font-weight: 400;
	}

	.reasons dd {
		max-width: 75ch;
		text-wrap: pretty;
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
		padding: 0.75rem 1.25rem 0;
	}

	.board-footnote {
		font-family: var(--mono);
		font-variant-ligatures: none;
		font-size: 0.78rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	.tier-table {
		padding: 0.9rem 1.25rem 1.1rem;
	}

	@container (max-width: 66rem) {
		.items:has(> :nth-child(5):last-child) {
			--basis: 33.33%;
		}
	}

	@container (max-width: 65rem) {
		.tier-s .items:has(> :nth-child(3):last-child) {
			--item-min: 100%;
		}
	}

	@container (max-width: 56rem) {
		.tier {
			--toggle: 2.75rem;
		}

		.reasons summary span {
			display: none;
		}
	}

	@container (max-width: 50rem) {
		.items:has(> :nth-child(4):last-child),
		.items:has(> :nth-child(7):last-child) .item:nth-last-child(-n + 4) {
			--basis: 50%;
		}
	}

	@container (max-width: 42rem) {
		.reasons dl > div {
			grid-template-columns: minmax(0, 1fr);
		}

		.tier-s .items .item {
			--logo: 2.75rem;
			flex-basis: 100%;
		}

		.tier-s .card {
			column-gap: 0.65rem;
		}

		.tier-s .item + .item {
			border-top: 1px solid var(--border);
		}
	}

	@container (max-width: 38rem) {
		.items:has(> :last-child:nth-child(odd)) {
			--item-min: 100%;
		}
	}

	@container (max-width: 28rem) {
		.tier {
			--toggle: 2.25rem;
			--logo: 1.9rem;
		}

		.card {
			padding-inline: 0.6rem;
		}

		.tier-s .logos {
			grid-row: 1;
		}

		.tier-s .items:not(:has(> :nth-child(3))) .item-name {
			font-size: 1.35rem;
		}

		.note {
			grid-column: 1 / -1;
		}

		.board-header,
		.board-footnotes,
		.tier-table {
			padding-inline: 0.9rem;
		}
	}

	@container (21rem <= width <= 38rem) {
		.items.compact {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.compact .card {
			--logo: 1.5rem;
			column-gap: 0.35rem;
			padding: 0.6rem 0.35rem;
		}

		.compact .item-name {
			font-size: clamp(0.92rem, 4.4cqi, 1rem);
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
