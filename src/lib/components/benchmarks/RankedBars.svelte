<script lang="ts">
	import type { ChartRow } from './format.js';

	type Props = {
		rows: readonly ChartRow[];
		title: string;
		domain?: [number, number];
		mark?: 'bar' | 'dot';
		ranked?: boolean;
	};

	let { rows, title, domain: domainProp, mark = 'bar', ranked = false }: Props = $props();
	const uid = $props.id();
	let open = $state<string>();

	const niceCeiling = (value: number): number => {
		const half = 10 ** Math.floor(Math.log10(value)) / 2;
		return Math.ceil(value / half) * half;
	};

	const domain = $derived<[number, number]>(domainProp ?? [0, niceCeiling(Math.max(...rows.map((row) => Math.max(row.value, row.inner ?? 0))))]);

	const layered = $derived(rows.some((row) => row.inner !== undefined));

	const share = (value: number): number => Math.min(1, Math.max(0, (value - domain[0]) / (domain[1] - domain[0])));

	const noteChars = $derived(Math.max(0, ...rows.map((row) => row.note?.length ?? 0)));

	const ranks = $derived.by(() => {
		const result: string[] = [];
		rows.forEach((row, index) => {
			const firstTie = rows.findIndex((other) => other.display === row.display);
			const tied = rows.filter((other) => other.display === row.display).length > 1;
			result[index] = `${tied ? '=' : ''}${firstTie + 1}`;
		});
		return result;
	});
</script>

<ol class={['ranked', !ranked && 'unranked', noteChars > 0 && 'noted']} style:--note-chars={noteChars} aria-label={title}>
	{#each rows as row, index (row.id)}
		{@const detailsId = row.details?.length ? `${uid}-${index}` : undefined}
		<li class={['row', open === row.id && 'open']}>
			{#if ranked}
				<span class="rank" aria-hidden="true" translate="no">{ranks[index]}</span>
			{/if}
			<span class="label" translate="no">{row.label}</span>
			{#if row.note}
				<span class="note">{row.note}</span>
			{/if}
			<span
				class={['track', mark === 'dot' && 'is-dot', layered && 'has-inner']}
				style:--w={share(row.value)}
				style:--i={row.inner === undefined ? 0 : share(row.inner)}
				style:--end={share(Math.max(row.value, row.inner ?? 0))}
				style:--s={row.start === undefined ? 0 : share(row.start)}
				style:--fill={row.fill}
			>
				<span class="bar" aria-hidden="true"></span>
				{#if row.inner !== undefined}
					<span class="inner" aria-hidden="true"></span>
				{/if}
				<span class="value" translate="no">{row.display}</span>
			</span>
			{#if detailsId}
				<button
					type="button"
					class="hit"
					aria-label="{row.label}: {row.display}"
					aria-expanded={open === row.id}
					aria-describedby={detailsId}
					onclick={() => (open = open === row.id ? undefined : row.id)}
					onkeydown={(event) => event.key === 'Escape' && (open = undefined)}
				></button>
				<span class="details" id={detailsId} role="tooltip">
					{#each row.details ?? [] as detail (detail)}
						<span>{detail}</span>
					{/each}
				</span>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.ranked {
		display: grid;
		gap: 0.55rem;
		padding: 0;
		margin: 0;
		list-style: none;
		font-family: var(--mono);
	}

	.row {
		position: relative;
		display: grid;
		grid-template-columns: 2.1rem minmax(0, 1fr) auto;
		grid-template-areas:
			'rank label note'
			'rank track track';
		column-gap: 0.35rem;
		row-gap: 0.2rem;
		align-items: center;
	}

	.unranked .row {
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas:
			'label note'
			'track track';
	}

	@media (min-width: 640px) {
		.noted .row {
			grid-template-columns: 2.1rem minmax(0, 1fr) calc(var(--note-chars) * 0.42rem + 0.75rem);
			grid-template-areas:
				'rank label note'
				'rank track note';
		}

		.noted.unranked .row {
			grid-template-columns: minmax(0, 1fr) calc(var(--note-chars) * 0.42rem + 0.75rem);
			grid-template-areas:
				'label note'
				'track note';
		}

		.noted .note {
			align-self: center;
			text-align: right;
		}
	}

	.rank {
		grid-area: rank;
		align-self: start;
		padding-top: 0.1rem;
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
		color: var(--fg-muted);
	}

	.label {
		grid-area: label;
		overflow: hidden;
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--fg-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.note {
		grid-area: note;
		font-size: 0.7rem;
		font-variant-numeric: tabular-nums;
		color: var(--fg-muted);
		white-space: nowrap;
	}

	.track {
		--value-space: 6.5rem;
		grid-area: track;
		position: relative;
		height: 0.7rem;
		margin-right: var(--value-space);
	}

	.bar {
		position: absolute;
		inset-block: 0;
		left: calc(var(--s) * 100%);
		width: max(0.7rem, calc((var(--w) - var(--s)) * 100%));
		border-radius: 999px;
		background: var(--fill);
		box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--fill) 70%, var(--fg-strong));
	}

	.is-dot::before {
		content: '';
		position: absolute;
		inset: 50% 0 auto;
		border-top: 1px dashed var(--chart-axis);
	}

	.is-dot .bar {
		left: calc(var(--w) * 100% - 0.4rem);
		width: 0.8rem;
		height: 0.8rem;
		inset-block: -0.05rem;
		box-shadow: 0 0 0 2px var(--surface);
	}

	.has-inner .bar {
		background: color-mix(in oklab, var(--fill) 32%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--fill) 60%, transparent);
	}

	.inner {
		position: absolute;
		inset-block: 0.12rem;
		left: 0;
		width: max(0.5rem, calc(var(--i) * 100%));
		border-radius: 999px;
		background: var(--fill);
	}

	.value {
		position: absolute;
		top: 50%;
		left: calc(var(--end, var(--w)) * 100% + 0.55rem);
		transform: translateY(-50%);
		font-size: 0.76rem;
		font-variant-numeric: tabular-nums;
		color: var(--fg);
		white-space: nowrap;
	}

	.row:hover .label,
	.row:focus-within .label {
		color: var(--accent-strong);
	}

	.row:hover .bar,
	.row:focus-within .bar {
		filter: brightness(1.12);
	}

	.hit {
		position: absolute;
		inset: -0.15rem -0.25rem;
		z-index: 1;
		padding: 0;
		border: 0;
		border-radius: 4px;
		background: transparent;
		cursor: pointer;
	}

	.hit:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.details {
		position: absolute;
		top: calc(100% + 0.3rem);
		left: 2.1rem;
		z-index: 2;
		display: none;
		gap: 0.1rem;
		max-width: 20rem;
		padding: 0.45rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface-2);
		font-size: 0.72rem;
		line-height: 1.45;
		color: var(--fg-muted);
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
		pointer-events: none;
	}

	.row:hover .details,
	.row.open .details,
	.row:has(.hit:focus-visible) .details {
		display: grid;
	}
</style>
