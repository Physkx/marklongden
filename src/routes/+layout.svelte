<script lang="ts">
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import '../app.css';
	import CommandPalette from '#lib/components/CommandPalette.svelte';
	import PlateGallery from '#lib/components/PlateGallery.svelte';
	import SiteDock from '#lib/components/SiteDock.svelte';
	import { GalleryState, setGallery } from '#lib/gallery.svelte.js';
	import { morphNavigation } from '#lib/plate-morph.js';
	import { syncRouteTheme } from '#lib/theme.js';

	let { children } = $props();

	let palette: ReturnType<typeof CommandPalette>;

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

	onNavigate(morphNavigation);

	setGallery(new GalleryState());

	$effect(() => {
		syncRouteTheme(page.url.pathname);
	});
</script>

{@render children()}

<SiteDock onfind={() => palette.open()} />

<CommandPalette bind:this={palette} />

<PlateGallery />
