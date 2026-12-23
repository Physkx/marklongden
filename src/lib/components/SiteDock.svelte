<script lang="ts">
	import { tick } from 'svelte';
	import { afterNavigate, onNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { plates } from '#lib/content/plates.js';
	import { elsewhere, homeLink, indexSections } from '#lib/content/site-index.js';
	import { weaveMask } from '#lib/dither.js';
	import { getGallery } from '#lib/gallery.svelte.js';
	import { swipeShowsSavedPage, untilOnScreen } from '#lib/saved-page.js';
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
	let ground: HTMLElement;
	let edge: HTMLElement;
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
			box: ground.getBoundingClientRect(),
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
		const growth = box.width - before.box.width;
		if (Math.abs(offset) > 0.5 || Math.abs(growth) > 0.5) {
			const scale = before.box.width / box.width;
			frame.animate([{ transform: `translateX(${offset}px)` }, { transform: 'none' }], timing);
			ground.animate([{ transform: `scaleX(${scale})` }, { transform: 'none' }], timing);
			edge.animate([{ transform: `translateX(${-growth}px)` }, { transform: 'none' }], timing);
		}
		if (growth > 0.5) {
			bar.animate(
				[{ clipPath: `inset(-4px ${growth}px -4px -4px)` }, { clipPath: 'inset(-4px 0px -4px -4px)' }],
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

	function warmPlates() {
		for (const plate of document.querySelectorAll<HTMLElement>('[data-plate]')) {
			const { top, bottom } = plate.getBoundingClientRect();
			if (bottom < 0 || top > window.innerHeight) continue;
			for (const theme of ['dark', 'light']) new Image().src = `/plates/${plate.dataset.plate}-${theme}.png`;
		}
	}

	function toTop() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function stopMotion() {
		for (const animation of dock.getAnimations({ subtree: true })) {
			if (!(animation instanceof CSSTransition)) animation.cancel();
		}
	}

	function finishMotion(node: HTMLElement) {
		for (const animation of node.getAnimations({ subtree: true })) animation.finish();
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
		if (viaKeyboard) {
			finishMotion(toggle);
			panel.querySelector<HTMLElement>('a')?.focus();
			return;
		}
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
	}

	async function hide(viaKeyboard: boolean) {
		if (!open || closing) return;
		if (viaKeyboard) {
			collapse();
			await tick();
			finishMotion(toggle);
			return;
		}
		closing = true;
		open = false;
		const current = getComputedStyle(frame).clipPath;
		stopMotion();
		const wipe = frame.animate(
			[{ clipPath: current === 'none' ? FULL_FRAME : current }, { clipPath: closedInset() }],
			{ duration: 220, easing: EASE_OUT }
		);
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
		const viaKeyboard = event.detail === 0;
		if (open) void hide(viaKeyboard);
		else void show(viaKeyboard);
	}

	async function onIndexLink(event: MouseEvent & { currentTarget: HTMLAnchorElement }) {
		if (!panelShown || modified(event) || !swipeShowsSavedPage()) return;
		event.preventDefault();
		const link = event.currentTarget;
		collapse();
		await tick();
		finishMotion(dock);
		await untilOnScreen();
		link.click();
	}

	function openGallery(event: MouseEvent) {
		void hide(event.detail === 0);
		gallery.open(plates[0].name, null);
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		event.preventDefault();
		toggle.focus();
		void hide(true);
	}

	function onPointerdown(event: PointerEvent) {
		if (open && event.target instanceof Node && !dock.contains(event.target)) void hide(false);
	}

	function onFocusout(event: FocusEvent) {
		const next = event.relatedTarget;
		if (open && next instanceof Node && !dock.contains(next)) void hide(true);
	}

	function weave(node: HTMLElement) {
		node.style.setProperty('--weave', weaveMask(96, 0.72));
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
		<div class="dock-ground" bind:this={ground}></div>
		<div class="dock-edge" bind:this={edge}></div>
		<div class="dock-panel" id="dock-panel" hidden={!panelShown} inert={!open} bind:this={panel} {@attach weave}>
			<div class="dock-head">
				<a
					class="dock-home"
					href={resolve(homeLink.href)}
					aria-current={pathname === homeLink.href ? 'page' : undefined}
					translate="no"
					onclick={onIndexLink}
				>{homeLink.title}</a>
			</div>
			<div class="dock-grid">
				{#each indexSections as section (section.label)}
					<div class="dock-cell">
						<p class="dock-label" id="dock-{section.label.toLowerCase()}">{section.label}</p>
						<ul aria-labelledby="dock-{section.label.toLowerCase()}">
							{#each section.items as item (item.href ?? item.title)}
								<li>
									{#if item.href}
										<a
											class="dock-item"
											href={resolve(item.href)}
											aria-current={pathname === item.href ? 'page' : undefined}
											onclick={onIndexLink}
										>
											<span class="dock-text">{item.title}</span>
										</a>
									{:else}
										<span class="dock-item">{item.title}</span>
									{/if}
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
				<ul class="dock-elsewhere" aria-label="Links">
					{#each elsewhere as link (link.href)}
						<li>
							<a href={link.href} target="_blank" rel="noopener noreferrer">
								{#if link.id === 'github'}
									<svg class="social-icon" viewBox="0 0 16 16" aria-hidden="true">
										<path
											fill="currentColor"
											d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
										/>
									</svg>
								{:else if link.id === 'linkedin'}
									<svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true">
										<path
											fill="currentColor"
											d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"
										/>
									</svg>
								{:else}
									<svg class="social-icon ita-badge" viewBox="0 0 192 192" aria-hidden="true">
										<rect width="192" height="192" fill="var(--ita-chip)" />
										<path
											class="ita-badge-strong"
											d="M13.5 56.5H27.1V137.1H13.5ZM50.4 56.5H111.4V67.8H87.3V137.1H74.1V67.8H50.4Z"
										/>
										<path
											class="ita-badge-muted"
											fill-rule="evenodd"
											d="M153.1 74.9L142.6 76.7L133.6 80.2L137.5 89.3L138.0 89.4L144.1 87.0L149.7 85.4L156.1 84.9L160.3 85.7L162.9 87.3L164.9 90.0L166.0 93.8L166.2 99.4L165.2 99.8L154.2 100.0L144.8 101.2L138.4 103.1L132.8 106.4L129.3 110.7L127.4 116.7L127.8 125.0L129.2 129.2L131.3 132.3L134.3 135.0L138.8 137.2L144.8 138.2L151.6 138.0L156.5 136.8L160.3 134.9L167.0 128.6L169.7 136.8L178.7 137.1L179.1 136.7L179.1 94.2L178.5 89.3L177.4 85.9L174.3 81.0L169.3 77.5L161.4 75.2ZM165.2 108.0L150.8 109.1L147.1 110.3L144.4 111.7L142.0 114.5L140.9 118.2L141.4 123.1L143.7 126.3L146.7 127.8L152.3 128.2L157.2 127.1L161.3 124.6L164.2 121.3L165.6 117.5L166.0 108.5Z"
										/>
									</svg>
								{/if}
								<span translate="no">{link.title}</span>
							</a>
						</li>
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
						onpointerenter={warmPlates}
						onfocus={warmPlates}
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
		--ita-chip: var(--dock-surface);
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
		isolation: isolate;
		padding: 5px;
		display: grid;
		gap: 4px;
	}

	.dock-frame::before,
	.dock-ground,
	.dock-edge {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.dock-frame::before {
		border-left: 1px solid var(--dock-rule);
	}

	.dock-ground {
		z-index: -1;
		border-block: 1px solid var(--dock-rule);
		background: var(--dock-surface);
		transform-origin: left;
	}

	.dock-edge {
		border-right: 1px solid var(--dock-rule);
	}

	.dock-frame::after,
	.dock-edge::after {
		content: '';
		position: absolute;
		width: 5px;
		height: 5px;
		background: var(--accent);
		pointer-events: none;
		z-index: 3;
	}

	.dock-frame::after {
		top: -2px;
		left: -2px;
	}

	.dock-edge::after {
		bottom: -2px;
		right: -3px;
	}

	.dock-panel {
		display: none;
		border: 1px solid var(--dock-line);
		background: var(--dock-line);
		gap: 1px;
	}

	.dock-panel:not([hidden]) {
		display: grid;
		max-height: calc(100dvh - 120px);
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--dock-rule) var(--dock-surface);
	}

	.dock-head {
		background: var(--dock-surface);
		padding: 16px 20px;
		display: flex;
		align-items: center;
	}

	.dock-head,
	.dock-gallery {
		position: relative;
		isolation: isolate;
	}

	.dock-head::before,
	.dock-gallery::before {
		content: '';
		position: absolute;
		inset: 0 0 0 auto;
		z-index: -1;
		width: 288px;
		background: var(--dither-1);
		mask: var(--weave, linear-gradient(transparent, transparent)) repeat-y;
		pointer-events: none;
	}

	.dock-gallery::before {
		mask-position: 144px 0;
		transition: mask-position 360ms steps(24);
	}

	@media (max-width: 500px) {
		.dock-head::before {
			mask-position: 174px 0;
		}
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

	.dock-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1px;
		background: var(--dock-line);
	}

	@media (max-width: 500px) {
		.dock-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.dock-cell {
		background: var(--dock-surface);
		padding: 15px 20px 17px;
		display: grid;
		align-content: start;
		gap: 8px;
	}

	.dock-label {
		font-family: var(--mono);
		font-weight: 400;
		font-size: 0.72rem;
		letter-spacing: calc(0.22em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--accent);
	}

	.dock-cell ul {
		list-style: none;
		display: grid;
		gap: 4px;
	}

	.dock-item {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 4px 0;
		width: 100%;
		border: 0;
		background: transparent;
		font-family: var(--mono);
		font-size: 0.75rem;
		line-height: 1.6;
		letter-spacing: calc(0.24em * var(--tracking-scale));
		text-transform: uppercase;
		text-wrap: balance;
		color: var(--fg-strong);
		text-align: left;
	}

	a.dock-item {
		text-decoration: none;
		cursor: pointer;
		transition: color 160ms ease;
	}

	a.dock-item:hover {
		color: var(--accent-strong);
	}

	.dock-item[aria-current='page'] {
		color: var(--accent);
	}

	.dock-text {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.dock-item[aria-current='page'] .dock-text::before {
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
		background: var(--dock-surface);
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
		background: var(--dock-hover);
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

	@media (hover: hover) and (pointer: fine) {
		.dock-gallery:hover::before {
			mask-position: 0 0;
		}

		.dock-gallery:hover :global(.gallery-arrow) {
			transform: translateX(3px);
		}
	}

	.dock-foot {
		background: var(--dock-raised);
		padding: 11px 20px;
	}

	.dock-elsewhere {
		list-style: none;
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
	}

	.dock-elsewhere a {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--fg);
		text-decoration: none;
		white-space: nowrap;
		transition: color 160ms ease;
	}

	.dock-elsewhere a:hover,
	.dock-elsewhere a:focus-visible {
		color: var(--accent-strong);
	}

	.social-icon {
		display: block;
		width: 15px;
		height: 15px;
		flex: none;
	}

	.ita-badge {
		width: 16px;
		height: 16px;
		border-radius: 1.5px;
		border: 1px solid var(--dock-line);
		transition: border-color 160ms ease;
	}

	.ita-badge-strong {
		fill: var(--ita-strong);
		transition: fill 160ms ease;
	}

	.ita-badge-muted {
		fill: var(--ita-muted);
		transition: fill 160ms ease;
	}

	.dock-elsewhere a:hover .ita-badge,
	.dock-elsewhere a:focus-visible .ita-badge {
		border-color: var(--accent);
	}

	.dock-elsewhere a:hover .ita-badge-strong,
	.dock-elsewhere a:focus-visible .ita-badge-strong {
		fill: var(--ita-muted);
	}

	.dock-elsewhere a:hover .ita-badge-muted,
	.dock-elsewhere a:focus-visible .ita-badge-muted {
		fill: var(--ita-strong);
	}

	@media (max-width: 500px) {
		.dock-foot {
			padding-inline: 16px;
		}

		.dock-elsewhere {
			gap: 8px;
		}

		.dock-elsewhere a {
			gap: 6px;
			letter-spacing: 0.1em;
		}

		.social-icon {
			width: 14px;
			height: 14px;
		}

		.ita-badge {
			width: 15px;
			height: 15px;
		}
	}

	.dock-bar-wrap {
		display: flex;
	}

	.dock-bar {
		display: inline-grid;
		grid-auto-flow: column;
		gap: 1px;
		border: 1px solid var(--dock-line);
		background: var(--dock-line);
	}

	.dock[data-open='true'] .dock-bar {
		display: flex;
		width: 100%;
		translate: none;
	}

	.dock[data-open='true'] .dock-toggle {
		flex: 1;
	}

	.dock[data-open='true'] .dock-toggle > * {
		translate: var(--shift) 0;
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
		background: var(--dock-surface);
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
		background: var(--dock-hover);
		color: var(--accent-strong);
	}

	.bar-btn:active {
		background: color-mix(in oklab, var(--accent) 12%, var(--dock-surface));
	}

	.bar-btn svg {
		width: 14px;
		height: 14px;
		flex: none;
	}

	.menu-label {
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: calc(0.22em * var(--tracking-scale));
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

	:global(:root[data-theme='light']) .dock:not([data-force-dark]) {
		--ita-chip: #efede9;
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
