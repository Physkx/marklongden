<script lang="ts">
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import '../app.css';
	import PageChrome from '#lib/components/PageChrome.svelte';
	import PlateGallery from '#lib/components/PlateGallery.svelte';
	import { GalleryState, setGallery } from '#lib/gallery.svelte.js';
	import { syncRouteTheme } from '#lib/theme.js';

	let { children } = $props();

	onNavigate(({ type }) => {
		if (type !== 'popstate') return;
		const root = document.documentElement;
		const previous = root.style.scrollBehavior;
		root.style.scrollBehavior = 'auto';
		return () => {
			setTimeout(() => {
				root.style.scrollBehavior = previous;
			}, 0);
		};
	});

	setGallery(new GalleryState());

	$effect(() => {
		syncRouteTheme(page.url.pathname);
	});
</script>

{@render children()}

<PageChrome />

<PlateGallery />
