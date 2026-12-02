<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { paletteEntries, paletteGroups, type PaletteEntry } from '#lib/content/site-index.js';
	import { getGallery } from '#lib/gallery.svelte.js';
	import { toggleTheme } from '#lib/theme.js';

	type Segment = { text: string; hit: boolean };

	const gallery = getGallery();

	let dialog: HTMLDialogElement;
	let input: HTMLInputElement;
	let results: HTMLElement;
	let highlight: HTMLElement;

	let query = $state('');
	let active = $state(0);
	let instant = $state(true);

	const terms = $derived(query.toLowerCase().split(/\s+/).filter(Boolean));

	const view = $derived.by(() => {
		const ranked = terms.length
			? paletteEntries
					.map((entry) => ({ entry, score: score(entry, terms) }))
					.filter(({ score }) => score >= 0)
					.sort((a, b) => b.score - a.score)
					.map(({ entry }) => entry)
			: paletteEntries;
		const byGroup = new Map<string, PaletteEntry[]>();
		for (const entry of ranked) {
			const members = byGroup.get(entry.group);
			if (members) members.push(entry);
			else byGroup.set(entry.group, [entry]);
		}
		const order = terms.length ? [...byGroup.keys()] : paletteGroups;
		const rows: PaletteEntry[] = [];
		const groups = order.flatMap((name, position) => {
			const members = byGroup.get(name);
			if (!members) return [];
			return [
				{
					name,
					id: `cmd-group-${position}`,
					rows: members.map((entry) => ({ entry, index: rows.push(entry) - 1 }))
				}
			];
		});
		return { groups, rows };
	});

	const optionId = (entry: PaletteEntry) => `cmd-${entry.key}`;
	const activeEntry = $derived(view.rows[active]);

	$effect(() => {
		place(view.rows[active]);
	});

	function place(entry: PaletteEntry | undefined) {
		if (!entry) return;
		const row = document.getElementById(optionId(entry));
		if (!row) return;
		highlight.style.setProperty('--hl-y', `${row.offsetTop}px`);
		keepVisible(row);
	}

	function score(entry: PaletteEntry, words: string[]): number {
		let total = 0;
		for (const word of words) {
			const at = entry.search.indexOf(word);
			if (at < 0) return -1;
			total += at === 0 ? 3 : entry.search[at - 1] === ' ' ? 2 : 1;
			if (entry.title.toLowerCase().includes(word)) total += 2;
		}
		return total;
	}

	function segments(text: string, words: string[]): Segment[] {
		const lower = text.toLowerCase();
		const hits = words
			.map((word) => [lower.indexOf(word), word.length] as const)
			.filter(([at]) => at >= 0)
			.map(([at, length]) => [at, at + length] as const)
			.sort((a, b) => a[0] - b[0]);
		const parts: Segment[] = [];
		let cursor = 0;
		for (const [from, to] of hits) {
			if (from < cursor) continue;
			if (from > cursor) parts.push({ text: text.slice(cursor, from), hit: false });
			parts.push({ text: text.slice(from, to), hit: true });
			cursor = to;
		}
		if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false });
		return parts;
	}

	function keepVisible(row: HTMLElement) {
		const top = row.offsetTop;
		const bottom = top + row.offsetHeight;
		if (top - 30 < results.scrollTop) results.scrollTop = Math.max(0, top - 36);
		else if (bottom > results.scrollTop + results.clientHeight) {
			results.scrollTop = bottom - results.clientHeight + 6;
		}
	}

	function jumpHighlight() {
		instant = true;
		requestAnimationFrame(() => requestAnimationFrame(() => (instant = false)));
	}

	function move(step: number) {
		const count = view.rows.length;
		if (count) active = (active + step + count) % count;
	}

	export function open() {
		if (dialog.open) return;
		query = '';
		active = 0;
		jumpHighlight();
		dialog.showModal();
		input.focus();
		results.scrollTop = 0;
		place(view.rows[active]);
	}

	function choose(entry: PaletteEntry | undefined) {
		if (!entry) return;
		dialog.close();
		const { action } = entry;
		switch (action.kind) {
			case 'page':
				void goto(`${resolve(action.href)}${action.hash ? `#${action.hash}` : ''}`);
				break;
			case 'plate':
				gallery.open(action.name, null);
				break;
			case 'external':
				window.open(action.href, '_blank', 'noopener');
				break;
			case 'theme':
				toggleTheme();
				break;
			case 'top':
				window.scrollTo({ top: 0, behavior: 'smooth' });
				break;
		}
	}

	function onInput() {
		active = 0;
		jumpHighlight();
		results.scrollTop = 0;
	}

	function onInputKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			move(1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			move(-1);
		} else if (event.key === 'Enter' && !event.isComposing) {
			event.preventDefault();
			choose(activeEntry);
		}
	}

	function typing(target: EventTarget | null) {
		return (
			target instanceof HTMLElement &&
			(target.isContentEditable || target.matches('input, textarea, select'))
		);
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || event.isComposing || event.altKey) return;
		const combo = (event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'k';
		const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !typing(event.target);
		if (!combo && !slash) return;
		if (dialog.open) {
			if (!combo) return;
			event.preventDefault();
			dialog.close();
			return;
		}
		if (document.querySelector('dialog:modal')) return;
		event.preventDefault();
		open();
	}

	function onDialogClick(event: MouseEvent) {
		if (event.target === dialog && !('closedBy' in HTMLDialogElement.prototype)) dialog.close();
	}

	function holdFocus(node: HTMLElement) {
		const hold = (event: MouseEvent) => event.preventDefault();
		node.addEventListener('mousedown', hold);
		return () => node.removeEventListener('mousedown', hold);
	}
</script>

<svelte:window onkeydown={onWindowKeydown} />

<dialog class="cmd" aria-label="Go to" closedby="any" bind:this={dialog} onclick={onDialogClick}>
	<div class="cmd-field">
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35" />
		</svg>
		<input
			class="cmd-input"
			type="text"
			role="combobox"
			aria-expanded={view.rows.length > 0}
			aria-controls="cmd-list"
			aria-autocomplete="list"
			aria-activedescendant={activeEntry ? optionId(activeEntry) : undefined}
			aria-label="Go to"
			placeholder="Go to"
			autocomplete="off"
			spellcheck="false"
			bind:value={query}
			bind:this={input}
			oninput={onInput}
			onkeydown={onInputKeydown}
		/>
		<button class="cmd-esc" type="button" onclick={() => dialog.close()}
			>Esc<span class="sr-only"> to close</span></button
		>
	</div>
	<div class="cmd-results" bind:this={results}>
		<div
			class={['cmd-hl', instant && 'is-instant']}
			aria-hidden="true"
			hidden={!view.rows.length}
			bind:this={highlight}
		></div>
		<div id="cmd-list" role="listbox" aria-label="Destinations" {@attach holdFocus}>
			{#each view.groups as group (group.name)}
				<div role="group" aria-labelledby={group.id}>
					<div class="cmd-group-label" id={group.id}>{group.name}</div>
					{#each group.rows as { entry, index } (entry.key)}
						<div
							class="cmd-row"
							id={optionId(entry)}
							role="option"
							tabindex="-1"
							aria-selected={index === active}
							onpointermove={() => {
								if (index !== active) active = index;
							}}
							onclick={() => choose(entry)}
							onkeydown={(event) => {
								if (event.key === 'Enter') choose(entry);
							}}
						>
							<span class="cmd-row-title">
								{#each segments(entry.title, terms) as part, partIndex (partIndex)}
									{#if part.hit}<mark>{part.text}</mark>{:else}{part.text}{/if}
								{/each}
							</span>
							<span class="cmd-row-meta">{entry.meta}</span>
						</div>
					{/each}
				</div>
			{/each}
		</div>
		{#if !view.rows.length}
			<p class="cmd-empty">Nothing matches</p>
		{/if}
	</div>
	<div class="cmd-foot" aria-hidden="true">
		<span><kbd>↑</kbd> <kbd>↓</kbd> move</span>
		<span><kbd>Enter</kbd> open</span>
		<span><kbd>Ctrl K</kbd> from anywhere</span>
	</div>
</dialog>

<style>
	.cmd {
		--hover: color-mix(in oklab, var(--fg) 9%, var(--surface));

		width: min(560px, calc(100% - 32px));
		max-width: none;
		max-height: min(600px, calc(100dvh - 2 * min(12vh, 120px)));
		margin: min(12vh, 120px) auto auto;
		padding: 0;
		overflow: clip;
		overscroll-behavior: contain;
		border: 1px solid var(--border-strong);
		border-radius: 16px;
		background: var(--surface);
		color: var(--fg);
		font-family: var(--serif);
		opacity: 0;
		transform: translateY(-6px);
		transition-property: opacity, transform, overlay, display;
		transition-duration: 120ms;
		transition-timing-function: var(--ease-out);
		transition-behavior: allow-discrete;
	}

	.cmd[open] {
		display: flex;
		flex-direction: column;
		opacity: 1;
		transform: none;
		transition-duration: 200ms;
	}

	@starting-style {
		.cmd[open] {
			opacity: 0;
			transform: translateY(-6px);
		}
	}

	.cmd::backdrop {
		overflow: hidden;
		overscroll-behavior: contain;
		background: rgb(0 0 0 / 0%);
		transition-property: background-color, overlay, display;
		transition-duration: 120ms;
		transition-timing-function: var(--ease-out);
		transition-behavior: allow-discrete;
	}

	.cmd[open]::backdrop {
		background: rgb(0 0 0 / 62%);
		transition-duration: 200ms;
	}

	:global(:root[data-theme='light']) .cmd[open]::backdrop {
		background: rgb(244 243 241 / 74%);
	}

	@starting-style {
		.cmd[open]::backdrop {
			background: rgb(0 0 0 / 0%);
		}
	}

	.cmd-field {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px;
		border-bottom: 1px solid var(--border);
		transition: border-color 200ms ease;
	}

	.cmd-field:focus-within {
		border-bottom-color: var(--accent);
	}

	.cmd-field svg {
		flex: none;
		width: 16px;
		height: 16px;
		color: var(--fg-muted);
	}

	.cmd-input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		color: var(--fg-strong);
		font: inherit;
		font-size: 1.125rem;
	}

	.cmd-input:focus-visible {
		outline: none;
		box-shadow: none;
	}

	.cmd-input::placeholder {
		color: var(--fg-muted);
	}

	.cmd kbd,
	.cmd-esc {
		padding: 4px 8px;
		border: 1px solid var(--border);
		border-radius: 6px;
		font-family: var(--mono);
		font-size: 0.6875rem;
		line-height: 1;
		color: var(--fg-muted);
	}

	.cmd-esc {
		position: relative;
		background: transparent;
		cursor: pointer;
		transition:
			border-color 200ms ease,
			color 200ms ease;
	}

	.cmd-esc:hover {
		border-color: var(--border-strong);
		color: var(--fg-strong);
	}

	.cmd-esc:active {
		transform: translateY(1px);
	}

	.cmd-results {
		position: relative;
		flex: 1;
		min-height: 0;
		padding: 8px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--border-strong) transparent;
	}

	.cmd-hl {
		position: absolute;
		top: 0;
		left: 8px;
		right: 8px;
		height: 40px;
		border-radius: 10px;
		background: var(--hover);
		transform: translateY(var(--hl-y, 0px));
		transition: transform 120ms var(--ease-out);
		pointer-events: none;
	}

	.cmd-hl.is-instant {
		transition: none;
	}

	.cmd-group-label {
		display: flex;
		align-items: flex-end;
		height: 30px;
		padding: 0 12px 4px;
		font-family: var(--mono);
		font-size: 0.6875rem;
		color: var(--fg-muted);
	}

	.cmd-row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		height: 40px;
		padding-inline: 12px;
		color: var(--fg);
		cursor: pointer;
	}

	.cmd-row[aria-selected='true'] {
		color: var(--fg-strong);
	}

	.cmd-row-title {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.cmd-row-title mark {
		background: none;
		color: var(--accent-strong);
	}

	.cmd-row-meta {
		flex: none;
		font-family: var(--mono);
		font-size: 0.6875rem;
		color: var(--fg-muted);
	}

	.cmd-empty {
		padding: 32px 16px;
		color: var(--fg-muted);
		text-align: center;
	}

	.cmd-foot {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
		padding: 12px 16px;
		border-top: 1px solid var(--border);
		font-size: 0.8125rem;
		color: var(--fg-muted);
	}

	.sr-only {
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

	@media (pointer: coarse) {
		.cmd-esc::after {
			content: '';
			position: absolute;
			inset: -12px;
		}

		.cmd-foot {
			display: none;
		}
	}
</style>
