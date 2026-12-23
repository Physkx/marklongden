<script lang="ts">
	import type { Snippet } from 'svelte';
	import { labels } from './labels.js';
	import { sortTableRows, type SortDirection } from './table-sort.js';

	type Props = {
		id?: string;
		caption: string;
		sortable?: boolean;
		children: Snippet;
	};

	type SortColumn = {
		th: HTMLTableCellElement;
		colIndex: number;
		label: string;
		numeric: boolean;
	};

	let { id, caption, sortable = true, children }: Props = $props();

	const uid = $props.id();
	const tableId = $derived(id ? `${id}-table` : `table-${uid}`);
	let statusMessage = $state('');

	const focusWhenScrollable = (node: HTMLElement) => {
		const update = () => {
			if (node.scrollWidth > node.clientWidth) node.tabIndex = 0;
			else node.removeAttribute('tabindex');
		};
		const observer = new ResizeObserver(update);
		observer.observe(node);
		return () => observer.disconnect();
	};

	const markMissing = (node: HTMLTableElement) => {
		for (const body of node.tBodies) {
			for (const cell of body.querySelectorAll<HTMLTableCellElement>('td, th')) {
				if (!('value' in cell.dataset)) {
					cell.dataset.value = cell.textContent?.replace(/\s+/g, ' ').trim() ?? '';
				}
				if (cell.tagName === 'TD') {
					cell.classList.toggle('missing', cell.dataset.value === labels.values.notAvailable);
				}
			}
		}
	};

	const enhanceSortable = (table: HTMLTableElement) => {
		if (!sortable) return;
		if (!table.tHead || table.tHead.rows.length !== 1 || table.tBodies.length !== 1) return;

		const headerRow = table.tHead.rows[0];
		const tbody = table.tBodies[0];
		if (tbody.rows.length < 2) return;

		const columns = new WeakMap<HTMLButtonElement, SortColumn>();
		const created: {
			th: HTMLTableCellElement;
			button: HTMLButtonElement;
			labelSpan: HTMLSpanElement;
		}[] = [];

		let colIndex = 0;
		for (const cell of Array.from(headerRow.cells)) {
			const span = cell.colSpan || 1;
			const label = cell.textContent?.replace(/\s+/g, ' ').trim() ?? '';
			if (
				cell.tagName === 'TH' &&
				span === 1 &&
				cell.getAttribute('scope') === 'col' &&
				!cell.hasAttribute('data-nosort') &&
				label.length > 0 &&
				!cell.querySelector('button')
			) {
				const button = document.createElement('button');
				button.type = 'button';
				button.className = 'sort-trigger';
				button.setAttribute('aria-description', 'Sortable');
				button.setAttribute('commandfor', tableId);
				button.setAttribute('command', '--sort');

				const labelSpan = document.createElement('span');
				labelSpan.className = 'sort-label';
				while (cell.firstChild) {
					labelSpan.append(cell.firstChild);
				}

				const icon = document.createElement('span');
				icon.className = 'sort-icon';
				icon.setAttribute('aria-hidden', 'true');

				button.append(labelSpan, icon);
				cell.append(button);

				columns.set(button, {
					th: cell,
					colIndex,
					label,
					numeric: cell.classList.contains('num')
				});
				created.push({ th: cell, button, labelSpan });
			}
			colIndex += span;
		}

		if (created.length === 0) return;

		const clearSortState = () => {
			for (const entry of created) {
				entry.th.removeAttribute('aria-sort');
			}
		};

		const observer = new MutationObserver(() => {
			clearSortState();
		});
		observer.observe(tbody, { childList: true });

		const sortBy = (button: HTMLButtonElement) => {
			const meta = columns.get(button);
			if (!meta) return;

			const direction: SortDirection =
				meta.th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';

			for (const entry of created) {
				if (entry.th === meta.th) {
					entry.th.setAttribute('aria-sort', direction);
				} else {
					entry.th.removeAttribute('aria-sort');
				}
			}

			const count = sortTableRows(tbody, meta.colIndex, meta.numeric, direction);
			observer.takeRecords();

			const heading = meta.th.textContent?.replace(/\s+/g, ' ').trim() || meta.label;
			statusMessage = `Sorted by ${heading}, ${direction}, ${count} rows`;
		};

		const onCommand = (event: Event) => {
			const commandEvent = event as Event & { command?: string; source?: Element | null };
			if (commandEvent.command !== '--sort') return;
			if (commandEvent.source instanceof HTMLButtonElement) {
				sortBy(commandEvent.source);
			}
		};

		table.addEventListener('command', onCommand);

		const useClickFallback = !('commandForElement' in HTMLButtonElement.prototype);
		const onClick = (event: MouseEvent) => {
			if (event.currentTarget instanceof HTMLButtonElement) {
				sortBy(event.currentTarget);
			}
		};
		if (useClickFallback) {
			for (const entry of created) {
				entry.button.addEventListener('click', onClick);
			}
		}

		return () => {
			table.removeEventListener('command', onCommand);
			if (useClickFallback) {
				for (const entry of created) {
					entry.button.removeEventListener('click', onClick);
				}
			}
			observer.disconnect();
			for (const entry of created) {
				entry.th.removeAttribute('aria-sort');
				if (entry.button.parentNode === entry.th) {
					while (entry.labelSpan.firstChild) {
						entry.th.insertBefore(entry.labelSpan.firstChild, entry.button);
					}
					entry.button.remove();
				}
			}
		};
	};
</script>

<div {id} class="table-scroll" role="region" aria-label={caption} {@attach focusWhenScrollable}>
	<p role="status" class="visually-hidden">{statusMessage}</p>
	<table id={tableId} {@attach markMissing} {@attach enhanceSortable}>
		<caption>{caption}</caption>
		{@render children()}
	</table>
</div>

<style>
	@property --fade-end {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}

	.table-scroll {
		--fade-size: 2.5rem;
		container-type: inline-size;
		max-width: 100%;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		margin-bottom: 1rem;
		mask:
			linear-gradient(black, black) no-clip subtract,
			linear-gradient(to right, transparent, black) 100% 0 / var(--fade-end) 100% no-repeat no-clip;
		animation: hide-fade-end linear both;
		animation-timeline: scroll(self inline);
		animation-range: calc(100% - var(--fade-size)) 100%;
	}

	@keyframes hide-fade-end {
		from {
			--fade-end: var(--fade-size);
		}
	}

	.table-scroll:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
		line-height: 1.4;
	}

	caption {
		position: sticky;
		left: 0;
		max-inline-size: 100cqi;
		caption-side: top;
		text-align: left;
		padding-bottom: 0.5rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	table :global(th),
	table :global(td) {
		padding: 0.4rem 0.75rem 0.4rem 0;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: top;
	}

	table :global(thead th) {
		font-family: var(--mono);
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.03em;
		color: var(--fg-muted);
		border-bottom-color: var(--border-strong);
		vertical-align: bottom;
		min-width: 5.5rem;
	}

	table :global(tbody th) {
		font-weight: 500;
		color: var(--fg-strong);
		white-space: nowrap;
	}

	table :global(:where(thead tr:first-child > th:first-child, tbody th[scope='row'], tfoot tr > :first-child)) {
		position: sticky;
		left: 0;
		z-index: 1;
		background: var(--table-bg, var(--bg));
		box-shadow: inset 0 -1px var(--border);
	}

	table :global(thead tr:first-child > th:first-child) {
		box-shadow: inset 0 -1px var(--border-strong);
	}

	table :global(tfoot tr > :first-child) {
		box-shadow: inset 0 1px var(--border-strong);
	}

	table :global(.num) {
		font-family: var(--mono);
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
		text-align: right;
		white-space: nowrap;
	}

	table :global(thead th.num) {
		text-align: right;
		white-space: normal;
	}

	table :global(.wide) {
		min-width: 16rem;
	}

	table :global(tfoot th),
	table :global(tfoot td) {
		border-bottom: 0;
		border-top: 1px solid var(--border-strong);
		color: var(--fg-strong);
	}

	table :global(thead th:has(> .sort-trigger)) {
		padding: 0;
	}

	table :global(.sort-trigger) {
		display: flex;
		align-items: flex-end;
		gap: 0.3rem;
		width: 100%;
		min-height: 24px;
		padding: 0.4rem 0.75rem 0.4rem 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-align: left;
		cursor: pointer;
	}

	table :global(thead th.num > .sort-trigger) {
		justify-content: flex-end;
		text-align: right;
	}

	table :global(.sort-trigger:hover),
	table :global(thead th[aria-sort] > .sort-trigger) {
		color: var(--fg-strong);
	}

	table :global(.sort-trigger:focus-visible) {
		outline: 2px solid var(--accent-strong);
		outline-offset: -2px;
		border-radius: 2px;
	}

	table :global(.sort-icon) {
		flex: none;
		display: inline-flex;
		flex-direction: column;
		justify-content: center;
		gap: 2px;
		width: 0.5rem;
		height: 0.75rem;
		margin-bottom: 0.12rem;
	}

	table :global(.sort-icon::before),
	table :global(.sort-icon::after) {
		content: '';
		display: block;
		width: 0;
		height: 0;
		border-inline: 3.5px solid transparent;
		opacity: 0.25;
	}

	table :global(.sort-icon::before) {
		border-bottom: 4px solid currentColor;
	}

	table :global(.sort-icon::after) {
		border-top: 4px solid currentColor;
	}

	table :global(.sort-trigger:hover .sort-icon::before),
	table :global(.sort-trigger:hover .sort-icon::after) {
		opacity: 0.55;
	}

	table :global(thead th[aria-sort='ascending'] .sort-icon::before),
	table :global(thead th[aria-sort='descending'] .sort-icon::after) {
		opacity: 1;
	}

	table :global(thead th[aria-sort='ascending'] .sort-icon::after),
	table :global(thead th[aria-sort='descending'] .sort-icon::before) {
		opacity: 0.15;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
</style>
