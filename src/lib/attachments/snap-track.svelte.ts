import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { GalleryState } from '#lib/gallery.svelte.js';

export function snapTrack(gallery: GalleryState): Attachment<HTMLElement> {
	return (track) => {
		const start = untrack(() => gallery.index);
		const opening = track.querySelector<HTMLElement>(`[data-index="${start}"]`);
		if (opening) {
			track.scrollLeft = opening.offsetLeft - (track.clientWidth - opening.offsetWidth) / 2;
		}

		let landing = -1;
		let quiet: ReturnType<typeof setTimeout> | undefined;

		const commit = () => {
			if (landing >= 0) gallery.settle(landing);
		};

		const rest = () => {
			clearTimeout(quiet);
			quiet = setTimeout(commit, 120);
		};

		track.addEventListener('scroll', rest, { passive: true });

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;

					const index = Number((entry.target as HTMLElement).dataset.index);
					if (Number.isInteger(index)) landing = index;
				}
				rest();
			},
			{ root: track, rootMargin: '0px -45% 0px -45%', threshold: 0 }
		);

		for (const slide of track.querySelectorAll('[data-index]')) observer.observe(slide);

		return () => {
			clearTimeout(quiet);
			track.removeEventListener('scroll', rest);
			observer.disconnect();
		};
	};
}
