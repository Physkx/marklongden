<script lang="ts">
	import { tick } from 'svelte';
	import { afterNavigate, onNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { plates } from '#lib/content/plates.js';
	import { elsewhere, homeLink, indexSections, sectionLabel } from '#lib/content/site-index.js';
	import { getGallery } from '#lib/gallery.svelte.js';
	import { toggleTheme } from '#lib/theme.js';

	type BarSnapshot = {
		box: DOMRect;
		items: Map<Element, DOMRect>;
	};

	let { onfind }: { onfind: () => void } = $props();

	const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
	const REACH = 64;
	const PANEL_RADIUS = 20;

	const gallery = getGallery();

	const pathname = $derived(page.url.pathname);
	const showBack = $derived(pathname !== homeLink.href);
	const showTheme = $derived(pathname !== '/singularity');
	const forceDark = $derived(pathname === '/singularity');
	const where = $derived(sectionLabel(pathname));

	let topShown = $state(false);
	let scrollStowed = $state(false);
	let clearStowed = $state(false);
	let open = $state(false);
	let panelShown = $state(false);

	const stowed = $derived(!open && (scrollStowed || clearStowed));

	let dock: HTMLElement;
	let shape: HTMLElement;
	let fill: HTMLElement;
	let panel: HTMLElement;
	let pill: HTMLElement;
	let toggle: HTMLButtonElement;

	let closing = false;
	let lastScrollY = 0;
	let pendingHash: string | null = null;
	let navigationSnapshot: BarSnapshot | null = null;

	const inset = (inner: DOMRect, outer: DOMRect, radius: number, pad = 0): string =>
		`inset(${inner.top - outer.top + pad}px ${outer.right - inner.right + REACH + pad}px ${outer.bottom - inner.bottom + pad}px ${inner.left - outer.left + REACH + pad}px round ${radius - pad}px)`;

	const fullPanel = (pad = 0): string =>
		`inset(${pad}px ${REACH + pad}px ${pad}px ${REACH + pad}px round ${PANEL_RADIUS - pad}px)`;

	onNavigate(() => {
		navigationSnapshot = panelShown ? null : measureBar();
		collapse();
	});

	afterNavigate(({ from, type }) => {
		if (navigationSnapshot) settle(navigationSnapshot);
		navigationSnapshot = null;
		updateTop();
		if (type === 'popstate') return;
		const canGoBack = from !== null || (sameOriginReferrer() && history.length > 1);
		replaceState(location.href, { ...page.state, canGoBack: page.state.canGoBack ?? canGoBack });
	});

	function sameOriginReferrer(): boolean {
		try {
			return Boolean(document.referrer) && new URL(document.referrer).origin === location.origin;
		} catch {
			return false;
		}
	}

	function modified(event: MouseEvent) {
		return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
	}

	function measureBar(): BarSnapshot | null {
		if (!pill) return null;
		return {
			box: pill.getBoundingClientRect(),
			items: new Map(Array.from(pill.children, (child) => [child, child.getBoundingClientRect()]))
		};
	}

	function settle(before: BarSnapshot) {
		if (panelShown || !pill) return;
		const box = pill.getBoundingClientRect();
		const frame = dock.getBoundingClientRect();
		const timing = { duration: 220, easing: EASE_OUT };
		if (Math.abs(before.box.left - box.left) > 0.5 || Math.abs(before.box.width - box.width) > 0.5) {
			shape.animate([{ clipPath: inset(before.box, frame, 999) }, { clipPath: inset(box, frame, 999) }], timing);
			fill.animate(
				[{ clipPath: inset(before.box, frame, 999, 1) }, { clipPath: inset(box, frame, 999, 1) }],
				timing
			);
		}
		for (const child of pill.children) {
			const old = before.items.get(child);
			const now = child.getBoundingClientRect();
			if (!old) {
				child.animate([{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'none' }], timing);
			} else if (Math.abs(old.left - now.left) > 0.5) {
				child.animate([{ transform: `translateX(${old.left - now.left}px)` }, { transform: 'none' }], timing);
			}
		}
	}

	async function reshape(change: () => void) {
		const before = panelShown ? null : measureBar();
		change();
		if (!before) return;
		await tick();
		settle(before);
	}

	function updateTop() {
		const next = window.innerHeight > 0 && window.scrollY >= window.innerHeight;
		if (next !== topShown) void reshape(() => (topShown = next));
	}

	function onScroll() {
		const currentY = window.scrollY;
		updateTop();
		if (window.innerWidth > 700 || currentY <= 120) {
			scrollStowed = false;
			lastScrollY = currentY;
			return;
		}
		const delta = currentY - lastScrollY;
		if (delta > 14) {
			scrollStowed = true;
			lastScrollY = currentY;
		} else if (delta < -10) {
			scrollStowed = false;
			lastScrollY = currentY;
		}
	}

	function onHashClick(event: MouseEvent) {
		pendingHash = null;
		if (event.defaultPrevented || modified(event)) return;
		const link = event.target instanceof Element ? event.target.closest('a') : null;
		if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
		const url = new URL(link.href);
		if (
			url.origin === location.origin &&
			url.pathname === location.pathname &&
			url.search === location.search &&
			url.hash !== location.hash &&
			url.href.includes('#')
		) {
			pendingHash = url.href;
		}
	}

	function onHashChange() {
		if (pendingHash === location.href) {
			const href = pendingHash;
			setTimeout(() => {
				if (location.href === href) {
					void replaceState(href, { ...page.state, canGoBack: true });
				}
			}, 0);
		}
		pendingHash = null;
	}

	function onBack(event: MouseEvent) {
		if (modified(event) || !page.state.canGoBack) return;
		event.preventDefault();
		history.back();
	}

	function toTop() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function stopMotion() {
		for (const element of [shape, fill, ...panel.children]) {
			for (const animation of element.getAnimations()) animation.cancel();
		}
	}

	async function show(viaKeyboard: boolean) {
		if (open || closing) return;
		const first = pill.getBoundingClientRect();
		open = true;
		panelShown = true;
		await tick();
		const last = dock.getBoundingClientRect();
		const radius = first.height / 2;
		const timing = { duration: 420, easing: EASE_OUT };
		shape.animate([{ clipPath: inset(first, last, radius) }, { clipPath: fullPanel() }], timing);
		fill.animate([{ clipPath: inset(first, last, radius, 1) }, { clipPath: fullPanel(1) }], timing);
		Array.from(panel.children).forEach((group, index) =>
			group.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
				duration: 280,
				delay: 110 + index * 35,
				easing: EASE_OUT,
				fill: 'backwards'
			})
		);
		if (viaKeyboard) panel.querySelector<HTMLElement>('a, button')?.focus();
	}

	async function hide(restoreFocus: boolean) {
		if (!open || closing) return;
		closing = true;
		open = false;
		const from = dock.getBoundingClientRect();
		const to = pill.getBoundingClientRect();
		const radius = to.height / 2;
		const timing = { duration: 280, easing: EASE_OUT, fill: 'forwards' as const };
		for (const group of panel.children) {
			group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: EASE_OUT, fill: 'forwards' });
		}
		const wipe = shape.animate([{ clipPath: fullPanel() }, { clipPath: inset(to, from, radius) }], timing);
		fill.animate([{ clipPath: fullPanel(1) }, { clipPath: inset(to, from, radius, 1) }], timing);
		if (restoreFocus) toggle.focus();
		await wipe.finished.catch(() => {});
		panelShown = false;
		await tick();
		stopMotion();
		closing = false;
	}

	function collapse() {
		if (!panelShown) return;
		stopMotion();
		open = false;
		panelShown = false;
		closing = false;
	}

	function onToggle(event: MouseEvent) {
		if (open) void hide(false);
		else void show(event.detail === 0);
	}

	function find() {
		void hide(false);
		onfind();
	}

	function openGallery() {
		void hide(false);
		gallery.open(plates[0].name, null);
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		event.preventDefault();
		void hide(dock.contains(document.activeElement));
	}

	function onPointerdown(event: PointerEvent) {
		if (open && event.target instanceof Node && !dock.contains(event.target)) void hide(false);
	}

	function onFocusout(event: FocusEvent) {
		const next = event.relatedTarget;
		if (open && next instanceof Node && !dock.contains(next)) void hide(false);
	}

	function clearance() {
		void page.url.pathname;

		const target = document.querySelector('[data-dock-clear]');
		if (!target) {
			clearStowed = false;
			return;
		}

		const observer = new IntersectionObserver(([entry]) => {
			clearStowed = entry.isIntersecting;
		});
		observer.observe(target);

		return () => {
			observer.disconnect();
			clearStowed = false;
		};
	}
</script>

<svelte:window
	onscroll={onScroll}
	onclick={onHashClick}
	onhashchange={onHashChange}
	onkeydown={onKeydown}
/>

<svelte:document onpointerdown={onPointerdown} />

{#snippet icon(d: string, className?: string)}
	<svg
		class={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path {d} />
	</svg>
{/snippet}

<nav
	class={['dock', stowed && 'is-stowed', topShown && 'has-top']}
	aria-label="Site"
	data-open={panelShown}
	data-force-dark={forceDark || undefined}
	bind:this={dock}
	onfocusout={onFocusout}
	{@attach clearance}
>
	<div class="dock-shape" aria-hidden="true" bind:this={shape}></div>
	<div class="dock-fill" aria-hidden="true" bind:this={fill}></div>
	<div class="dock-panel" id="dock-panel" hidden={!panelShown} bind:this={panel}>
		<a
			class="dock-home"
			href={resolve(homeLink.href)}
			aria-current={pathname === homeLink.href ? 'page' : undefined}>{homeLink.title}</a
		>
		{#each indexSections as section (section.label)}
			<div class="dock-group">
				<p class="dock-label" id="dock-{section.label.toLowerCase()}">{section.label}</p>
				<ul aria-labelledby="dock-{section.label.toLowerCase()}">
					{#each section.links as link (link.href)}
						<li>
							<a
								class="dock-link"
								href={resolve(link.href)}
								aria-current={pathname === link.href ? 'page' : undefined}
							>
								<span class="dock-text">{link.title}</span>
								{#if link.meta}<span class="dock-meta">{link.meta}</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
		<div class="dock-group">
			<p class="dock-label" id="dock-gallery">Gallery</p>
			<ul aria-labelledby="dock-gallery">
				<li>
					<button class="dock-link" type="button" onclick={openGallery}>
						<span class="dock-text">Open the gallery</span>
						<span class="dock-meta">{plates.length} plates</span>
					</button>
				</li>
			</ul>
		</div>
		<div class="dock-group dock-group-wide">
			<p class="dock-label" id="dock-elsewhere">Elsewhere</p>
			<ul aria-labelledby="dock-elsewhere">
				{#each elsewhere as link (link.href)}
					<li>
						<a class="dock-link" href={link.href} target="_blank" rel="noopener noreferrer">
							<span class="dock-text">{link.title}</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</div>
	<div class="dock-bar">
		<div class="dock-pill" bind:this={pill}>
			{#if showBack}
				<a class="pill-btn pill-icon" href={resolve('/')} aria-label="Back" onclick={onBack}>
					{@render icon('M19 12H5M12 19l-7-7 7-7')}
				</a>
			{/if}
			<button
				class="pill-btn dock-toggle"
				type="button"
				aria-expanded={open}
				aria-controls="dock-panel"
				bind:this={toggle}
				onclick={onToggle}
			>
				<span class="sr-only">Site index: </span>
				<span class="dock-where">{where}</span>
				<svg
					class="chev"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M4 10l4-4 4 4" />
				</svg>
			</button>
			<button
				class="pill-btn dock-find"
				type="button"
				aria-label="Find"
				aria-haspopup="dialog"
				aria-keyshortcuts="/ Control+K Meta+K"
				onclick={find}
			>
				{@render icon('M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35')}
				<span class="find-label" aria-hidden="true">Find</span>
				<kbd aria-hidden="true">/</kbd>
			</button>
			{#if showTheme}
				<button
					class="pill-btn pill-icon"
					type="button"
					aria-label="Toggle colour theme"
					onclick={toggleTheme}
				>
					{@render icon(
						'M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
						'icon-sun'
					)}
					{@render icon('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z', 'icon-moon')}
				</button>
			{/if}
			{#if topShown}
				<button class="pill-btn pill-icon" type="button" aria-label="Back to top" onclick={toTop}>
					{@render icon('M12 19V5M5 12l7-7 7 7')}
				</button>
			{/if}
		</div>
	</div>
</nav>

<style>
	.dock {
		--dock-r: 999px;
		--hover: color-mix(in oklab, var(--fg) 9%, var(--surface));
		--pill-size: 36px;
		--pill-gap: 4px;
		--shift: 0px;

		position: fixed;
		inset-inline: 0;
		bottom: 16px;
		z-index: 90;
		display: flex;
		flex-direction: column;
		width: max-content;
		max-width: calc(100% - 24px);
		margin-inline: auto;
		translate: var(--shift) 0;
		color: var(--fg);
		font-family: var(--serif);
		filter: drop-shadow(0 4px 12px rgb(0 0 0 / 0.25));
		view-transition-name: site-dock;
		transition:
			opacity 240ms var(--ease-out),
			transform 240ms var(--ease-out),
			visibility 240ms;
	}

	.dock[data-open='true'] {
		--dock-r: 20px;

		width: min(560px, calc(100% - 24px));
		translate: none;
	}

	.dock[data-open='true'] .dock-pill {
		translate: var(--shift) 0;
	}

	@media (min-width: 360px) {
		.dock.has-top {
			--shift: calc((var(--pill-size) + var(--pill-gap)) / 2);
		}
	}

	.dock.is-stowed:not(:focus-within) {
		opacity: 0;
		visibility: hidden;
		transform: translateY(10px);
		pointer-events: none;
	}

	.dock-shape,
	.dock-fill {
		position: absolute;
		inset: 0 -64px;
		pointer-events: none;
	}

	.dock-shape {
		background: var(--border-strong);
		clip-path: inset(0 64px round var(--dock-r));
	}

	.dock-fill {
		background: var(--surface);
		clip-path: inset(1px 65px round calc(var(--dock-r) - 1px));
	}

	.dock-panel {
		position: relative;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px 24px;
		max-height: calc(100dvh - 120px);
		padding: 24px 24px 8px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
	}

	.dock-panel:not([hidden]) {
		display: grid;
	}

	.dock-home {
		grid-column: 1 / -1;
		justify-self: start;
		font-family: var(--display);
		font-size: 1.75rem;
		font-weight: 500;
		line-height: 1.1;
		color: var(--fg-strong);
		text-decoration: none;
		transition: color 200ms ease;
	}

	.dock-home:hover,
	.dock-home[aria-current='page'] {
		color: var(--accent-strong);
	}

	.dock-label {
		margin-bottom: 4px;
		font-family: var(--mono);
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--fg-muted);
	}

	.dock-group ul {
		display: grid;
		gap: 2px;
		list-style: none;
	}

	.dock-group-wide {
		grid-column: 1 / -1;
	}

	.dock-group-wide ul {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
	}

	.dock-link {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		margin-inline: -12px;
		padding: 4px 12px;
		border-radius: 10px;
		font-size: 1.0625rem;
		line-height: 1.3;
		color: var(--fg-strong);
		text-decoration: none;
		transition:
			background-color 200ms ease,
			color 200ms ease;
	}

	button.dock-link {
		width: calc(100% + 24px);
		border: 0;
		background: transparent;
		font: inherit;
		font-size: 1.0625rem;
		text-align: left;
		cursor: pointer;
	}

	.dock-link:hover {
		background: var(--hover);
		color: var(--accent-strong);
	}

	.dock-link[aria-current='page'] {
		color: var(--accent);
	}

	.dock-link[aria-current='page'] .dock-text {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
	}

	.dock-meta {
		flex: none;
		font-family: var(--mono);
		font-size: 0.6875rem;
		color: var(--fg-muted);
	}

	.dock-bar {
		position: relative;
		display: flex;
		justify-content: center;
	}

	.dock-pill {
		display: inline-flex;
		align-items: center;
		gap: var(--pill-gap);
		padding: 4px;
	}

	.pill-btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-width: var(--pill-size);
		height: var(--pill-size);
		padding-inline: 12px;
		border: 1px solid transparent;
		border-radius: 999px;
		background: transparent;
		color: var(--fg);
		font: inherit;
		font-size: 0.9375rem;
		line-height: 1;
		white-space: nowrap;
		text-decoration: none;
		cursor: pointer;
		transition:
			border-color 200ms ease,
			color 200ms ease,
			transform 120ms var(--ease-out);
	}

	.pill-icon {
		width: var(--pill-size);
		padding-inline: 0;
	}

	.pill-btn:hover {
		border-color: var(--border-strong);
		color: var(--accent-strong);
	}

	.pill-btn:active {
		transform: translateY(1px);
	}

	.pill-btn svg {
		flex: none;
		width: 15px;
		height: 15px;
	}

	.dock-where {
		color: var(--fg-strong);
	}

	.dock-toggle .chev {
		width: 12px;
		height: 12px;
		transition: transform 220ms var(--ease-out);
	}

	.dock[data-open='true'] .dock-toggle .chev {
		transform: rotate(180deg);
	}

	.dock kbd {
		padding: 3px 6px;
		border: 1px solid var(--border);
		border-radius: 6px;
		font-family: var(--mono);
		font-size: 0.6875rem;
		line-height: 1;
		color: var(--fg-muted);
	}

	.icon-moon {
		display: none;
	}

	:global(:root[data-theme='light']) .icon-sun {
		display: none;
	}

	:global(:root[data-theme='light']) .icon-moon {
		display: inline;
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

	@media (max-width: 480px) {
		.dock-panel {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 420px) {
		.find-label {
			display: none;
		}

		.dock-find {
			width: var(--pill-size);
			padding-inline: 0;
		}
	}

	@media (pointer: coarse) {
		.dock kbd {
			display: none;
		}

		.pill-btn::after {
			content: '';
			position: absolute;
			inset: -4px;
		}
	}

	@media print {
		.dock {
			display: none;
		}
	}
</style>
