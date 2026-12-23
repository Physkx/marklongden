<script lang="ts">
	import { plateHover } from '#lib/attachments/plate-hover.js';
	import { plateIndex, plateNumeral, plates } from '#lib/content/plates.js';
	import type { PlateEffect } from '#lib/shaders/plate-hover.js';
	import { getGallery } from '#lib/gallery.svelte.js';

	type Props = {
		name: string;
		ratio?: string;
		interactive?: boolean;
		hoverEffect?: PlateEffect;
		class?: string;
	};

	let { name, ratio, interactive, hoverEffect, class: className = '' }: Props = $props();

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
	{@attach plateHover(name, hoverEffect)}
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
	.plate {
		position: relative;
	}

	.plate > :global(canvas) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	button.plate {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background-color: transparent;
		cursor: pointer;
	}

	.plate-cue {
		display: none;
	}

	@media screen and (any-hover: none) {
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
			opacity: 0.88;
		}
	}

	@media print {
		.plate > :global(canvas) {
			display: none;
		}
	}
</style>
