import type { Attachment } from 'svelte/attachments';

import { filmPlayback, type FilmHooks } from '#lib/attachments/film-playback.js';
import type { PlateFilmMeta } from '#lib/content/film-meta.js';
import { CELL, INK_GAMMA, LEVELS, PAPER_FLOOR } from '#lib/dither.js';
import type { createFilm } from '#lib/shaders/film.js';
import { readRamp } from '#lib/shaders/palette.js';
import { observeActive } from '#lib/viewport-gate.js';

const SEAM_FADE = 0.9;
type Stage = Awaited<ReturnType<typeof createFilm>>;

export function plateFilm(
	name: string,
	meta: PlateFilmMeta,
	[width, height]: readonly [number, number],
	hooks: FilmHooks = {}
): Attachment<HTMLElement> {
	return (container) => {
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
		let forceWebGL = false;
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
				if (!stage) forceWebGL = false;
				if (playback.running || stage || video.currentTime > 0) paint(true);
				schedule();
			} else {
				cancel();
				building?.abort();
				building = undefined;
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
			stage?.canvas.remove();
			stage?.dispose();
			stage = undefined;
		}

		function recover() {
			drop();
			if (forceWebGL) {
				playback.stop();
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
				const next = await createFilm({ video, seam, params }, hadSeam, forceWebGL, request.signal);
				if (request.signal.aborted) {
					next.dispose();
					return;
				}
				stage = next;
				building = undefined;
				next.lost.addEventListener('abort', recover, { once: true });
				if (next.lost.aborted) {
					recover();
					return;
				}
				container.append(next.canvas);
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
		};
	};
}
