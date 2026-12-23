<script lang="ts">
	import { onMount } from 'svelte';
	import GoldLiquid from '#lib/components/GoldLiquid.svelte';
	import { currentTheme, observeTheme } from '#lib/theme.js';

	let { avoid }: { avoid: HTMLElement | null } = $props();
	let shown = $state(false);
	let theme = $state<'dark' | 'light'>('light');

	onMount(() => {
		const sync = () => {
			theme = currentTheme();
		};
		sync();
		return observeTheme(sync);
	});

	const visible = $derived(shown && theme === 'light');

	const backdrop = () => {
		const target = avoid;
		const measure = () => {
			shown = !!target && target.getBoundingClientRect().left >= 120;
		};
		const observer = new ResizeObserver(measure);
		if (target) observer.observe(target);
		window.addEventListener('resize', measure);
		measure();
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', measure);
		};
	};
</script>

<div class={['backdrop', { shown: visible }]} aria-hidden="true" {@attach backdrop}>
	{#if visible}
		<GoldLiquid />
	{/if}
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
		display: none;
	}

	.backdrop.shown {
		display: block;
	}

	@media print {
		.backdrop {
			display: none;
		}
	}
</style>
