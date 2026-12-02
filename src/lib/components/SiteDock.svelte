<script lang="ts">
	import { tick } from 'svelte';
	import { afterNavigate, onNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { plates } from '#lib/content/plates.js';
	import { elsewhere, homeLink, indexSections } from '#lib/content/site-index.js';
	import { getGallery } from '#lib/gallery.svelte.js';
	import { toggleTheme } from '#lib/theme.js';

	type BarSnapshot = {
		box: DOMRect;
		items: Map<Element, DOMRect>;
	};

	const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
	const FULL_FRAME = 'inset(-4px -4px -4px -4px)';

	const gallery = getGallery();

	const pathname = $derived(page.url.pathname);
	const showBack = $derived(pathname !== homeLink.href);
	const showTheme = $derived(pathname !== '/singularity');
	const forceDark = $derived(pathname === '/singularity');

	let topShown = $state(false);
	let scrollStowed = $state(false);
	let clearStowed = $state(false);
	let open = $state(false);
	let panelShown = $state(false);

	const stowed = $derived(!panelShown && (scrollStowed || clearStowed));

	let dock: HTMLElement;
	let frame: HTMLElement;
	let panel: HTMLElement;
	let bar: HTMLElement;
	let toggle: HTMLButtonElement;

	let closing = false;
	let lastScrollY = 0;
	let pendingHash: string | null = null;
	let navigationSnapshot: BarSnapshot | null = null;
	let closedBox = { width: 0, height: 0, shift: 0 };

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
		if (!bar) return null;
		return {
			box: frame.getBoundingClientRect(),
			items: new Map(Array.from(bar.children, (child) => [child, child.getBoundingClientRect()]))
		};
	}

	function settle(before: BarSnapshot) {
		if (panelShown || !bar) return;
		stopMotion();
		const box = frame.getBoundingClientRect();
		const offset = before.box.left - box.left;
		const timing = { duration: 200, easing: EASE_OUT };
		for (const child of bar.children) {
			const old = before.items.get(child);
			const now = child.getBoundingClientRect();
			if (!old) {
				child.animate([{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'none' }], timing);
			} else if (Math.abs(old.left - now.left - offset) > 0.5) {
				child.animate(
					[{ transform: `translateX(${old.left - now.left - offset}px)` }, { transform: 'none' }],
					timing
				);
			}
		}
		if (Math.abs(offset) > 0.5 || Math.abs(before.box.width - box.width) > 0.5) {
			const width = `${box.width}px`;
			dock.animate([{ width }, { width }], timing);
			frame.animate(
				[
					{ width: `${before.box.width}px`, transform: `translateX(${offset}px)` },
					{ width, transform: 'none' }
				],
				timing
			);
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
		for (const animation of dock.getAnimations({ subtree: true })) {
			if (!(animation instanceof CSSTransition)) animation.cancel();
		}
	}

	function rectInset(inner: DOMRect, outer: DOMRect) {
		return `inset(${Math.max(0, inner.top - outer.top)}px ${Math.max(0, outer.right - inner.right)}px ${Math.max(0, outer.bottom - inner.bottom)}px ${Math.max(0, inner.left - outer.left)}px)`;
	}

	function closedInset() {
		const outer = frame.getBoundingClientRect();
		if (!closedBox.width) return rectInset(bar.getBoundingClientRect(), outer);
		const centre = outer.left + outer.width / 2 + closedBox.shift;
		const left = Math.max(0, centre - closedBox.width / 2 - outer.left);
		const right = Math.max(0, outer.right - (centre + closedBox.width / 2));
		const top = Math.max(0, outer.height - closedBox.height);
		return `inset(${top}px ${right}px 0px ${left}px)`;
	}

	async function show(viaKeyboard: boolean) {
		if (open || closing) return;
		stopMotion();
		const first = frame.getBoundingClientRect();
		open = true;
		panelShown = true;
		await tick();
		const last = frame.getBoundingClientRect();
		closedBox = {
			width: first.width,
			height: first.height,
			shift: first.left + first.width / 2 - (last.left + last.width / 2)
		};
		frame.animate([{ clipPath: rectInset(first, last) }, { clipPath: FULL_FRAME }], {
			duration: 340,
			easing: EASE_OUT
		});
		panel.querySelectorAll('.dock-head, .dock-cell, .dock-gallery, .dock-foot').forEach((group, index) =>
			group.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], {
				duration: 240,
				delay: 70 + index * 25,
				easing: EASE_OUT,
				fill: 'backwards'
			})
		);
		if (viaKeyboard) panel.querySelector<HTMLElement>('a')?.focus();
	}

	function hide(restoreFocus: boolean) {
		if (!open || closing) return;
		closing = true;
		open = false;
		const current = getComputedStyle(frame).clipPath;
		stopMotion();
		const wipe = frame.animate(
			[{ clipPath: current === 'none' ? FULL_FRAME : current }, { clipPath: closedInset() }],
			{ duration: 220, easing: EASE_OUT }
		);
		if (restoreFocus) toggle.focus();
		void wipe.finished.then(collapse, collapse);
	}

	function collapse() {
		if (!panelShown) return;
		stopMotion();
		open = false;
		panelShown = false;
		closing = false;
	}

	function onToggle(event: MouseEvent) {
		if (open) hide(false);
		else void show(event.detail === 0);
	}

	function openGallery() {
		hide(false);
		gallery.open(plates[0].name, null);
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		event.preventDefault();
		hide(true);
	}

	function onPointerdown(event: PointerEvent) {
		if (open && event.target instanceof Node && !dock.contains(event.target)) hide(false);
	}

	function onFocusout(event: FocusEvent) {
		const next = event.relatedTarget;
		if (open && next instanceof Node && !dock.contains(next)) hide(false);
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
		stroke-width="1.5"
		stroke-linecap="square"
		stroke-linejoin="miter"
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
	<div class="dock-frame" bind:this={frame}>
		<div class="dock-panel" id="dock-panel" hidden={!panelShown} inert={!open} bind:this={panel}>
			<div class="dock-head">
				<a
					class="dock-home"
					href={resolve(homeLink.href)}
					aria-current={pathname === homeLink.href ? 'page' : undefined}
				>{homeLink.title}</a>
				<span class="dither-ramp" aria-hidden="true">
					{#each [1, 2, 3, 4] as step (step)}
						<i style:background={`var(--dither-${step})`}></i>
					{/each}
				</span>
			</div>
			<div class="dock-grid">
				{#each indexSections as section (section.label)}
					<div class="dock-cell">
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
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
			<button class="dock-gallery" type="button" onclick={openGallery}>
				<span class="dock-label">Gallery</span>
				{@render icon('M5 12h14M13 6l6 6-6 6', 'gallery-arrow')}
			</button>
			<div class="dock-foot">
				<p class="dock-foot-label" id="dock-elsewhere">Elsewhere</p>
				<ul class="dock-elsewhere" aria-labelledby="dock-elsewhere">
					{#each elsewhere as link (link.href)}
						<li><a href={link.href} target="_blank" rel="noopener noreferrer">{link.title}</a></li>
					{/each}
				</ul>
			</div>
		</div>
		<div class="dock-bar-wrap">
			<div class="dock-bar" bind:this={bar}>
				{#if showBack}
					<a class="bar-btn bar-icon" href={resolve('/')} aria-label="Back" onclick={onBack}>
						{@render icon('M19 12H6M11 7l-5 5 5 5')}
					</a>
				{/if}
				<button
					class="bar-btn dock-toggle"
					type="button"
					aria-expanded={open}
					aria-controls="dock-panel"
					bind:this={toggle}
					onclick={onToggle}
				>
					<svg
						class="burger"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="square"
						aria-hidden="true"
					>
						<path d="M2 3.5h12" />
						<path d="M2 8h12" />
						<path d="M2 12.5h12" />
					</svg>
					<span class="menu-label">Menu</span>
				</button>
				{#if showTheme}
					<button
						class="bar-btn bar-icon"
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
					<button class="bar-btn bar-icon" type="button" aria-label="Back to top" onclick={toTop}>
						{@render icon('M12 19V6M7 11l5-5 5 5')}
					</button>
				{/if}
			</div>
		</div>
	</div>
</nav>

<style>
	.dock {
		--cell-size: 38px;
		--shift: 0px;
		position: fixed;
		inset-inline: 0;
		bottom: 16px;
		z-index: 90;
		width: max-content;
		max-width: calc(100% - 24px);
		margin-inline: auto;
		translate: var(--shift) 0;
		color: var(--fg);
		font-family: var(--serif);
		view-transition-name: site-dock;
		transition: opacity 240ms var(--ease-out), transform 240ms var(--ease-out), visibility 240ms;
	}

	.dock.is-stowed:not(:focus-within) {
		opacity: 0;
		visibility: hidden;
		transform: translateY(10px);
		pointer-events: none;
	}

	@media (min-width: 360px) {
		.dock.has-top {
			--shift: calc((var(--cell-size) + 1px) / 2);
		}
	}

	.dock[data-open='true'] {
		width: min(568px, calc(100% - 24px));
		translate: none;
	}

	.dock-frame {
		position: relative;
		border: 1px solid var(--border-strong);
		background: var(--surface);
		padding: 4px;
		display: grid;
		gap: 4px;
	}

	.dock-frame::before,
	.dock-frame::after {
		content: '';
		position: absolute;
		width: 5px;
		height: 5px;
		background: var(--accent);
		pointer-events: none;
		z-index: 3;
	}

	.dock-frame::before {
		top: -3px;
		left: -3px;
	}

	.dock-frame::after {
		bottom: -3px;
		right: -3px;
	}

	.dock-panel {
		display: none;
		border: 1px solid var(--border);
		background: var(--border);
		gap: 1px;
	}

	.dock-panel:not([hidden]) {
		display: grid;
		max-height: calc(100dvh - 120px);
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--border-strong) var(--surface);
	}

	.dock-head {
		background: var(--surface);
		padding: 16px 20px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.dock-home {
		font-family: var(--display);
		font-weight: 300;
		font-size: 1.65rem;
		line-height: 1;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--fg-strong);
		text-decoration: none;
		transition: color 180ms ease;
	}

	.dock-home:hover {
		color: var(--accent-strong);
	}

	.dock-home[aria-current='page'] {
		color: var(--accent);
	}

	.dither-ramp {
		display: inline-grid;
		grid-auto-flow: column;
		gap: 2px;
	}

	.dither-ramp i {
		display: block;
		width: 7px;
		height: 7px;
	}

	.dock-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1px;
		background: var(--border);
	}

	@media (max-width: 500px) {
		.dock-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.dock-cell {
		background: var(--surface);
		padding: 15px 20px 17px;
		display: grid;
		align-content: start;
		gap: 8px;
	}

	.dock-label {
		font-family: var(--mono);
		font-weight: 400;
		font-size: 0.72rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.dock-cell ul {
		list-style: none;
		display: grid;
		gap: 4px;
	}

	.dock-link {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 4px 0;
		width: 100%;
		border: 0;
		background: transparent;
		font-family: var(--serif);
		font-size: 1.04rem;
		line-height: 1.32;
		color: var(--fg-strong);
		text-align: left;
		text-decoration: none;
		cursor: pointer;
		transition: color 160ms ease;
	}

	.dock-link:hover {
		color: var(--accent-strong);
	}

	.dock-link[aria-current='page'] {
		color: var(--accent);
	}

	.dock-text {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.dock-link[aria-current='page'] .dock-text::before {
		content: '';
		flex: none;
		width: 5px;
		height: 5px;
		background: var(--accent);
	}

	.dock-gallery {
		width: 100%;
		border: 0;
		border-radius: 0;
		background: var(--surface);
		padding: 13px 20px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		color: var(--fg);
		cursor: pointer;
		transition: background-color 160ms ease, color 160ms ease;
	}

	.dock-gallery:hover {
		background: var(--surface-2);
		color: var(--accent-strong);
	}

	.dock-gallery:hover .dock-label {
		color: var(--accent-strong);
	}

	.dock-gallery :global(.gallery-arrow) {
		width: 15px;
		height: 15px;
		flex: none;
		transition: transform 180ms var(--ease-out);
	}

	.dock-gallery:hover :global(.gallery-arrow) {
		transform: translateX(3px);
	}

	.dock-foot {
		background: var(--surface-2);
		padding: 11px 20px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 18px;
	}

	.dock-foot-label {
		font-family: var(--mono);
		font-weight: 400;
		font-size: 0.72rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.dock-elsewhere {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
	}

	.dock-elsewhere a {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--fg);
		text-decoration: none;
		transition: color 160ms ease;
	}

	.dock-elsewhere a:hover {
		color: var(--accent-strong);
	}

	.dock-bar-wrap {
		display: flex;
	}

	.dock-bar {
		display: inline-grid;
		grid-auto-flow: column;
		gap: 1px;
		border: 1px solid var(--border);
		background: var(--border);
	}

	.dock[data-open='true'] .dock-bar {
		display: flex;
		width: 100%;
		translate: none;
	}

	.dock[data-open='true'] .dock-toggle {
		flex: 1;
	}

	.bar-btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		height: var(--cell-size);
		min-width: var(--cell-size);
		padding-inline: 14px;
		border: 0;
		border-radius: 0;
		background: var(--surface);
		color: var(--fg-strong);
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		transition: background-color 160ms ease, color 160ms ease;
	}

	.bar-icon {
		width: var(--cell-size);
		padding-inline: 0;
		color: var(--fg);
	}

	.bar-btn:hover {
		background: var(--surface-2);
		color: var(--accent-strong);
	}

	.bar-btn:active {
		background: color-mix(in oklab, var(--accent) 12%, var(--surface));
	}

	.bar-btn svg {
		width: 14px;
		height: 14px;
		flex: none;
	}

	.menu-label {
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
	}

	.burger {
		color: var(--accent);
	}

	.burger path {
		transform-box: fill-box;
		transform-origin: center;
		transition: transform 220ms var(--ease-out), opacity 220ms var(--ease-out);
	}

	.dock-toggle[aria-expanded='true'] .burger path:first-child {
		transform: translateY(4.5px) rotate(45deg);
	}

	.dock-toggle[aria-expanded='true'] .burger path:nth-child(2) {
		opacity: 0;
	}

	.dock-toggle[aria-expanded='true'] .burger path:last-child {
		transform: translateY(-4.5px) rotate(-45deg);
	}

	.icon-moon {
		display: none;
	}

	:global(:root[data-theme='light']) .dock:not([data-force-dark]) .icon-sun {
		display: none;
	}

	:global(:root[data-theme='light']) .dock:not([data-force-dark]) .icon-moon {
		display: inline;
	}

	@media (pointer: coarse) {
		.bar-btn::after {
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
