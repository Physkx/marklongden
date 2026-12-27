<script lang="ts">
	import OldestMachine from '#lib/components/OldestMachine.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { oldestMachineSeo } from '#lib/seo.js';
</script>

<SeoHead seo={oldestMachineSeo} />

<main>
	<h1>The Oldest Machine</h1>
	<OldestMachine />
</main>

<style>
	main {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: var(--dither-0);
	}

	h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
