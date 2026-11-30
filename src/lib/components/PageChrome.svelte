<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toggleTheme } from '#lib/theme.js';

	const showBack = $derived(page.url.pathname !== '/');
	const showToolbar = $derived(page.url.pathname !== '/singularity');
	const forceDark = $derived(page.url.pathname === '/singularity');

	let scrollY = $state(0);
	let innerWidth = $state(1440);
	let innerHeight = $state(0);

	let backStowed = $state(false);
	let toolbarStowed = $state(false);
	let lastScrollY = 0;
	let pendingHash: string | null = null;

	const showTop = $derived(scrollY >= innerHeight && innerHeight > 0);

	afterNavigate(({ from, type }) => {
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

	function onScroll() {
		const currentY = window.scrollY;
		if (innerWidth > 700 || currentY <= 120) {
			backStowed = false;
			lastScrollY = currentY;
			return;
		}
		const delta = currentY - lastScrollY;
		if (delta > 14) {
			backStowed = true;
			lastScrollY = currentY;
		} else if (delta < -10) {
			backStowed = false;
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

	function clearance() {
		void page.url.pathname;

		const target = document.querySelector('[data-toolbar-clear]');
		if (!target) {
			toolbarStowed = false;
			return;
		}

		const observer = new IntersectionObserver(([entry]) => {
			toolbarStowed = entry.isIntersecting;
		});
		observer.observe(target);

		return () => {
			observer.disconnect();
			toolbarStowed = false;
		};
	}
</script>

<svelte:window
	bind:scrollY
	bind:innerWidth
	bind:innerHeight
	onscroll={onScroll}
	onclick={onHashClick}
	onhashchange={onHashChange}
/>

{#snippet icon(d: string, className?: string)}
	<svg
		class={className}
		width="14"
		height="14"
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

{#if showBack}
	<div
		class={['pill', 'back', backStowed && scrollY > 120 && 'is-stowed']}
		data-force-dark={forceDark || undefined}
	>
		<a class="pill-item" href={resolve('/')} aria-label="Back" onclick={onBack}>
			{@render icon('M19 12H5M12 19l-7-7 7-7')}
		</a>
	</div>
{/if}

{#if showToolbar}
	<div class={['pill', 'toolbar', toolbarStowed && 'is-stowed']} {@attach clearance}>
		{#if showTop}
			<button type="button" class="pill-item" aria-label="Back to top" onclick={toTop}>
				{@render icon('M12 19V5M5 12l7-7 7 7')}
			</button>
		{/if}
		<button
			type="button"
			class="pill-item"
			aria-label="Toggle colour theme"
			onclick={toggleTheme}
		>
			{@render icon(
				'M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
				'icon-sun'
			)}
			{@render icon('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z', 'icon-moon')}
		</button>
	</div>
{/if}

<style>
	.pill {
		position: fixed;
		bottom: 16px;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 8px;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--fg);
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
		transition:
			opacity 240ms var(--ease-out),
			transform 240ms var(--ease-out),
			visibility 240ms;
	}

	.pill.is-stowed:not(:focus-within) {
		opacity: 0;
		visibility: hidden;
		transform: translateY(10px);
		pointer-events: none;
	}

	.back {
		left: 16px;
		z-index: 80;
	}

	.toolbar {
		right: 16px;
		z-index: 90;
	}

	.pill-item {
		position: relative;
		display: inline-flex;
		align-items: center;
		padding: 6px;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: transparent;
		color: inherit;
		text-decoration: none;
		cursor: pointer;
		transition:
			border-color 200ms ease,
			color 200ms ease;
	}

	.pill-item:hover,
	.pill-item:focus-visible {
		border-color: var(--border-strong);
		color: var(--accent-strong);
	}

	@media (pointer: coarse) {
		.pill-item::after {
			content: '';
			position: absolute;
			left: 50%;
			top: 50%;
			width: 44px;
			height: 44px;
			transform: translate(-50%, -50%);
		}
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
</style>
