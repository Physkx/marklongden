import { observeActive } from '#lib/viewport-gate.js';

export type FilmHooks = {
	autoplay?: boolean;
	onReadyChange?: (ready: boolean) => void;
	onPlayingChange?: (playing: boolean) => void;
	onControls?: (controls: FilmControls) => void;
};

export type FilmControls = {
	play: () => void;
	pause: () => void;
};

export type PlaybackOptions = {
	loop: boolean;
	visible?: boolean;
	run?: () => void;
	halt?: () => void;
};

export type FilmPlayback = {
	video: HTMLVideoElement;
	readonly running: boolean;
	start: () => void;
	stop: () => void;
	rest: () => void;
	setReady: (ready: boolean) => void;
	checkReady: () => void;
	dispose: () => void;
};

export function filmPlayback(
	container: HTMLElement,
	name: string,
	hooks: FilmHooks,
	options: PlaybackOptions
): FilmPlayback {
	const video = document.createElement('video');
	video.muted = true;
	video.playsInline = true;
	video.setAttribute('playsinline', '');
	video.loop = options.loop;
	video.preload = 'none';
	if (options.visible) {
		video.setAttribute('disableremoteplayback', '');
		video.disablePictureInPicture = true;
		video.tabIndex = -1;
		video.setAttribute('aria-hidden', 'true');
	}
	video.src = `/films/${name}.mp4`;
	if (options.visible) container.appendChild(video);

	let disposed = false;
	let running = false;
	let ready = false;
	let userPaused = hooks.autoplay === false;
	let shown: boolean | undefined;

	function report() {
		const playing = !userPaused;
		if (playing === shown) return;
		shown = playing;
		hooks.onPlayingChange?.(playing);
	}

	function setReady(next: boolean) {
		if (disposed || ready === next) return;
		ready = next;
		hooks.onReadyChange?.(next);
	}

	function start() {
		if (disposed || userPaused || running || !gate.isActive()) return;
		running = true;
		options.run?.();
		video.play().catch(() => {});
	}

	function stop() {
		if (!video.paused && !video.ended) video.pause();
		if (!running) return;
		running = false;
		options.halt?.();
	}

	const gate = observeActive(container, (active) => (active ? start() : stop()), {
		rootMargin: '200px'
	});

	report();
	hooks.onControls?.({
		play: () => {
			if (!userPaused) return;
			userPaused = false;
			report();
			start();
		},
		pause: () => {
			if (userPaused) return;
			userPaused = true;
			report();
			stop();
		}
	});

	return {
		video,
		get running() {
			return running;
		},
		start,
		stop,
		rest: () => {
			userPaused = true;
			report();
			stop();
		},
		setReady,
		checkReady: () => {
			if (!ready && video.currentTime > 0 && video.readyState >= 2) setReady(true);
		},
		dispose: () => {
			stop();
			disposed = true;
			gate.dispose();
			video.removeAttribute('src');
			video.load();
			video.remove();
		}
	};
}
