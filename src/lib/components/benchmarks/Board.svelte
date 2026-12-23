<script module lang="ts">
	export type BoardCell = { value?: number; display: string; sub?: string } | null;
	export type BoardColumn = {
		id: string;
		label: string;
		shortLabel?: string;
		better?: 'low' | 'high';
		bar?: boolean;
		text?: boolean;
	};
	export type BoardRow = {
		id: string;
		label: string;
		sub?: string;
		swatch?: string;
		fill?: string;
		cells: Readonly<Record<string, BoardCell>>;
	};
</script>

<script lang="ts">
	import { labels } from './labels.js';

	type Props = {
		caption: string;
		rowHeader: string;
		columns: readonly BoardColumn[];
		rows: readonly BoardRow[];
		footer?: BoardRow;
		ranked?: boolean;
	};

	let { caption, rowHeader, columns, rows, footer, ranked = false }: Props = $props();

	const numbers = (id: string): number[] =>
		rows.flatMap((row) => {
			const value = row.cells[id]?.value;
			return value === undefined ? [] : [value];
		});

	const best = $derived(
		new Map(
			columns.flatMap((column) => {
				if (!column.better) return [];
				const values = numbers(column.id);
				if (values.length < 2) return [];
				return [[column.id, column.better === 'low' ? Math.min(...values) : Math.max(...values)] as const];
			})
		)
	);

	const max = $derived(new Map(columns.filter((column) => column.bar).map((column) => [column.id, Math.max(...numbers(column.id))])));

	const ranks = $derived.by(() => {
		const first = columns.find((column) => column.better);
		if (!first) return [];
		return rows.map((row) => {
			const shown = row.cells[first.id]?.display;
			const index = rows.findIndex((other) => other.cells[first.id]?.display === shown);
			const tied = rows.filter((other) => other.cells[first.id]?.display === shown).length > 1;
			return `${tied ? '=' : ''}${index + 1}`;
		});
	});
</script>

{#snippet rowCells(row: BoardRow, isFooter: boolean)}
	{#each columns as column (column.id)}
		{@const cell = row.cells[column.id]}
		{#if !cell}
			<td class="missing">{labels.chips.notRun}</td>
		{:else}
			<td
				class={[
					column.text ? 'text' : 'num',
					column.bar && 'has-bar',
					!isFooter && cell.value !== undefined && best.get(column.id) === cell.value && 'best'
				]}
			>
				{#if column.shortLabel}<span class="short" aria-hidden="true" translate="no">{column.shortLabel}</span>{/if}
				{#if column.bar && cell.value !== undefined}
					<span class="cell">
						<span class="meter" style:--w={cell.value / (max.get(column.id) || 1)} style:--fill={row.fill ?? 'var(--accent)'}></span>
						<span class="value" translate="no">{cell.display}</span>
						{#if cell.sub}<span class="sub">{cell.sub}</span>{/if}
					</span>
				{:else}
					<span class="value" translate={column.text ? undefined : 'no'}>{cell.display}</span>
					{#if cell.sub}<span class="sub">{cell.sub}</span>{/if}
				{/if}
			</td>
		{/if}
	{/each}
{/snippet}

<div class="board-scroll">
	<table class="board">
		<caption class="visually-hidden">{caption}</caption>
		<thead>
			<tr>
				{#if ranked}<th scope="col" class="rank">#</th>{/if}
				<th scope="col">{rowHeader}</th>
				{#each columns as column (column.id)}
					<th scope="col" class={[column.text ? 'text' : 'num', column.bar && 'has-bar', column.shortLabel && 'model']}>{column.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, index (row.id)}
				<tr>
					{#if ranked}<td class="rank" translate="no">{ranks[index]}</td>{/if}
					<th scope="row">
						<span class="name" translate="no">
							{#if row.swatch}<span class="swatch" style:background={row.swatch}></span>{/if}{row.label}
						</span>
						{#if row.sub}<span class={['sub', row.swatch && 'indented']} translate="no">{row.sub}</span>{/if}
					</th>
					{@render rowCells(row, false)}
				</tr>
			{/each}
		</tbody>
		{#if footer}
			<tfoot>
				<tr>
					{#if ranked}<td class="rank"></td>{/if}
					<th scope="row">
						<span class="name">{footer.label}</span>
						{#if footer.sub}<span class="sub">{footer.sub}</span>{/if}
					</th>
					{@render rowCells(footer, true)}
				</tr>
			</tfoot>
		{/if}
	</table>
</div>

<style>
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.board-scroll {
		container-type: inline-size;
		overflow-x: auto;
	}

	.board {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
	}

	.board thead th {
		padding: 0 0.75rem 0.6rem;
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-align: left;
		text-transform: uppercase;
		vertical-align: bottom;
		color: var(--fg-muted);
		border-bottom: 1px solid var(--border-strong);
	}

	.board thead th.num {
		text-align: right;
	}

	.board tbody tr,
	.board tfoot tr {
		border-bottom: 1px solid var(--border);
	}

	.board tfoot tr {
		border-top: 1px solid var(--border-strong);
	}

	.board tbody tr:hover {
		background: color-mix(in oklab, var(--surface-2) 70%, transparent);
	}

	.board td,
	.board tbody th,
	.board tfoot th {
		padding: 0.55rem 0.75rem;
		vertical-align: top;
		text-align: left;
		color: var(--fg);
	}

	.board td.num {
		text-align: right;
	}

	.board .rank {
		width: 2.5rem;
		padding-right: 0;
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--fg-muted);
	}

	.board tbody th,
	.board tfoot th {
		font-weight: 500;
		color: var(--fg-strong);
		white-space: nowrap;
	}

	.name {
		display: flex;
		align-items: center;
	}

	.swatch {
		flex: none;
		width: 0.6rem;
		height: 0.6rem;
		margin-right: 0.55rem;
		border-radius: 2px;
	}

	.sub {
		display: block;
		margin-top: 0.15rem;
		font-size: 0.68rem;
		font-weight: 400;
		color: var(--fg-muted);
	}

	.sub.indented {
		padding-left: 1.15rem;
	}

	.value {
		color: var(--fg-strong);
	}

	.board .has-bar {
		min-width: 11rem;
	}

	.cell {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: 0.75rem;
		align-items: center;
	}

	.meter {
		position: relative;
		height: 0.6rem;
		border-radius: 999px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 1px var(--border);
	}

	.meter::after {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: calc(var(--w) * 100%);
		border-radius: 999px;
		background: var(--fill);
	}

	.cell .value {
		text-align: right;
	}

	.cell .sub {
		grid-column: 1;
		margin-top: 0.1rem;
	}

	.board td.best {
		background: color-mix(in oklab, var(--accent) 16%, transparent);
	}

	.board td.missing {
		font-size: 0.68rem;
		text-align: right;
		color: var(--fg-muted);
	}

	.short { display: none; }

	@container (max-width: 720px) {
		.board, thead, tbody, tfoot { display: block; }

		tr {
			display: grid;
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.board tr > :first-child {
			grid-column: span 2;
			white-space: normal;
		}

		.board tr > :is(th, td) { padding: 0.55rem 0.2rem; }

		.board thead th {
			letter-spacing: 0;
			text-transform: none;
			align-content: end;
		}

		.board thead .model {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		.board .has-bar { min-width: 0; }

		.cell {
			display: flex;
			flex-direction: column-reverse;
			gap: 0.6rem;
			align-items: stretch;
		}

		.meter { height: 5px; }
		.swatch { display: none; }
		.sub.indented { padding: 0; }
		.board td:has(.short) { text-align: center; }

		.short {
			display: block;
			margin-bottom: 0.15rem;
			font-size: 0.66rem;
			color: var(--fg-muted);
			text-transform: capitalize;
		}
	}
</style>
