import type { Attachment } from 'svelte/attachments';

import { filmPlayback, type FilmHooks } from '#lib/attachments/film-playback.js';
import type { PlateFilmMeta } from '#lib/content/film-meta.js';
import { CELL, INK_GAMMA, PAPER_FLOOR } from '#lib/dither.js';
import { createPaletteBinding, ditherIndex } from '#lib/shaders/palette.js';
import {
	createShaderSurface,
	reportThreeFailure,
	withThree,
	type ThreeGpu
} from '#lib/shaders/surface.js';
import type { Node } from '#lib/three-gpu.js';

type Texture = InstanceType<ThreeGpu['Texture']>;

const SEAM_FADE = 0.9;

type FilmInputs = {
	resolution: Node<'vec2'>;
	pixelSize: Node<'float'>;
	film: Texture;
	seam: Texture;
	seamMix: Node<'float'>;
	inkRange: Node<'vec2'>;
	paletteAt: (index: Node<'float'>) => Node<'color'>;
};

type StageSetup = {
	width: number;
	height: number;
	meta: PlateFilmMeta;
	video: HTMLVideoElement;
	seamCanvas: HTMLCanvasElement;
	onLost: (stage: Stage) => void;
	onThemeChange: () => void;
};

type Stage = {
	draw: (seamMix: number) => void;
	run: (frame: (() => void) | null) => void;
	refreshFilm: () => void;
	refreshSeam: () => void;
	dispose: () => void;
};

function filmFragment(GPU: ThreeGpu, inputs: FilmInputs): Node<'vec4'> {
	const { resolution, pixelSize, film, seam, seamMix, inkRange, paletteAt } = inputs;
	const vUv = GPU.uv();

	const cellSize = pixelSize.div(resolution);
	const snapped = cellSize.mul(GPU.floor(vUv.div(cellSize)).add(0.5));

	const texel = GPU.mix(GPU.texture(film, snapped), GPU.texture(seam, snapped), seamMix);
	const grey = GPU.dot(texel.rgb, GPU.vec3(0.299, 0.587, 0.114));

	const n = GPU.clamp(grey.sub(inkRange.x).div(GPU.max(inkRange.y.sub(inkRange.x), 0.001)), 0, 1);
	const ink = GPU.pow(GPU.float(1).sub(n), INK_GAMMA);
	const lum = GPU.max(0, ink.sub(PAPER_FLOOR).div(GPU.float(1).sub(PAPER_FLOOR)));

	const cell = GPU.floor(vUv.mul(resolution).div(pixelSize));
	return GPU.vec4(paletteAt(ditherIndex(GPU, lum, cell)), 1);
}

async function createStage(GPU: ThreeGpu, container: HTMLElement, setup: StageSetup): Promise<Stage> {
	const { width, height, meta, video, seamCanvas } = setup;
	let stage: Stage | undefined;

	const surface = await createShaderSurface(GPU, container, {
		powerPreference: 'low-power',
		width,
		height,
		pixelated: true,
		onLost: () => {
			if (stage) setup.onLost(stage);
		}
	});

	const relay = document.createElement('canvas');
	const relayCtx = relay.getContext('2d');
	const film = new GPU.Texture(relay);
	const seam = new GPU.CanvasTexture(seamCanvas);
	for (const texture of [film, seam]) {
		texture.colorSpace = GPU.NoColorSpace;
		texture.wrapS = GPU.ClampToEdgeWrapping;
		texture.wrapT = GPU.ClampToEdgeWrapping;
		texture.minFilter = GPU.LinearFilter;
		texture.magFilter = GPU.LinearFilter;
		texture.generateMipmaps = false;
	}

	let frameWaiting = false;
	const relayFrame = () => {
		if (!relayCtx || !video.videoWidth || video.readyState < 2) return;
		if (relay.width !== video.videoWidth || relay.height !== video.videoHeight) {
			relay.width = video.videoWidth;
			relay.height = video.videoHeight;
		}
		relayCtx.drawImage(video, 0, 0);
		film.needsUpdate = true;
		frameWaiting = false;
	};

	const decodedFrames = typeof video.requestVideoFrameCallback === 'function';
	let frameRequest = 0;
	let watching = decodedFrames;
	const watchFrames = () => {
		frameRequest = video.requestVideoFrameCallback(() => {
			frameWaiting = true;
			if (watching) watchFrames();
		});
	};
	if (decodedFrames) watchFrames();

	const palette = createPaletteBinding(container, GPU, {
		darkStop0: '--fig-page',
		onChange: setup.onThemeChange
	});

	const seamMix = GPU.uniform(0);
	const drawFilm = surface.pass(
		filmFragment(GPU, {
			resolution: GPU.uniform(new GPU.Vector2(width, height)),
			pixelSize: GPU.uniform(CELL),
			film,
			seam,
			seamMix,
			inkRange: GPU.uniform(new GPU.Vector2(meta.inkMin, meta.inkMax)),
			paletteAt: palette.paletteAt
		})
	);

	stage = {
		draw: (mix) => {
			seamMix.value = mix;
			if (frameWaiting || !decodedFrames) relayFrame();
			drawFilm();
		},
		run: surface.run,
		refreshFilm: () => {
			frameWaiting = true;
		},
		refreshSeam: () => {
			seam.needsUpdate = true;
		},
		dispose: () => {
			if (watching) {
				watching = false;
				video.cancelVideoFrameCallback(frameRequest);
			}
			palette.dispose();
			film.dispose();
			seam.dispose();
			surface.dispose();
		}
	};
	return stage;
}

export function plateFilm(
	name: string,
	meta: PlateFilmMeta,
	[width, height]: readonly [number, number],
	hooks: FilmHooks = {}
): Attachment<HTMLElement> {
	return withThree((container, GPU) => {
		let destroyed = false;
		let stage: Stage | undefined;
		let building = false;
		let seamHeld = false;
		let seamActive = false;
		let seamMix = 0;

		const playback = filmPlayback(container, name, hooks, {
			loop: meta.mode === 'loop',
			run: () => {
				if (!stage) {
					buildStage();
					return;
				}
				if (video.ended) wrap();
				stage.run(tick);
			},
			halt: () => stage?.run(null)
		});
		const { video } = playback;

		const seamCanvas = document.createElement('canvas');
		seamCanvas.width = width;
		seamCanvas.height = height;
		const seamCtx = seamCanvas.getContext('2d');
		if (seamCtx) {
			seamCtx.fillStyle = '#ffffff';
			seamCtx.fillRect(0, 0, width, height);
		}

		function repaint() {
			if (!stage) return;
			if (video.readyState >= 2) stage.refreshFilm();
			stage.draw(seamMix);
		}

		function advanceSeam() {
			if (!seamActive) return;
			const t = 1 - video.currentTime / SEAM_FADE;
			if (t <= 0) {
				seamActive = false;
				seamMix = 0;
				return;
			}
			const m = Math.min(1, t);
			seamMix = m * m * (3 - 2 * m);
		}

		function tick() {
			if (!stage) return;
			advanceSeam();
			stage.draw(seamMix);
			playback.checkReady();
		}

		function holdSeam() {
			if (seamHeld) return true;
			if (!seamCtx || !video.videoWidth || video.readyState < 2) return false;
			seamCtx.drawImage(video, 0, 0, width, height);
			stage?.refreshSeam();
			seamHeld = true;
			return true;
		}

		function wrap() {
			const held = holdSeam();
			seamActive = held;
			seamMix = held ? 1 : 0;
			video.currentTime = 0;
		}

		function loseStage(lost: Stage) {
			if (stage !== lost) return;
			playback.stop();
			playback.setReady(false);
			stage = undefined;
			lost.dispose();
		}

		function buildStage() {
			if (destroyed || stage || building) return;
			building = true;
			createStage(GPU, container, {
				width,
				height,
				meta,
				video,
				seamCanvas,
				onLost: loseStage,
				onThemeChange: repaint
			})
				.then((built) => {
					building = false;
					if (destroyed) {
						built.dispose();
						return;
					}
					stage = built;
					if (!playback.running) return;
					if (video.ended) wrap();
					built.run(tick);
				})
				.catch((error) => {
					building = false;
					reportThreeFailure(error);
				});
		}

		const onEnded = () => {
			holdSeam();
			if (meta.mode === 'once') {
				playback.rest();
				repaint();
				return;
			}
			if (!playback.running) return;
			wrap();
			video.play().catch(() => {});
		};
		video.addEventListener('ended', onEnded);

		buildStage();

		return () => {
			destroyed = true;
			video.removeEventListener('ended', onEnded);
			playback.dispose();
			stage?.dispose();
			stage = undefined;
		};
	});
}
