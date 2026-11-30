<script lang="ts">
	import { glitchPortrait, toneFilter } from '#lib/attachments/glitch-portrait.svelte.js';

	type Props = {
		src: string;
		width: number;
		height: number;
		class?: string;
	};

	let { src, width, height, class: className = '' }: Props = $props();

	let ready = $state(false);
</script>

<div
	class={['glitch-portrait', className]}
	style:--tone-dark={toneFilter('dark')}
	style:--tone-light={toneFilter('light')}
>
	<img
		{src}
		{width}
		{height}
		alt=""
		fetchpriority="high"
	/>
	<div
		class={['canvas-host', { ready }]}
		aria-hidden="true"
		{@attach glitchPortrait({ onReadyChange: (next) => (ready = next) })}
	></div>
</div>

<style>
	.glitch-portrait {
		position: relative;
		width: 100%;
		height: 100%;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 22%;
		filter: var(--tone-dark);
	}

	:global(:root[data-theme='light']) img {
		filter: var(--tone-light);
	}

	.canvas-host {
		position: absolute;
		inset: 0;
		overflow: hidden;
		opacity: 0;
		transition: opacity 600ms ease;
		pointer-events: none;
	}

	.canvas-host.ready {
		opacity: 1;
	}
</style>
