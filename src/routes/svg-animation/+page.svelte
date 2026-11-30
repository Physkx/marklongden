<script lang="ts">
	import { asset } from '$app/paths';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { svgAnimationSeo } from '#lib/seo.js';

	const animationPath = asset('svg-animation/fig-hands.svg');
	let replay = $state(0);
	const animationSrc = $derived(`${animationPath}?replay=${replay}`);
</script>

<SeoHead seo={svgAnimationSeo} />

<main class="animation-page">
	<header>
		<h1>Drawing the recursion</h1>
	</header>

	<figure class="stage">
		<img
			src={animationSrc}
			alt="Two hands drawing the bare forearms from which each emerges"
			width="1200"
			height="1038"
		/>
	</figure>

	<button class="replay" type="button" onclick={() => (replay += 1)}>Replay drawing</button>
</main>

<style>
	.animation-page {
		min-height: 100svh;
		padding: clamp(2rem, 5vw, 4.5rem) clamp(1rem, 4vw, 3rem) 5rem;
		background: var(--bg);
		color: var(--fg);
	}

	.animation-page > * {
		width: min(100%, 75rem);
		margin-inline: auto;
	}

	.replay {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	header {
		margin-bottom: clamp(1.5rem, 4vw, 2.75rem);
	}

	h1 {
		margin: 0;
		font-family: var(--display);
		font-size: clamp(2.7rem, 8vw, 6.2rem);
		font-weight: 400;
		line-height: 0.92;
		letter-spacing: -0.035em;
		color: var(--fg-strong);
	}

	.stage {
		margin-block: 0;
		overflow: hidden;
		border: 1px solid var(--border-strong);
		background: #e5e5e3;
		box-shadow: 0 1.5rem 5rem rgb(0 0 0 / 0.18);
	}

	.stage img {
		display: block;
		width: 100%;
		height: auto;
	}

	.replay {
		display: block;
		width: auto;
		margin-top: 1.5rem;
		padding: 0.75rem 1rem 0.7rem;
		border: 1px solid var(--accent-soft);
		background: var(--surface);
		color: var(--accent-strong);
		cursor: pointer;
		transition:
			background-color 180ms ease,
			border-color 180ms ease,
			color 180ms ease;
	}

	.replay:hover,
	.replay:focus-visible {
		border-color: var(--accent);
		background: var(--surface-2);
		color: var(--fg-strong);
	}

</style>
