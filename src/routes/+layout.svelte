<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate, beforeNavigate, onNavigate } from '$app/navigation';
	import '../app.css';
	import type { FlowBacking } from '#lib/shaders/flow-types.js';
	import FlowBackdrop from '#lib/components/FlowBackdrop.svelte';
	import PlateGallery from '#lib/components/PlateGallery.svelte';
	import SiteDock from '#lib/components/SiteDock.svelte';
	import { homeLink } from '#lib/content/site-index.js';
	import { GalleryState, setGallery } from '#lib/gallery.svelte.js';
	import { morphNavigation } from '#lib/plate-morph.js';
	import { swipeShowsSavedPage } from '#lib/saved-page.js';
	import { endScriptRetry } from '#lib/script-retry.js';
	import { syncRouteTheme } from '#lib/theme.js';

	let { children } = $props();
	let flow = $state.raw<FlowBacking | null>(null);

	const scrollInstantly = () => {
		const { style } = document.documentElement;
		style.scrollBehavior = 'auto';
		return () => {
			setTimeout(() => style.removeProperty('scroll-behavior'), 0);
		};
	};

	onNavigate(({ type, from, to }) => {
		if (type !== 'popstate' && from?.url.pathname === to?.url.pathname) return;
		return scrollInstantly();
	});

	onNavigate(morphNavigation);

	const showSavedPageOnReturn = (nextPath: string) => {
		const leavingHome = location.pathname === homeLink.href && nextPath !== homeLink.href;
		if (location.hash && !leavingHome) return;
		if (swipeShowsSavedPage()) history.scrollRestoration = 'auto';
	};

	const leaveEntry = ({ destination, hashChange, navigationType }: NavigateEvent) => {
		if (!destination.sameDocument || !(hashChange || navigationType === 'traverse')) return;
		showSavedPageOnReturn(new URL(destination.url).pathname);
	};

	const openEntry = ({ hasUAVisualTransition }: PopStateEvent) => {
		history.scrollRestoration = 'manual';
		if (!hasUAVisualTransition || location.pathname !== page.url.pathname) return;
		const allowSmoothScroll = scrollInstantly();
		allowSmoothScroll();
	};

	beforeNavigate(({ type, to, willUnload }) => {
		if (type !== 'popstate' && to && !willUnload) showSavedPageOnReturn(to.url.pathname);
	});

	afterNavigate(() => {
		history.scrollRestoration = 'manual';
	});

	onMount(() => {
		window.navigation?.addEventListener('navigate', leaveEntry);
		return () => window.navigation?.removeEventListener('navigate', leaveEntry);
	});

	setGallery(new GalleryState());

	onMount(endScriptRetry);

	$effect(() => {
		syncRouteTheme(page.url.pathname);
	});
</script>

<svelte:window onpopstate={openEntry} />

<FlowBackdrop bind:backdrop={flow} />

{@render children()}

<SiteDock />

<PlateGallery backdrop={flow} />
