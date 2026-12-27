<script lang="ts">
	import { resolve } from '$app/paths';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { programmersOfTheUniverse as essay } from '#lib/content/essays.js';
	import type { Piece } from '#lib/observatory/lenses.js';
	import { sky } from '#lib/observatory/sky.js';
	import { observatorySeo } from '#lib/seo.js';

	const pieces = [
		{ kind: 'singularity', title: 'The Singularity', href: '/singularity', chapter: 's6' },
		{ kind: 'aeon', title: 'The Aeon Crossing', href: '/aeon', chapter: 's10' },
		{ kind: 'life', title: 'The Game of Life', href: '/game-of-life', chapter: 's4' }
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
		<h1><em>The</em> Observatory</h1>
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
	<ul>
		{#each pieces as piece (piece.kind)}
			{@const section = essay.sections.find(({ id }) => id === piece.chapter)!}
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
				<a
					class="reading"
					href={resolve(essay.href) + '#' + section.id}
					aria-label="Read section {section.numeral} of {essay.title}, {section.title}"
					title="{essay.title} · {section.title}"
				>
					<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
						<path d="M12 5Q8 1.5 1.5 3v13Q8 14.5 12 18q4-3.5 10.5-2V3Q16 1.5 12 5v13" />
					</svg>
					<span>Read section {section.numeral}</span>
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

	h1 {
		font-size: clamp(3.7rem, min(7.25vw, 11.5svh), 7.6rem);
		letter-spacing: -0.032em;
	}

	h1 em {
		font-weight: 400;
		color: var(--accent-strong);
	}

	.phases {
		display: block;
		margin: clamp(.7rem, 2.4svh, 1.8rem) auto 0;
		width: clamp(13rem, 22vw, 22rem);
		fill: currentColor;
	}

	ul {
		width: min(91%, 95rem);
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin-top: clamp(1.65rem, 6.2svh, 5.6rem);
		list-style: none;
	}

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
		width: min(27vw, max(40svh, 20vw), 28rem);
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
	.life { background-image: url('/plates/fig-conway-dark.png'); }

	.lens :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}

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
		font-size: clamp(1.65rem, 2.65vw, 2.9rem);
		text-wrap: balance;
	}

	h2 svg {
		position: absolute;
		left: calc(100% + .23em);
		top: .2em;
		width: .43em;
		color: var(--accent);
		transition: transform 200ms var(--ease-out);
	}

	.reading {
		display: inline-flex;
		gap: .72em;
		align-items: center;
		min-height: 44px;
		margin-top: .35rem;
		font: 400 clamp(.67rem, .83vw, .81rem)/1.4 var(--mono);
		text-transform: uppercase;
		letter-spacing: calc(.13em * var(--tracking-scale));
	}

	.reading svg { width: 1.35em; }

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

	h2, .reading, .playback {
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
		.reading:hover, .playback:hover { color: var(--fg-strong); }
	}

	@media (max-width: 759px) and (min-height: 561px), (max-width: 559px) {
		main { padding: 3.6rem 0 6.5rem; }

		h1 { font-size: clamp(2.55rem, 12.3vw, 4.6rem); }

		.phases { width: min(48vw, 15rem); }

		.playback { top: .1rem; right: .4rem; }

		ul {
			width: min(94%, 33rem);
			margin-top: clamp(1.5rem, 5svh, 3rem);
			grid-template-columns: 1fr;
			gap: clamp(.85rem, 3.5svh, 2.6rem);
			--size: min(41vw, clamp(6.5rem, 19svh, 14rem));
		}

		li {
			position: relative;
			min-height: var(--size);
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: flex-start;
			text-align: left;
			padding-left: calc(var(--size) + 4vw);
		}

		.work { margin: 0; padding-right: min(3.85vw, 1.15rem); }
		.instrument { position: absolute; left: 0; top: 0; width: var(--size); }
		h2 { font-size: clamp(1.2rem, 6vw, 2.38rem); line-height: 1.06; }
		.reading { margin: .22rem 0 -.7rem; font-size: clamp(.61rem, 2.6vw, .72rem); }
	}

	@media (max-width: 759px) and (max-height: 740px) {
		main { padding: 2.5rem 0 5.4rem; }
		ul { margin-top: 1rem; gap: 1rem; }
		.phases { margin-top: .65rem; }
	}

	@media (min-width: 760px) and (max-height: 670px), (min-width: 560px) and (max-height: 560px) {
		main { padding: 3svh 0 4.7rem; }
		h1 { font-size: 10.5svh; }
		ul { width: min(94%, 175svh); margin-top: 3.5svh; gap: 0; }
		.instrument { width: min(26vw, 39svh); }
		.work { gap: 2svh; }
		h2 { font-size: min(3.25vw, 6.4svh); }
		.reading { margin: 0 0 -.35rem; font-size: clamp(.59rem, 1.5vw, .71rem); }
		.playback { top: .5rem; }
	}

	@media (min-width: 560px) and (max-height: 560px) {
		.phases { display: none; }
	}

	@media print {
		.playback { display: none; }
	}
</style>
