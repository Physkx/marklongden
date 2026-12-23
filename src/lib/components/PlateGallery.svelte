<script lang="ts">
	import { onDestroy, tick, untrack } from 'svelte';
	import { page as currentPage } from '$app/state';
	import { plateIndex, plateNumeral, plateTotal, plates } from '#lib/content/plates.js';
	import { dissolve, releaseDissolve, retainDissolve, warmDissolve, type Dissolve } from '#lib/dissolve.js';
	import { getGallery } from '#lib/gallery.svelte.js';
	import type { FlowBacking } from '#lib/shaders/flow-types.js';
	import { currentTheme } from '#lib/theme.js';

	let { backdrop }: { backdrop: FlowBacking | null } = $props();

	const gallery = getGallery();
	onDestroy(releaseDissolve);

	const ARRIVAL = { duration: 460, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' };
	const RETURN = { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };

	let track: HTMLElement | null = null;
	let field: HTMLElement | null = null;
	let dialog: HTMLDialogElement | null = null;
	let dismissing = false;
	let flight: Animation | null = null;
	let weave: Dissolve | null = null;

	let openedOn = gallery.index;

	let phase = $state<'entering' | 'open' | 'leaving'>('entering');

	const stillMoving = $derived(phase !== 'open');

	let jumping = $state(false);

	function forcesLegacy() {
		return currentPage.url.searchParams.has('webgl');
	}

	function artwork({ name, slide }: (typeof plates)[number]) {
		return `/plates/source/${slide ?? name}.webp`;
	}

	function anticipate({ target }: Event) {
		const button = target instanceof Element ? target.closest<HTMLElement>('button.plate') : null;
		if (!button) return;
		const index = plateIndex.get(button.dataset.plate ?? '');
		if (index !== undefined) new Image().src = artwork(plates[index]);
		if (!forcesLegacy()) void warmDissolve();
	}

	function weaveField(options: { duration: number; out?: boolean; from?: number }) {
		const backing = () => currentTheme() === 'dark' ? backdrop : null;
		return field ? dissolve(field, { ...options, forceCanvas2d: forcesLegacy(), backing }) : null;
	}

	function centred() {
		return dialog?.querySelector<HTMLElement>(`[data-index="${gallery.index}"] .mount`) ?? null;
	}

	function travel(mount: HTMLElement, page: DOMRect, out: boolean) {
		const inFlight = { transform: getComputedStyle(mount).transform };
		flight?.cancel();

		const stage = mount.getBoundingClientRect();
		const onPage = {
			transform: `translate(${page.left - stage.left}px, ${page.top - stage.top}px) scale(${page.width / stage.width})`
		};
		const onStage = { transform: 'none' };

		const animation = mount.animate(out ? [inFlight, onPage] : [onPage, onStage], {
			...(out ? RETURN : ARRIVAL),
			fill: 'both'
		});
		flight = animation;

		return animation.finished.then(
			() => {
				if (!out) animation.cancel();
			},
			() => {}
		);
	}

	function modal(element: HTMLDialogElement) {
		dialog = element;
		element.showModal();
		const release = retainDissolve();

		element.querySelector<HTMLElement>('.track')?.focus();

		const html = document.documentElement;
		const overflow = html.style.overflow;
		const padding = html.style.paddingRight;
		const scrollbar = window.innerWidth - html.clientWidth;
		html.style.overflow = 'hidden';
		if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;

		untrack(() => enter(element));

		return () => {
			weave?.cancel();
			release();
			flight?.cancel();
			weave = null;
			flight = null;
			html.style.overflow = overflow;
			html.style.paddingRight = padding;
			if (element.open) element.close();
			dialog = null;
		};
	}

	async function enter(element: HTMLDialogElement) {
		phase = 'entering';
		dismissing = false;

		await tick();
		if (dialog !== element || dismissing) return;

		openedOn = gallery.index;

		const mount = centred();
		const page = gallery.origin;

		weave = weaveField({ duration: ARRIVAL.duration });

		await Promise.all([weave?.finished, mount && page ? travel(mount, page, false) : null]);

		if (dialog === element && !dismissing) phase = 'open';
	}

	async function dismiss() {
		const element = dialog;
		if (!element || dismissing) return;
		dismissing = true;

		const mount = centred();
		const page = gallery.index === openedOn ? gallery.origin : null;
		const coverage = phase === 'entering' ? (weave?.coverage ?? 1) : 1;
		weave?.cancel();

		phase = 'leaving';
		await tick();
		if (dialog !== element) return;

		weave = weaveField({ duration: RETURN.duration, out: true, from: coverage });

		await Promise.all([weave?.finished, mount && page ? travel(mount, page, true) : null]);

		if (dialog === element) gallery.close();
	}

	function scrollToSlide(index: number, behavior: ScrollBehavior) {
		const slide = track?.querySelector<HTMLElement>(`[data-index="${index}"]`);
		if (!track || !slide) return;

		track.scrollTo({
			left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
			behavior
		});
	}

	function jumpToSlide(index: number) {
		if (dismissing) return;

		const target = Math.max(0, Math.min(plates.length - 1, index));
		jumping = true;
		gallery.show(target);
		scrollToSlide(target, 'instant');
	}

	function onkeydown(event: KeyboardEvent) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

		if (step !== 0) {
			event.preventDefault();
			jumpToSlide(gallery.index + step);
		} else if (event.key === 'Home') {
			event.preventDefault();
			jumpToSlide(0);
		} else if (event.key === 'End') {
			event.preventDefault();
			jumpToSlide(plates.length - 1);
		}
	}

	function snapTrack(element: HTMLElement) {
		track = element;
		const start = untrack(() => gallery.index);
		const opening = element.querySelector<HTMLElement>(`[data-index="${start}"]`);
		if (opening) {
			element.scrollLeft = opening.offsetLeft - (element.clientWidth - opening.offsetWidth) / 2;
		}

		let landing = -1;
		let quiet: ReturnType<typeof setTimeout> | undefined;

		const commit = () => {
			jumping = false;
			if (landing >= 0) gallery.settle(landing);
		};

		const rest = () => {
			clearTimeout(quiet);
			quiet = setTimeout(commit, 120);
		};

		element.addEventListener('scroll', rest, { passive: true });

		const observer = new IntersectionObserver(
			(entries) => {
				if (track !== element) return;
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;

					const index = Number((entry.target as HTMLElement).dataset.index);
					if (Number.isInteger(index)) landing = index;
				}
				rest();
			},
			{ root: element, rootMargin: '0px -45% 0px -45%', threshold: 0 }
		);

		for (const slide of element.querySelectorAll('[data-index]')) observer.observe(slide);

		return () => {
			clearTimeout(quiet);
			element.removeEventListener('scroll', rest);
			observer.disconnect();
			track = null;
		};
	}

	function keepField(element: HTMLElement) {
		field = element;
		return () => {
			field = null;
		};
	}

	function oncancel(event: Event) {
		event.preventDefault();
		dismiss();
	}

	function onclick(event: MouseEvent) {
		const target = event.target as HTMLElement | null;
		if (target?.closest('.mount, .bar, .dismiss')) return;

		dismiss();
	}
</script>

<svelte:document onpointerover={anticipate} onpointerdown={anticipate} onfocusin={anticipate} />

{#if gallery.isOpen}
	<dialog
		class={['gallery', `is-${phase}`]}
		aria-labelledby="plate-title"
		{@attach modal}
		{oncancel}
		{onclick}
		{onkeydown}
	>
		{#if stillMoving}
			<div class="weave" aria-hidden="true" {@attach keepField}></div>
		{/if}

		<button type="button" class="dismiss" aria-label="Close the gallery" onclick={dismiss}>
			<svg
				width="18"
				height="18"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				aria-hidden="true"
			>
				<path d="M6 6l12 12M18 6L6 18" />
			</svg>
		</button>

		<div class={['track', jumping && 'is-jumping']} tabindex="-1" {@attach snapTrack}>
			{#each plates as plate, i (plate.name)}
				<div class={['slide', i === gallery.index && 'is-current']} data-index={i}>
					<div class="mount" style:--w={plate.sw} style:--h={plate.sh}>
						<img
							class="art"
							src={artwork(plate)}
							alt=""
							width={plate.sw}
							height={plate.sh}
							loading={i === gallery.index ? 'eager' : 'lazy'}
							decoding="async"
						/>
					</div>
				</div>
			{/each}
		</div>

		<div class="bar">
			<div aria-live="polite">
				<p class="counter">Plate {plateNumeral(gallery.index)} of {plateTotal}</p>
				<h2 id="plate-title">{gallery.current.title}</h2>
				<p class="line">{gallery.current.line}</p>
			</div>

			<div class="controls">
				<button
					type="button"
					onclick={() => scrollToSlide(gallery.index - 1, 'smooth')}
					disabled={gallery.index === 0}>Back</button
				>
				<button
					type="button"
					onclick={() => scrollToSlide(gallery.index + 1, 'smooth')}
					disabled={gallery.index === plates.length - 1}>Next</button
				>
				<button type="button" onclick={dismiss}>Close</button>
			</div>
		</div>
	</dialog>
{/if}

<style>
	.gallery {
		--reserve: 13rem;
		--gutter: 3rem;
		--mat: var(--surface-2);

		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		width: 100vw;
		max-width: 100vw;
		height: 100dvh;
		max-height: 100dvh;
		margin: 0;
		padding: 0;
		border: 0;
		color: var(--fg);
		overflow: clip;
		background: transparent;
	}

	:global(:root:not([data-theme='light'])) .gallery {
		--mat: var(--bg);
	}

	.gallery.is-open {
		background: var(--mat);
	}

	:global(:root:not([data-theme='light']):has(.flow-backdrop)) .gallery.is-open {
		background: transparent;
	}

	.gallery::backdrop {
		background: transparent;
	}

	.weave {
		display: contents;
	}

	.weave > :global(.field) {
		position: absolute;
		inset: 0;
		z-index: 0;
		width: 100%;
		height: 100%;
		color: var(--mat);
		image-rendering: pixelated;
		pointer-events: none;
	}

	.track {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: var(--gutter);
		margin-bottom: -100dvh;
		padding-inline: 50vw;
		padding-bottom: 100dvh;
		overflow-x: auto;
		overflow-y: hidden;
		scroll-snap-type: x mandatory;
		overscroll-behavior: contain;
		scroll-behavior: auto;
		scrollbar-width: none;
	}

	.track::-webkit-scrollbar {
		display: none;
	}

	.track:focus-visible {
		box-shadow: none;
	}

	.slide {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		scroll-snap-align: center;
		opacity: 0.26;
		transition: opacity 320ms ease;
	}

	.is-jumping .slide {
		transition: none;
	}

	.slide.is-current {
		opacity: 1;
	}

	.is-entering .slide:not(.is-current),
	.is-leaving .slide:not(.is-current) {
		opacity: 0;
	}

	.mount {
		width: min(
			calc(100vw - var(--gutter) * 2),
			calc(var(--w) * 1px),
			calc((100dvh - var(--reserve)) * var(--w) / var(--h))
		);
		transform-origin: top left;
	}

	.art {
		display: block;
		width: 100%;
		height: auto;
	}

	.bar {
		position: relative;
		z-index: 1;
		opacity: 1;
		transition: opacity 200ms var(--ease-out);
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: 1.5rem 2.5rem;
		width: 100%;
		max-width: 64rem;
		margin: 0 auto;
		padding: 1.5rem;
	}

	.counter {
		font-family: var(--mono);
		font-size: 0.64rem;
		letter-spacing: calc(0.34em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--accent);
	}

	h2 {
		margin-top: 0.6rem;
		font-family: var(--display);
		font-weight: 300;
		font-size: clamp(1.6rem, 4vw, 2.4rem);
		line-height: 1;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		color: var(--fg-strong);
	}

	:global(:root:is(:lang(zh), :lang(ja), :lang(ko))) h2 {
		line-height: 1.24;
	}

	.line {
		margin-top: 0.6rem;
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--fg-muted);
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.controls button {
		font-family: var(--mono);
		font-size: 0.64rem;
		letter-spacing: calc(0.34em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--accent);
		background: transparent;
		border: 1px solid var(--accent-soft);
		padding: 0.5rem 0.9rem 0.5rem 1.05rem;
		cursor: pointer;
		transition:
			color 200ms ease,
			border-color 200ms ease;
	}

	.controls button:not(:disabled):hover,
	.controls button:not(:disabled):focus-visible {
		color: var(--fg-strong);
		border-color: var(--fg-strong);
	}

	.controls button:disabled {
		color: var(--border-strong);
		border-color: var(--border);
		cursor: default;
	}

	.dismiss {
		position: absolute;
		top: 1.25rem;
		right: 1.25rem;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		color: var(--fg-muted);
		background: transparent;
		border: 1px solid transparent;
		cursor: pointer;
		transition:
			color 200ms ease,
			border-color 200ms ease;
	}

	.dismiss:hover,
	.dismiss:focus-visible {
		color: var(--fg-strong);
		border-color: var(--border-strong);
	}

	@media (max-width: 900px) {
		.gallery {
			--reserve: 15rem;
			--gutter: 1rem;
		}

		.bar {
			grid-template-columns: minmax(0, 1fr);
			padding: 1.25rem;
		}

		.controls {
			justify-self: start;
		}

		.dismiss {
			top: 0.75rem;
			right: 0.75rem;
		}
	}

	.is-entering .bar,
	.is-leaving .bar,
	.is-entering .dismiss,
	.is-leaving .dismiss {
		opacity: 0;
		pointer-events: none;
	}

	.is-leaving .bar {
		transition-duration: 120ms;
	}
</style>
