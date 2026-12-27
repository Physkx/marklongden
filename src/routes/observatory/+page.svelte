<script lang="ts">
	import { resolve } from '$app/paths';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import type { Piece } from '#lib/observatory/lenses.js';
	import { sky } from '#lib/observatory/sky.js';
	import { observatorySeo } from '#lib/seo.js';

	const pieces = [
		{ kind: 'singularity', title: 'The Singularity', href: '/singularity' },
		{ kind: 'aeon', title: 'The Aeon Crossing', href: '/aeon' },
		{ kind: 'contraction', title: 'The Contraction', href: '/contraction' },
		{ kind: 'machine', title: 'The Oldest Machine', href: '/oldest-machine' },
		{ kind: 'life', title: 'The Game of Life', href: '/game-of-life' }
	] as const;

	let playing = $state(true);

	function preview(kind: Piece) {
		return (host: HTMLElement) => {
			const lifetime = new AbortController();
			const { signal } = lifetime;
			let toggle = $state<((run: boolean) => void) | undefined>();
			$effect(() => toggle?.(playing));
			void import('#lib/observatory/lenses.js')
				.then(({ createLens }) => createLens(host, kind, signal))
				.then((start) => {
					if (!signal.aborted) toggle = start;
				})
				.catch((error) => {
					if (import.meta.env.DEV && !signal.aborted) console.warn('Preview unavailable', error);
					lifetime.abort();
				});
			return () => lifetime.abort();
		};
	}
</script>

<SeoHead seo={observatorySeo} />

<main>
	<canvas class="sky" aria-hidden="true" {@attach sky}></canvas>
	<header>
		<p class="eyebrow">The Observatory</p>
		<h1>Experiments</h1>
		<svg class="phases" viewBox="-160 -14 320 28" aria-hidden="true">
			{#each [-1, 1] as side (side)}
				<g transform="scale({side} 1)">
					<path d="M85 0h62m-48 -2 2 2-2 2-2-2z" stroke="currentColor" stroke-width=".6" />
					<path d="M70 -5a5 5 0 1 0 0 10Q64 0 70 -5M49 -6a6 6 0 0 0 0 12zM24 -7a7 7 0 1 0 0 14a4 7 0 1 0 0-14" />
					<path d="M149 0l3-2 3 2-3 2z" />
				</g>
			{/each}
			<circle r="8.5" />
		</svg>
	</header>
	<ul style:--count={pieces.length} style:--half={Math.ceil(pieces.length / 2)}>
		{#each pieces as piece (piece.kind)}
			<li>
				<a class="work" href={resolve(piece.href)}>
					<span class="instrument" aria-hidden="true">
						<span class="lens {piece.kind}" {@attach preview(piece.kind)}></span>
						<svg class="mount" viewBox="-180 -180 360 360" fill="none" stroke="currentColor">
							<circle r="149" stroke-width="1.3" />
							<circle r="153" stroke-width=".6" />
							<circle class="ticks" r="159" stroke-width="5" pathLength="360" stroke-dasharray=".21 1.79" />
							<circle r="160" stroke-width="10" pathLength="360" stroke-dasharray=".32 9.68" />
							<circle r="167" stroke-width=".65" />
							{#each [0, 90, 180, 270] as angle (angle)}
								<g transform="rotate({angle})">
									<path d="M0 -179 4 -167 0 -154 -4 -167Z" class="point" />
									<path d="M0 -179 4 -167 0 -154Z" fill="currentColor" stroke="none" />
									<circle cy="-167" r="1.6" fill="currentColor" />
								</g>
							{/each}
						</svg>
					</span>
					<h2>
						{piece.title}
						<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
							<path d="M2 14 14 2M3 2h11v11" />
						</svg>
					</h2>
				</a>
			</li>
		{/each}
	</ul>
	<button
		class="playback"
		aria-label={playing ? 'Pause animations' : 'Play animations'}
		title={playing ? 'Pause animations' : 'Play animations'}
		onclick={() => playing = !playing}
	>
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
			{#if playing}
				<path d="M8 5v14M16 5v14" />
			{:else}
				<path d="M7 4l12 8-12 8z" />
			{/if}
		</svg>
	</button>
</main>

<style>
	main {
		position: relative;
		isolation: isolate;
		display: flex;
		min-height: 100svh;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		padding: max(2.25rem, 5svh) 0 max(6rem, 13svh);
		text-align: center;
		color: var(--accent);
		background: radial-gradient(ellipse at 50% 46%, #120e09, #080705 52%, #030303 92%);
	}

	:global(:root[data-theme='light']) main {
		background: radial-gradient(ellipse at 50% 44%, #fffbef, #f6f0e5 60%, #eee6d7);
	}

	.sky {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	h1, h2 {
		font: 400 1em/1.04 var(--display);
		color: var(--fg-strong);
	}

	.eyebrow {
		margin-bottom: clamp(.35rem, 1.3svh, .95rem);
		padding-left: calc(.3em * var(--tracking-scale));
		font: 400 clamp(.69rem, .86vw, .88rem)/1.4 var(--mono);
		letter-spacing: calc(.3em * var(--tracking-scale));
		text-transform: uppercase;
	}

	h1 {
		font-size: clamp(3.7rem, min(7.25vw, 11.5svh), 7.6rem);
		letter-spacing: -0.032em;
	}

	.phases {
		display: block;
		margin: clamp(.7rem, 2.4svh, 1.8rem) auto 0;
		width: clamp(13rem, 22vw, 22rem);
		fill: currentColor;
	}

	ul {
		--across: var(--count);
		--size: min(82vw / var(--across), 46svh, 28rem);
		--pitch: calc(var(--size) * 1.16);
		width: calc(var(--pitch) * var(--across) + 1px);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		row-gap: clamp(1.25rem, 3.6svh, 2.75rem);
		margin-top: clamp(1.65rem, 6.2svh, 5.6rem);
		list-style: none;
	}

	li { width: var(--pitch); }

	a {
		color: inherit;
		text-decoration: none;
	}

	.work {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: fit-content;
		margin: auto;
		gap: clamp(.9rem, 2.7svh, 2.2rem);
	}

	.instrument {
		position: relative;
		display: block;
		width: var(--size);
		aspect-ratio: 1;
	}

	.lens {
		position: absolute;
		inset: 8.6%;
		border-radius: 50%;
		overflow: hidden;
		background: #080605 center / cover;
		box-shadow: 0 0 35px #efae4820;
		isolation: isolate;
	}

	.singularity { background-image: url('/galaxy-ngc1300.webp'); }
	.aeon { background-image: url('/plates/fig-aeons-dark.png'); }
	.contraction { background-image: url('/plates/fig-tzimtzum-dark.png'); }
	.machine { background-image: url('/plates/ouroboros-dark.png'); }
	.life { background-image: url('/plates/fig-conway-dark.png'); }

	.lens :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.machine:has(:global(canvas)) { background: #060504; }
	.machine :global(canvas) { image-rendering: pixelated; }

	.lens::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: radial-gradient(circle closest-side, transparent 58%, #03020135 86%, #030201ae);
		box-shadow: inset 0 0 18px #e2943c24;
	}

	.mount {
		position: absolute;
		display: block;
		inset: 0;
		width: 100%;
		height: 100%;
		color: var(--accent);
		opacity: .79;
	}

	.point { fill: var(--bg); }
	.ticks { opacity: .85; }

	h2 {
		position: relative;
		letter-spacing: -.021em;
		font-size: min(var(--size) * .112, 2.9rem);
		white-space: nowrap;
	}

	h2 svg {
		position: absolute;
		left: calc(100% + .23em);
		top: .2em;
		width: .43em;
		color: var(--accent);
		transition: transform 200ms var(--ease-out);
	}

	main:not(:has(.lens canvas)) .playback { display: none; }

	.playback {
		position: absolute;
		top: clamp(1rem, 4svh, 3.5rem);
		right: clamp(1rem, 3vw, 3.5rem);
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		color: inherit;
		cursor: pointer;
		border: none;
		background: transparent;
	}

	.playback svg {
		width: 34px;
		padding: 6px;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
	}

	h2, .playback {
		transition: color 200ms var(--ease-out);
	}

	.mount, .lens {
		transition: transform 460ms var(--ease-out), opacity 200ms var(--ease-out);
	}

	.work:focus-visible .mount { opacity: 1; }
	.work:focus-visible h2 { color: var(--accent-strong); }

	@media (hover: hover) and (pointer: fine) {
		.work:hover .mount { opacity: 1; transform: rotate(10deg); }
		.work:hover .lens { transform: scale(1.018); }
		.work:hover h2 svg { transform: translate(12%, -12%); }
		.work:hover h2 { color: var(--accent-strong); }
		.playback:hover { color: var(--fg-strong); }
	}

	@media (max-aspect-ratio: 5/4) {
		main { padding: max(2.25rem, 4svh) 0 6.5rem; }
		h1 { font-size: clamp(3.4rem, min(9vw, 9svh), 6.4rem); }

		ul {
			--across: var(--half);
			--size: min(84vw / var(--across), 31svh - 2.75rem, 25rem);
			margin-top: clamp(1.4rem, 3.6svh, 3.25rem);
		}

		.work { gap: clamp(.55rem, 1.3svh, 1rem); }
	}

	@media (max-width: 559px) {
		main { padding: 2.5rem 0 6.5rem; }
		h1 { font-size: clamp(2.8rem, 14.2vw, 4.6rem); }
		.phases { width: min(48vw, 15rem); }
		.playback { top: .1rem; right: .4rem; }

		ul {
			--across: 2;
			--size: clamp(33vw, (100svh - 20.5rem) / var(--half) - 2.75rem, 41vw);
			--pitch: 46vw;
			row-gap: 1.5rem;
		}

		h2 { font-size: 4.7vw; }
	}

	@media (min-aspect-ratio: 5/4) and (max-height: 670px) {
		main { padding: 3svh 0 4.7rem; }
		h1 { font-size: 10.5svh; }
		ul { --size: min(82vw / var(--across), 39svh); margin-top: 3.5svh; }
		.work { gap: 2svh; }
		.playback { top: .5rem; }
	}

	@media (min-aspect-ratio: 5/4) and (max-height: 560px) {
		.phases { display: none; }
	}

	@media print {
		.playback { display: none; }
	}
</style>
