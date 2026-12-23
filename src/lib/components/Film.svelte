<script lang="ts">
	import { untrack } from 'svelte';
	import { filmPlayback, type FilmControls, type FilmHooks } from '#lib/attachments/film-playback.js';
	import RendererCanvas from './RendererCanvas.svelte';
	import { CELL, INK_GAMMA, LEVELS, PAPER_FLOOR } from '#lib/dither.js';
	import type { createColourFilm } from '#lib/shaders/colour-film.js';
	import type { createFilm } from '#lib/shaders/film.js';
	import { readRamp } from '#lib/shaders/palette.js';
	import { observeActive } from '#lib/viewport-gate.js';

	import { films } from '#lib/content/film-meta.js';
	import { filmTitles } from '#lib/content/film-titles.js';
	import { plateSizes } from '#lib/content/plate-sizes.js';

	const SEAM_FADE = 0.9;
	type Stage = Awaited<ReturnType<typeof createFilm>>;
	type ColourStage = Awaited<ReturnType<typeof createColourFilm>>;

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
	const scored = $derived(films[name].scored);
	let muted = $state(false);
	let backend = $state<Stage['backend'] | 'video'>();
	let controls = $state.raw<FilmControls | undefined>();
	let fade: Animation | undefined;

	const hooks: FilmHooks = {
		get scored() {
			return untrack(() => scored);
		},
		get autoplay() {
			return untrack(() => autoplay);
		},
		onReadyChange: (next) => (ready = next),
		onPlayingChange: (next) => (playing = next),
		onMutedChange: (next) => (muted = next),
		onControls: (next) => (controls = next)
	};

	let surface: RendererCanvas = $state()!;

	const legacyRequested = () => new URLSearchParams(location.search).has('webgl');

	function plateFilm(container: HTMLElement) {
		if (floor.colour) return;
		const { meta, size: [width, height] } = floor;
		const params = new Float32Array(8 + LEVELS * 4);
		params.set([width, height, CELL, 0, meta.inkMin, meta.inkMax, INK_GAMMA, PAPER_FLOOR]);
		const seam = meta.mode === 'loop' ? undefined : document.createElement('canvas');
		if (seam) {
			seam.width = width;
			seam.height = height;
		}
		let seamHeld = false;
		let dissolving = false;
		let stage: Stage | undefined;
		let building: AbortController | undefined;
		const legacy = legacyRequested();
		let forceWebGL = legacy;
		let themeDirty = true;
		let frameRequest: number | undefined;
		let lastFrame = -1;

		const playback = filmPlayback(container, name, hooks, {
			loop: meta.mode === 'loop',
			run: () => {
				if (video.ended) wrap();
				schedule();
			},
			halt: cancel
		});
		const { video } = playback;
		const decodedCallbacks = typeof video.requestVideoFrameCallback === 'function';
		const visibility = observeActive(container, (active) => {
			if (active) {
				if (!stage) forceWebGL = legacy;
				if (playback.running || stage || video.currentTime > 0) paint(true);
				schedule();
			} else {
				cancel();
				if (building) {
					building.abort();
					building = undefined;
					surface?.clear();
				}
			}
		});

		function cancel() {
			if (frameRequest === undefined) return;
			if (decodedCallbacks) video.cancelVideoFrameCallback(frameRequest);
			else cancelAnimationFrame(frameRequest);
			frameRequest = undefined;
		}

		function schedule() {
			if (!visibility.isActive() || !playback.running || frameRequest !== undefined || building) return;
			if (decodedCallbacks) {
				frameRequest = video.requestVideoFrameCallback(() => {
					frameRequest = undefined;
					paint(true);
					schedule();
				});
			} else if (typeof video.getVideoPlaybackQuality === 'function') {
				frameRequest = requestAnimationFrame(() => {
					frameRequest = undefined;
					const frame = video.getVideoPlaybackQuality?.().totalVideoFrames;
					if (frame && frame !== lastFrame) {
						lastFrame = frame;
						paint(true);
					}
					schedule();
				});
			}
		}

		function drop() {
			playback.setReady(false);
			stage?.lost.removeEventListener('abort', recover);
			surface?.clear();
			stage?.dispose();
			stage = undefined;
			backend = undefined;
		}

		function recover() {
			drop();
			if (forceWebGL) {
				playback.rest();
				return;
			}
			forceWebGL = true;
			paint(true);
		}

		function fail(error: unknown) {
			drop();
			playback.rest();
			if (import.meta.env.DEV) console.warn('Film rendering failed', error);
		}

		async function build() {
			const request = new AbortController();
			const hadSeam = seamHeld;
			building = request;
			try {
				const { createFilm } = await import('#lib/shaders/film.js');
				request.signal.throwIfAborted();
				const next = await createFilm({ video, seam, params }, hadSeam, forceWebGL, request.signal, () => surface.create());
				if (request.signal.aborted) {
					next.dispose();
					return;
				}
				stage = next;
				backend = next.backend;
				building = undefined;
				next.lost.addEventListener('abort', recover, { once: true });
				if (next.lost.aborted) {
					recover();
					return;
				}
				if (seamHeld && !hadSeam && seam) next.hold(seam);
				paint(video.ended);
				schedule();
			} catch (error) {
				if (!request.signal.aborted) fail(error);
			} finally {
				if (building === request) building = undefined;
			}
		}

		function paint(frame: boolean) {
			if (!visibility.isActive() || building || video.error || video.readyState < 2 || !video.videoWidth || video.seeking) return;
			if (themeDirty) {
				const { bytes } = readRamp(container, { darkStop0: '--fig-page' });
				bytes.forEach(([r, g, b], i) => params.set([r / 255, g / 255, b / 255, 1], 8 + 4 * i));
				themeDirty = false;
			}
			if (dissolving) {
				const t = Math.max(0, 1 - video.currentTime / SEAM_FADE);
				params[3] = t * t * (3 - 2 * t);
				dissolving = t > 0;
			}
			if (!stage) {
				void build();
				return;
			}
			try {
				stage.draw(frame);
				playback.checkReady();
			} catch (error) {
				if (stage.backend === 'webgpu') recover();
				else fail(error);
			}
		}

		function holdSeam() {
			if (!seam || seamHeld || !visibility.isActive() || video.readyState < 2) return;
			const ctx = seam.getContext('2d');
			if (!ctx) return;
			try {
				ctx.drawImage(video, 0, 0, width, height);
				stage?.hold(seam);
				seamHeld = true;
			} catch {
				seamHeld = false;
			}
		}

		function wrap() {
			holdSeam();
			dissolving = seamHeld;
			params[3] = seamHeld ? 1 : 0;
			video.currentTime = 0;
		}

		function onEnded() {
			if (meta.mode === 'once') {
				holdSeam();
				playback.rest();
				paint(true);
			} else if (playback.running) {
				wrap();
				video.play().catch(() => {});
			}
		}

		function onTimeUpdate() {
			if (!decodedCallbacks && playback.running && !video.getVideoPlaybackQuality?.().totalVideoFrames) paint(true);
		}

		function onError() {
			building?.abort();
			fail(video.error);
		}

		const theme = new MutationObserver(() => {
			themeDirty = true;
			if (stage) paint(false);
		});
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		video.addEventListener('timeupdate', onTimeUpdate);
		video.addEventListener('ended', onEnded);
		video.addEventListener('error', onError);
		return () => {
			building?.abort();
			theme.disconnect();
			visibility.dispose();
			video.removeEventListener('timeupdate', onTimeUpdate);
			video.removeEventListener('ended', onEnded);
			video.removeEventListener('error', onError);
			cancel();
			drop();
			playback.dispose();
			controls = undefined;
			ready = false;
		};
	}

	function colourFilm(video: HTMLVideoElement) {
		const accelerated =
			!legacyRequested() && Boolean(navigator.gpu) && typeof video.requestVideoFrameCallback === 'function';
		let stage: ColourStage | undefined;
		let building: AbortController | undefined;
		let refused = false;
		let frameRequest: number | undefined;
		backend = 'video';

		const playback = filmPlayback(video, name, hooks, { loop: films[name].mode === 'loop', video });
		const visibility = observeActive(video, (active) => {
			if (active) {
				refused = false;
				paint();
				schedule();
			} else {
				cancel();
				if (building) {
					building.abort();
					building = undefined;
					surface?.clear();
				}
			}
		});

		function cancel() {
			if (frameRequest === undefined) return;
			video.cancelVideoFrameCallback(frameRequest);
			frameRequest = undefined;
		}

		function schedule() {
			if (!accelerated || refused || building || frameRequest !== undefined || !visibility.isActive()) return;
			frameRequest = video.requestVideoFrameCallback(() => {
				frameRequest = undefined;
				paint();
				schedule();
			});
		}

		function drop() {
			backend = 'video';
			stage?.lost.removeEventListener('abort', refuse);
			surface?.clear();
			stage?.dispose();
			stage = undefined;
		}

		function refuse() {
			refused = true;
			cancel();
			drop();
		}

		function fail(error: unknown) {
			refuse();
			if (import.meta.env.DEV) console.warn('Colour film rendering failed', error);
		}

		async function build() {
			const request = new AbortController();
			building = request;
			try {
				const { createColourFilm } = await import('#lib/shaders/colour-film.js');
				request.signal.throwIfAborted();
				const next = await createColourFilm(video, request.signal, () => surface.create());
				if (request.signal.aborted) {
					next.dispose();
					return;
				}
				stage = next;
				building = undefined;
				next.lost.addEventListener('abort', refuse, { once: true });
				next.lost.throwIfAborted();
				next.draw();
				backend = next.backend;
				schedule();
			} catch (error) {
				if (!request.signal.aborted) fail(error);
			} finally {
				if (building === request) building = undefined;
			}
		}

		function paint() {
			if (!accelerated || refused || building || !visibility.isActive() || video.readyState < 2 || !video.videoWidth) return;
			if (!stage) {
				void build();
				return;
			}
			try {
				stage.draw();
			} catch (error) {
				fail(error);
			}
		}

		function onEnded() {
			playback.rest();
			playback.setReady(false);
		}

		function onPlaying() {
			playback.setReady(true);
		}

		video.addEventListener('ended', onEnded);
		if (scored) video.addEventListener('playing', onPlaying);
		video.addEventListener('timeupdate', playback.checkReady);
		video.addEventListener('seeked', paint);
		return () => {
			building?.abort();
			visibility.dispose();
			video.removeEventListener('ended', onEnded);
			video.removeEventListener('playing', onPlaying);
			video.removeEventListener('timeupdate', playback.checkReady);
			video.removeEventListener('seeked', paint);
			cancel();
			drop();
			playback.dispose();
			controls = undefined;
			ready = false;
		};
	}

	$effect(() => {
		const play = autoplay && !scored;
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
			class={['still', { ready, scored }]}
			style:--poster="url('/films/{name}-poster.webp')"
			style:aspect-ratio="{floor.width} / {floor.height}"
			data-backend={ready ? backend : undefined}
		>
			<div class={['footage', { accelerated: backend === 'webgpu' }]}>
				<video
					playsinline preload="none" disablepictureinpicture disableremoteplayback
					tabindex="-1" aria-hidden="true" {@attach colourFilm}
				></video>
				<RendererCanvas bind:this={surface} />
			</div>
		</div>
	{:else}
		<div
			class={['plate', { ready }]}
			data-plate={name}
			style:--plate-dark="url('/plates/{name}-dark.png')"
			style:--plate-light="url('/plates/{name}-light.png')"
			style:aspect-ratio="{floor.width} / {floor.height}"
			data-backend={ready ? backend : undefined}
			{@attach plateFilm}
		>
			<RendererCanvas bind:this={surface} />
		</div>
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
		{#if scored}
			<button
				type="button"
				class="control sound"
				aria-label={muted ? `Unmute ${title}` : `Mute ${title}`}
				onclick={() => controls?.toggleSound()}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M3 9h4l5-4v14l-5-4H3Z" />
					<path
						d={muted ? 'M16 9l6 6m0-6-6 6' : 'M15 8.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14'}
						fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
					/>
				</svg>
			</button>
		{/if}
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

	.footage {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 600ms ease;
		pointer-events: none;
	}

	.still.ready .footage {
		opacity: 1;
	}

	.still.scored.ready .footage {
		transition: none;
	}

	.footage video,
	.footage :global(canvas) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}

	.footage video {
		object-fit: cover;
	}

	.footage :global(canvas) {
		visibility: hidden;
		will-change: transform;
	}

	.footage.accelerated :global(canvas) {
		visibility: visible;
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

	.control.sound {
		inset: auto auto 0.85rem 0.85rem;
		z-index: 2;
		padding: 0;
		opacity: 0.94;
		cursor: pointer;
		touch-action: manipulation;
	}

	.sound svg path[stroke] {
		fill: none;
	}

	.sound:focus-visible,
	.overlay:focus-visible .control {
		opacity: 1;
		color: var(--accent-strong);
		border-color: var(--accent-strong);
		transform: scale(1.04);
	}

	@media (hover: hover) {
		.sound:hover,
		.overlay:hover .control {
			opacity: 1;
			color: var(--accent-strong);
			border-color: var(--accent-strong);
			transform: scale(1.04);
		}
	}

	@media (hover: none) {
		.overlay .control:not(.paused) {
			inset: auto 0.65rem 0.65rem auto;
			width: 1.625rem;
			height: 1.625rem;
			opacity: 0.94;
		}

		.overlay .control:not(.paused) svg {
			width: 1rem;
			height: 1rem;
		}
	}

	.overlay:active .control {
		transform: scale(0.96);
	}

	@media print {
		.sound,
		.overlay {
			display: none;
		}
	}
</style>
