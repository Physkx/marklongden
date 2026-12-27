<script lang="ts">
	import { resolve } from '$app/paths';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { aeonSeo } from '#lib/seo.js';
	import type { Player } from '#lib/aeon/player.js';

	let player = $state.raw<Player | null>(null);
	let playing = $state(true);

	function mount(field: HTMLButtonElement) {
		const lifetime = new AbortController();
		const { signal } = lifetime;
		const stop = () => {
			player = null;
			lifetime.abort();
		};
		import('#lib/aeon/player.js')
			.then(({ createPlayer }) => createPlayer(field, signal, (value) => playing = value, stop))
			.then((instance) => {
				if (!signal.aborted) player = instance;
			})
			.catch((error) => {
				if (import.meta.env.DEV && !signal.aborted) console.warn('Aeon unavailable', error);
				stop();
			});
		return stop;
	}
</script>

<SeoHead seo={aeonSeo} />

<main>
	<button
		class="field"
		{@attach mount}
		disabled={!player}
		aria-label="Scatter the two streams of liquid gold"
		aria-describedby={player ? 'gestures' : undefined}
		onclick={(event) => {
			if (event.detail === 0) player?.scatter();
		}}
	>
		{#if !player}
			<span class="engraving" aria-hidden="true"></span>
		{/if}
	</button>

	<h1><span>The <em>Aeon</em> Crossing</span></h1>

	{#if player}
		<div class="controls">
			<button aria-label={playing ? 'Pause' : 'Play'} title={playing ? 'Pause' : 'Play'} onclick={() => player?.toggle()}>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					{#if playing}
						<path d="M8 5v14M16 5v14" />
					{:else}
						<path d="M7 4l12 8-12 8z" />
					{/if}
				</svg>
			</button>
			<button aria-label="Reset" title="Reset" onclick={() => player?.reset()}>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M4 5v6h6M4.3 10a8 8 0 1 1 1 7" />
				</svg>
			</button>
		</div>
		<div class="hint" id="gestures">
			<span><span class="click">Click</span><span class="tap">Tap</span> to scatter</span>
			<svg viewBox="-8 -8 16 16" aria-hidden="true"><path d="M0 -8 Q0 0 8 0 Q0 0 0 8 Q0 0 -8 0 Q0 0 0 -8" /></svg>
			<span>Hold to pull</span>
		</div>
	{:else}
		<a class="hint" href={resolve('/blog/programmers-of-the-universe') + '#s10'}>Read the essay</a>
	{/if}
</main>

<style>
	main {
		position: relative;
		isolation: isolate;
		height: 100dvh;
		overflow: hidden;
		background: var(--bg);
		color: var(--accent-strong);
	}

	button {
		border: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}

	.field,
	.field :global(canvas) {
		display: block;
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.field {
		cursor: grab;
		touch-action: none;
		-webkit-touch-callout: none;
		user-select: none;
	}

	.field:active { cursor: grabbing; }
	.field:focus-visible { box-shadow: inset 0 0 0 1px var(--accent); }
	.field:disabled { cursor: default; }

	.engraving {
		display: block;
		width: min(76vw, 125vh);
		aspect-ratio: 1200 / 513;
		margin: auto;
		background: url('/plates/fig-aeons-dark.png') center / contain no-repeat;
		image-rendering: pixelated;
	}

	:global(:root[data-theme='light']) .engraving { background-image: url('/plates/fig-aeons-light.png'); }

	h1 {
		position: absolute;
		top: 6.2%;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5em;
		color: var(--fg-strong);
		font: 400 clamp(2rem, min(4.1vw, 7.5vh), 5rem) / 1 var(--display);
		letter-spacing: -0.025em;
		pointer-events: none;
	}

	h1::before,
	h1::after {
		content: '';
		width: 1.6em;
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--accent-soft));
	}
	h1::after { transform: scaleX(-1); }
	h1 em { color: var(--accent-strong); }

	.controls {
		position: absolute;
		display: flex;
		right: 3.2vw;
		top: 6.2%;
	}

	.controls button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		color: var(--accent);
		transition: color 150ms var(--ease-out);
	}

	.controls svg {
		width: 21px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.55px;
	}

	@media (hover: hover) and (pointer: fine) {
		.controls button:hover { color: var(--fg-strong); }
	}

	.hint {
		position: absolute;
		inset-inline: 0;
		bottom: max(87px, 11%);
		display: flex;
		gap: 1.35em;
		align-items: center;
		width: max-content;
		margin-inline: auto;
		font: 400 clamp(11px, 0.86vw, 14px) / 1.4 var(--mono);
		letter-spacing: 0.09em;
		color: var(--accent);
	}

	div.hint { pointer-events: none; }
	.hint svg { width: 1.25em; fill: currentColor; }
	.tap { display: none; }
	@media (pointer: coarse) {
		.tap { display: inline; }
		.click { display: none; }
	}
	@media (max-width: 700px), (max-height: 540px) {
		.controls {
			top: auto;
			inset-inline: max(8px, calc(50% - 160px));
			bottom: 19px;
			justify-content: space-between;
			pointer-events: none;
		}
		.controls button { pointer-events: auto; }
	}
	@media (max-width: 700px) {
		h1 { font-size: clamp(1.75rem, 8vw, 2.5rem); }
		h1::after, h1::before { width: 10vw; }
	}
	@media (max-height: 540px) {
		.hint { display: none; }
		h1 { top: 4%; font-size: 1.6rem; }
	}
</style>
