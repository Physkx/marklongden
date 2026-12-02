<script lang="ts">
	import { GALAXY_FIT, GREETING, createGrid, renderLayers } from '#lib/ascii.js';
	import { asciiSingularity } from '#lib/attachments/ascii.svelte.js';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { singularitySeo } from '#lib/seo.js';

	const SSR_COLS = 160;
	const SSR_ROWS = 72;

	const ssrLayers = renderLayers(createGrid(SSR_COLS, SSR_ROWS), 0);
</script>

<SeoHead seo={singularitySeo} />

<main>
	<h1 class="sr-only">Singularity</h1>
	<div class="field" data-force-dark style:--galaxy-fit={GALAXY_FIT} {@attach asciiSingularity()}>
		<div class="stack" data-ascii-stack>
			{#each ssrLayers as layer, i (i)}
				<div class="layer" style:color="var(--dither-{i + 1})" data-ascii-layer aria-hidden="true">{layer}</div>
			{/each}
		</div>
		<div class="greeting">{GREETING}</div>
	</div>
</main>

<style>
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}

	.field {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		height: 100svh;
		overflow: hidden;
		background: var(--bg);
		cursor: crosshair;
		touch-action: none;
	}

	.stack {
		position: relative;
		display: grid;
	}

	.layer {
		grid-area: 1 / 1;
		justify-self: start;
		align-self: start;
		margin: 0;
		font-family: var(--mono);
		font-size: var(--field-font, clamp(8px, 0.7vw, 12px));
		line-height: 1;
		white-space: pre;
		font-variant-ligatures: none;
		user-select: none;
		transform: translateZ(0);
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	.greeting {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		--dock-clearance: 6.75rem;
		top: min(
			calc(50% + var(--galaxy-fit) * min(50vw, 50svh) + 1.25rem),
			calc(100% - var(--dock-clearance))
		);
		font-family: var(--mono);
		font-size: clamp(11px, 1vw, 15px);
		line-height: 1;
		white-space: nowrap;
		color: var(--fg-strong);
		background: var(--bg);
		padding: 0.55rem 0.95rem 0.5rem;
		pointer-events: none;
	}
</style>
