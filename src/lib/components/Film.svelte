<script lang="ts">
	import { untrack } from 'svelte';
	import { filmPlayback, type FilmControls, type FilmHooks } from '#lib/attachments/film-playback.js';
	import { plateFilm } from '#lib/attachments/plate-film.svelte.js';
	import { films } from '#lib/content/film-meta.js';
	import { filmTitles } from '#lib/content/film-titles.js';
	import { plateSizes } from '#lib/content/plate-sizes.js';

	type Props = {
		name: string;
		class?: string;
		autoplay?: boolean;
	};

	let { name, class: className = '', autoplay = true }: Props = $props();

	const floor = $derived.by(() => {
		const film = films[name];
		if (!film) throw new Error(`${name} is missing from film-meta.ts`);
		if (film.colour) {
			return { colour: true as const, width: film.w, height: film.h };
		}
		const size = plateSizes[name];
		if (!size) throw new Error(`${name} is missing from plate-sizes.ts`);
		return { colour: false as const, meta: film, size, width: size[0], height: size[1] };
	});
	const title = $derived.by(() => {
		const found = filmTitles[name];
		if (!found) throw new Error(`${name} is missing from film-titles.ts`);
		return found;
	});

	let ready = $state(false);
	let playing = $state(true);
	let controls = $state.raw<FilmControls | undefined>();
	let fade: Animation | undefined;

	const hooks: FilmHooks = {
		get autoplay() {
			return untrack(() => autoplay);
		},
		onReadyChange: (next) => (ready = next),
		onPlayingChange: (next) => (playing = next),
		onControls: (next) => (controls = next)
	};

	function colourFilm(video: HTMLVideoElement) {
		const playback = filmPlayback(video, name, hooks, { loop: true, video });
		video.addEventListener('timeupdate', playback.checkReady);
		return () => {
			video.removeEventListener('timeupdate', playback.checkReady);
			playback.dispose();
			controls = undefined;
			ready = false;
		};
	}

	$effect(() => {
		const play = autoplay;
		const current = untrack(() => controls);
		if (play) current?.play();
		else current?.pause();
	});

	function toggle(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		const starting = !playing;
		if (starting) controls?.play();
		else controls?.pause();
		fade?.cancel();
		if (
			!starting ||
			window.matchMedia('(hover: none)').matches ||
			event.currentTarget.matches(':focus-visible')
		) {
			return;
		}
		fade = event.currentTarget.firstElementChild?.animate(
			[{ opacity: 1 }, { opacity: 1, offset: 0.5, easing: 'ease-out' }, { opacity: 0 }],
			{ duration: 1000, fill: 'forwards' }
		);
	}

	function reveal(event: PointerEvent) {
		if (event.pointerType === 'mouse') fade?.cancel();
	}

	$effect(() => {
		if (!playing) fade?.cancel();
	});
</script>

<div class={['film', className]}>
	{#if floor.colour}
		<div
			class={['still', { ready }]}
			style:--poster="url('/films/{name}-poster.webp')"
			style:aspect-ratio="{floor.width} / {floor.height}"
		>
			<video
				muted playsinline preload="none" disablepictureinpicture disableremoteplayback
				tabindex="-1" aria-hidden="true" {@attach colourFilm}
			></video>
		</div>
	{:else}
		<div
			class={['plate', { ready }]}
			style:--plate-dark="url('/plates/{name}-dark.png')"
			style:--plate-light="url('/plates/{name}-light.png')"
			style:aspect-ratio="{floor.width} / {floor.height}"
			{@attach plateFilm(name, floor.meta, floor.size, hooks)}
		></div>
	{/if}

	{#if controls}
		<button
			type="button"
			class="overlay"
			aria-label={playing ? `Pause ${title}` : `Play ${title}`}
			onclick={toggle}
			onfocus={() => fade?.cancel()}
			onpointerenter={reveal}
		>
			<span class={['control', { paused: !playing }]} aria-hidden="true">
				{#if playing}
					<svg viewBox="0 0 24 24" focusable="false">
						<rect x="7" y="5" width="3.5" height="14" />
						<rect x="13.5" y="5" width="3.5" height="14" />
					</svg>
				{:else}
					<svg viewBox="0 0 24 24" focusable="false">
						<path d="M8 5l11 7-11 7Z" />
					</svg>
				{/if}
			</span>
		</button>
	{/if}
</div>

<style>
	.film {
		position: relative;
	}

	.plate {
		position: relative;
		width: 100%;
		overflow: hidden;
	}

	.plate :global(canvas) {
		opacity: 0;
		transition: opacity 600ms ease;
	}

	.plate.ready :global(canvas) {
		opacity: 1;
	}

	.still {
		position: relative;
		width: 100%;
		background-color: #000;
		background-image: var(--poster);
		background-size: cover;
		background-position: center;
		overflow: hidden;
	}

	.still video {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transition: opacity 600ms ease;
		pointer-events: none;
	}

	.still.ready video {
		opacity: 1;
	}

	.overlay {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}

	.control {
		position: absolute;
		inset: auto 0.85rem 0.85rem auto;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--border-strong);
		background: color-mix(in srgb, var(--fig-page) 90%, transparent);
		color: var(--fg);
		box-shadow: 0 3px 14px rgb(0 0 0 / 0.22);
		opacity: 0;
		transition:
			opacity 200ms var(--ease-out),
			color 180ms ease,
			border-color 180ms ease,
			box-shadow 180ms ease,
			transform 160ms var(--ease-out);
	}

	.control.paused {
		opacity: 0.94;
		color: var(--accent);
		border-color: var(--accent);
		box-shadow: 0 3px 16px rgb(0 0 0 / 0.28);
	}

	.control svg {
		width: 1.35rem;
		height: 1.35rem;
		fill: currentColor;
	}

	.overlay:focus-visible .control {
		opacity: 1;
		color: var(--accent-strong);
		border-color: var(--accent-strong);
		transform: scale(1.04);
	}

	@media (hover: hover) {
		.overlay:hover .control {
			opacity: 1;
			color: var(--accent-strong);
			border-color: var(--accent-strong);
			transform: scale(1.04);
		}
	}

	@media (hover: none) {
		.control:not(.paused) {
			inset: auto 0.65rem 0.65rem auto;
			width: 1.625rem;
			height: 1.625rem;
			opacity: 0.94;
		}

		.control:not(.paused) svg {
			width: 1rem;
			height: 1rem;
		}
	}

	.overlay:active .control {
		transform: scale(0.96);
	}

	@media print {
		.overlay {
			display: none;
		}
	}
</style>
