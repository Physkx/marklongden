import { createContext } from 'svelte';
import { browser } from '$app/env';
import { pushState, replaceState } from '$app/navigation';
import { page } from '$app/state';
import { plateIndex, plates } from '#lib/content/plates.js';

function arrivalPlate(): string | undefined {
	if (!browser) return undefined;
	const name = page.url.searchParams.get('plate');
	return name !== null && plateIndex.has(name) ? name : undefined;
}

export class GalleryState {
	origin: DOMRect | null = null;

	#pushed = false;

	#arrival = $state.raw(arrivalPlate());

	#name = $derived(page.state.plate ?? this.#arrival);

	isOpen = $derived(this.#name !== undefined);

	index = $derived((this.#name ? plateIndex.get(this.#name) : undefined) ?? 0);

	current = $derived(plates[this.index]);

	open(name: string, origin: DOMRect | null) {
		if (!plateIndex.has(name)) return;

		this.#arrival = undefined;
		this.origin = origin;
		this.#pushed = true;
		pushState(`?plate=${name}`, { plate: name });
	}

	show(index: number) {
		this.index = index;
	}

	settle(index: number) {
		const name = plates[index]?.name;
		if (name === undefined || name === this.#name) return;

		this.#arrival = undefined;
		replaceState(`?plate=${name}`, { plate: name });
	}

	close() {
		const pushed = this.#pushed && page.state.plate !== undefined;
		this.#arrival = undefined;
		this.origin = null;
		this.#pushed = false;

		if (pushed) {
			history.back();
			return;
		}

		replaceState(page.url.pathname, {});
	}
}

export const [getGallery, setGallery] = createContext<GalleryState>();
