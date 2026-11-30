<script lang="ts">
	import { plateIndex, plateNumeral, plates } from '#lib/content/plates.js';
	import { getGallery } from '#lib/gallery.svelte.js';

	type Props = {
		name: string;
		ratio?: string;
		interactive?: boolean;
		class?: string;
	};

	let { name, ratio, interactive, class: className = '' }: Props = $props();

	const gallery = getGallery();

	const index = $derived(plateIndex.get(name));
	const entry = $derived(index === undefined ? undefined : plates[index]);
	const isButton = $derived(interactive !== false && entry !== undefined);

	const aspect = $derived(ratio ?? (entry ? `${entry.w} / ${entry.h}` : '4 / 3'));

	const attrs = $derived(
		isButton && entry
			? {
					type: 'button' as const,
					'aria-label': `Open plate ${plateNumeral(index ?? 0)}, ${entry.title}, in the gallery`,
					onclick: (event: MouseEvent & { currentTarget: HTMLButtonElement }) =>
						gallery.open(name, event.currentTarget.getBoundingClientRect())
				}
			: { 'aria-hidden': 'true' as const }
	);
</script>

<svelte:element
	this={isButton ? 'button' : 'div'}
	{...attrs}
	class={['plate', className]}
	style:--plate-dark="url('/plates/{name}-dark.png')"
	style:--plate-light="url('/plates/{name}-light.png')"
	style:aspect-ratio={aspect}
>
	{#if isButton && index !== undefined}
		<span class="plate-cue" aria-hidden="true">
			<svg
				width="11"
				height="11"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />
			</svg>
		</span>
	{/if}
</svelte:element>

<style>
	button.plate {
		display: block;
		position: relative;
		width: 100%;
		padding: 0;
		border: 0;
		background-color: transparent;
		cursor: zoom-in;
		outline: 1px solid transparent;
		outline-offset: -1px;
		transition: outline-color 220ms ease;
	}

	button.plate:hover,
	button.plate:focus-visible {
		outline-color: var(--accent-soft);
	}

	.plate-cue {
		position: absolute;
		right: 0.65rem;
		bottom: 0.65rem;
		display: grid;
		place-items: center;
		padding: 0.35rem;
		color: var(--accent);
		background: color-mix(in srgb, var(--bg) 84%, transparent);
		border: 1px solid var(--border);
		pointer-events: none;
		opacity: 0;
		transition:
			opacity 200ms ease,
			border-color 200ms ease,
			color 200ms ease;
	}

	button.plate:hover .plate-cue,
	button.plate:focus-visible .plate-cue {
		opacity: 1;
		color: var(--accent-strong);
		border-color: var(--accent-soft);
	}

	@media (hover: none) {
		.plate-cue {
			opacity: 0.88;
		}
	}

	@media print {
		.plate-cue {
			display: none;
		}
	}
</style>
