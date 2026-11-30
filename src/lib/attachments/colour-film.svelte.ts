import type { Attachment } from 'svelte/attachments';

import { filmPlayback, type FilmHooks } from '#lib/attachments/film-playback.js';

export function colourFilm(name: string, hooks: FilmHooks = {}): Attachment<HTMLElement> {
	return (container) => {
		const playback = filmPlayback(container, name, hooks, { loop: true, visible: true });
		const onTime = () => playback.checkReady();
		playback.video.addEventListener('timeupdate', onTime);

		return () => {
			playback.video.removeEventListener('timeupdate', onTime);
			playback.dispose();
		};
	};
}
