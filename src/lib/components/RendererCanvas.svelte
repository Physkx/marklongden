<script lang="ts">
	import { flushSync } from 'svelte';

	let key = $state.raw<object | null>(null);
	let canvas: HTMLCanvasElement = $state()!;

	export function create() {
		flushSync(() => {
			key = {};
		});
		return canvas;
	}

	export function clear() {
		key = null;
	}
</script>

{#if key}
	{#key key}
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
	{/key}
{/if}
