<script lang="ts">
	import { goldLiquid, type GoldLiquidOptions } from '#lib/attachments/gold-liquid.svelte.js';

	type Props = Partial<GoldLiquidOptions> & { class?: string };

	let { intensity = 1, trail = 1, class: className = '' }: Props = $props();

	let ready = $state(false);

	const options = $derived<GoldLiquidOptions>({ intensity, trail });
</script>

<div
	class={['gold-liquid', className, { ready }]}
	aria-hidden="true"
	{@attach goldLiquid(
		() => options,
		() => (ready = true)
	)}
></div>

<style>
	.gold-liquid {
		position: fixed;
		inset: 0;
		z-index: 1;
		pointer-events: none;
		overflow: hidden;
		opacity: 0;
		transition: opacity 600ms ease;
	}

	.gold-liquid.ready {
		opacity: 1;
	}
</style>
