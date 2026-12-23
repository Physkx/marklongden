import { observeActive } from '#lib/viewport-gate.js';

export type FilmHooks = {
	autoplay?: boolean;
	scored?: boolean;
	onMutedChange?: (muted: boolean) => void;
	onReadyChange?: (ready: boolean) => void;
	onPlayingChange?: (playing: boolean) => void;
	onControls?: (controls: FilmControls) => void;
};

export type FilmControls = {
	play: () => void;
	pause: () => void;
	toggleSound: () => void;
};

export type PlaybackOptions = {
	loop: boolean;
	video?: HTMLVideoElement;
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
	const video = options.video ?? document.createElement('video');
	video.muted = !hooks.scored;
	video.playsInline = true;
	video.setAttribute('playsinline', '');
	video.loop = options.loop;
	video.preload = 'none';
	video.src = `/films/${name}.mp4`;

	let disposed = false;
	let running = false;
	let ready = false;
	let userPaused = hooks.scored || hooks.autoplay === false;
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
		video.play().catch((error: DOMException) => {
			if (error.name !== 'AbortError') rest();
		});
	}

	function stop() {
		if (!video.paused && !video.ended) video.pause();
		if (!running) return;
		running = false;
		options.halt?.();
	}

	function rest() {
		userPaused = true;
		report();
		stop();
	}

	function reportMuted() {
		hooks.onMutedChange?.(video.muted);
	}

	const gate = observeActive(container, (active) => (active ? start() : stop()), {
		rootMargin: hooks.scored ? '0px' : '200px'
	});

	if (hooks.scored) {
		reportMuted();
		video.addEventListener('volumechange', reportMuted);
	}
	report();
	hooks.onControls?.({
		play: () => {
			if (!userPaused) return;
			userPaused = false;
			report();
			start();
		},
		pause: () => {
			if (!userPaused) rest();
		},
		toggleSound: () => {
			if (hooks.scored) video.muted = !video.muted;
		}
	});

	return {
		video,
		get running() {
			return running;
		},
		start,
		stop,
		rest,
		setReady,
		checkReady: () => {
			if (!ready && video.currentTime > 0 && video.readyState >= 2) setReady(true);
		},
		dispose: () => {
			stop();
			disposed = true;
			gate.dispose();
			video.removeEventListener('volumechange', reportMuted);
			video.removeAttribute('src');
			video.load();
		}
	};
}
