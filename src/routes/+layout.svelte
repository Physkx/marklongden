<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import '../app.css';
	import type { FlowBacking } from '#lib/shaders/flow-types.js';
	import FlowBackdrop from '#lib/components/FlowBackdrop.svelte';
	import PlateGallery from '#lib/components/PlateGallery.svelte';
	import SiteDock from '#lib/components/SiteDock.svelte';
	import { GalleryState, setGallery } from '#lib/gallery.svelte.js';
	import { morphNavigation } from '#lib/plate-morph.js';
	import { endScriptRetry } from '#lib/script-retry.js';
	import { syncRouteTheme } from '#lib/theme.js';

	let { children } = $props();
	let flow = $state.raw<FlowBacking | null>(null);

	onNavigate(({ type, from, to }) => {
		if (type !== 'popstate' && from?.url.pathname === to?.url.pathname) return;
		const { style } = document.documentElement;
		style.scrollBehavior = 'auto';
		return () => {
			setTimeout(() => style.removeProperty('scroll-behavior'), 0);
		};
	});

	onNavigate(morphNavigation);

	setGallery(new GalleryState());

	onMount(endScriptRetry);

	$effect(() => {
		syncRouteTheme(page.url.pathname);
	});
</script>

<svelte:window onhashchange={() => (history.scrollRestoration = 'manual')} />

<FlowBackdrop bind:backdrop={flow} />

{@render children()}

<SiteDock />

<PlateGallery backdrop={flow} />
