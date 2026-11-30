<script lang="ts">
	import { GALAXY_SRC, ditherGalaxy } from '#lib/attachments/dither.svelte.js';

	type Props = {
		scrollProgress?: number;
		class?: string;
	};

	let { scrollProgress = 0, class: className = '' }: Props = $props();

	let ready = $state(false);
</script>

<div
	class={['dither', className, { ready }]}
	style:background-image="url({GALAXY_SRC})"
	aria-hidden="true"
	{@attach ditherGalaxy(
		() => scrollProgress,
		(next) => (ready = next)
	)}
></div>

<style>
	.dither {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background-color: var(--bg);
		background-size: cover;
		background-position: center;
		opacity: 0.45;
		transition: opacity 600ms ease;
	}

	.dither.ready {
		opacity: 1;
	}

	.dither :global(canvas) {
		opacity: 0;
		transition: opacity 600ms ease;
	}

	.dither.ready :global(canvas) {
		opacity: 1;
	}
</style>
