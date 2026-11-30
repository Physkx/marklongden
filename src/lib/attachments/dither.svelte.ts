import type { Attachment } from 'svelte/attachments';

import { CELL } from '#lib/dither.js';
import { bayer8, createPaletteBinding, ditherIndex, type PaletteBinding } from '#lib/shaders/palette.js';
import {
	createShaderSurface,
	reportThreeFailure,
	withThree,
	type ShaderSurface,
	type ThreeGpu
} from '#lib/shaders/surface.js';
import type { Node, UniformNode } from '#lib/three-gpu.js';

export const GALAXY_SRC = '/galaxy-ngc1300.webp';

type GalaxyTexture = ReturnType<InstanceType<ThreeGpu['TextureLoader']>['load']>;
type FieldTexture = InstanceType<ThreeGpu['Texture']>;
type FloatUniform = UniformNode<'float'>;
type Vec2Uniform = UniformNode<'vec2'>;

const REVEAL_PEAK = 0.8;

const STORE_SCALE = 0.5;

const TIDE_SLOW = 22;
const TIDE_FAST = 13.7;
const TIDE_MIX = 0.25;
const TIDE_RISE = 0.4;
const TIDE_FLOOR = 0.03;

const CUT_CLOSED = 0.95;
const CUT_OPEN = 0.18;

function skewedCycle(phase: number, rise: number): number {
	const p = phase - Math.floor(phase);
	const shaped = p < rise ? (p / rise) * 0.5 : 0.5 + ((p - rise) / (1 - rise)) * 0.5;
	return (1 - Math.cos(shaped * Math.PI * 2)) / 2;
}

function revealTide(time: number): number {
	const wave =
		skewedCycle(time / TIDE_SLOW, TIDE_RISE) * (1 - TIDE_MIX) +
		skewedCycle(time / TIDE_FAST, TIDE_RISE) * TIDE_MIX;
	return TIDE_FLOOR + (1 - TIDE_FLOOR) * wave;
}

const POINTER_TAU = 0.08;
const POINTER_ENTER = 0.38;
const POINTER_EXIT = 0.26;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInExpo = (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * (t - 1)));

const TOUCH_HOLD = 0.9;

const TEAR_GAIN = 0.2;
const TEAR_MAX = 0.35;

const WAVE_SPEED = 0.035;
const WAVE_FREQUENCY = 2.6;
const WAVE_AMPLITUDE = 0.32;
const WARP_AMOUNT = 0.055;
const NOISE_MIX = 0.5;
const MOUSE_RADIUS = 0.11;
const OCTAVES = 4;

const EXPOSURE = 1.5;
const REVEAL_STRENGTH = 0.7;
const REVEAL_REACH = 0.7;
const REVEAL_RADIUS = 0.22;
const REVEAL_FLOOR = 0.25;
const POINTER_FLOOR = 0.75;
const REVEAL_SOFTNESS = 0.28;

type FieldUniforms = {
	resolution: Vec2Uniform;
	time: FloatUniform;
	texAspect: FloatUniform;
	mousePos: Vec2Uniform;
	mouseAmount: FloatUniform;
	scrollProgress: FloatUniform;
};

type DitherUniforms = {
	resolution: Vec2Uniform;
	pixelSize: FloatUniform;
	revealCut: FloatUniform;
	pointer: Vec2Uniform;
	pointerAmount: FloatUniform;
	tearAxis: Vec2Uniform;
	tearStretch: FloatUniform;
	scrollProgress: FloatUniform;
};

type Stage = {
	surface: ShaderSurface;
	field: FieldUniforms;
	dither: DitherUniforms;
	resize: (width: number, height: number) => void;
	render: () => void;
	dispose: () => void;
};

function bottomLeftUv(GPU: ThreeGpu, resolution: Node<'vec2'>): Node<'vec2'> {
	const fragment = GPU.vec2(GPU.screenCoordinate.x, resolution.y.sub(GPU.screenCoordinate.y));
	return fragment.div(resolution);
}

function perlin(GPU: ThreeGpu, P: Node<'vec2'>): Node<'float'> {
	const mod289 = (x: Node<'vec4'>) => x.sub(GPU.floor(x.mul(1 / 289)).mul(289));
	const permute = (x: Node<'vec4'>) => mod289(x.mul(34).add(1).mul(x));
	const taylorInvSqrt = (r: Node<'vec4'>) => r.mul(-0.85373472095314).add(1.79284291400159);
	const fade = (t: Node<'vec2'>) => t.mul(t).mul(t).mul(t.mul(t.mul(6).sub(15)).add(10));

	const Pi = mod289(GPU.floor(P.xyxy).add(GPU.vec4(0, 0, 1, 1)));
	const Pf = GPU.fract(P.xyxy).sub(GPU.vec4(0, 0, 1, 1));
	const fx = Pf.xzxz;
	const fy = Pf.yyww;
	const i = permute(permute(Pi.xzxz).add(Pi.yyww));
	const gxRaw = GPU.fract(i.mul(1 / 41)).mul(2).sub(1);
	const gy = GPU.abs(gxRaw).sub(0.5);
	const gx = gxRaw.sub(GPU.floor(gxRaw.add(0.5)));
	const g00 = GPU.vec2(gx.x, gy.x);
	const g10 = GPU.vec2(gx.y, gy.y);
	const g01 = GPU.vec2(gx.z, gy.z);
	const g11 = GPU.vec2(gx.w, gy.w);
	const norm = taylorInvSqrt(
		GPU.vec4(GPU.dot(g00, g00), GPU.dot(g01, g01), GPU.dot(g10, g10), GPU.dot(g11, g11))
	);
	const n00 = GPU.dot(g00.mul(norm.x), GPU.vec2(fx.x, fy.x));
	const n10 = GPU.dot(g10.mul(norm.z), GPU.vec2(fx.y, fy.y));
	const n01 = GPU.dot(g01.mul(norm.y), GPU.vec2(fx.z, fy.z));
	const n11 = GPU.dot(g11.mul(norm.w), GPU.vec2(fx.w, fy.w));
	const fadeXy = fade(Pf.xy);
	const nX = GPU.mix(GPU.vec2(n00, n01), GPU.vec2(n10, n11), fadeXy.x);
	return GPU.mix(nX.x, nX.y, fadeXy.y).mul(2.3);
}

function fieldFragment(GPU: ThreeGpu, field: FieldUniforms, galaxy: GalaxyTexture): Node<'vec4'> {
	const { resolution, time, texAspect, mousePos, mouseAmount, scrollProgress } = field;

	const fbm = (start: Node<'vec2'>): Node<'float'> => {
		let p = start;
		let value: Node<'float'> = GPU.float(0);
		let amp: Node<'float'> = GPU.float(1);
		for (let octave = 0; octave < OCTAVES; octave++) {
			value = value.add(amp.mul(GPU.abs(perlin(GPU, p))));
			p = p.mul(WAVE_FREQUENCY);
			amp = amp.mul(WAVE_AMPLITUDE);
		}
		return value;
	};

	const uv = bottomLeftUv(GPU, resolution);
	const viewAspect = resolution.x.div(resolution.y);
	const p = uv.sub(0.5).mul(GPU.vec2(viewAspect, 1));

	const fieldRaw = fbm(p.add(fbm(p.sub(time.mul(WAVE_SPEED))))).toVar();

	const mouse = mousePos.div(resolution).sub(0.5).mul(GPU.vec2(1, -1));
	const mouseNdc = GPU.vec2(mouse.x.mul(viewAspect), mouse.y);
	const dent = GPU.float(0.5)
		.mul(mouseAmount)
		.mul(GPU.float(1).sub(GPU.smoothstep(0, MOUSE_RADIUS, GPU.length(p.sub(mouseNdc)))));
	const f = fieldRaw.sub(dent);

	const cover = viewAspect
		.greaterThan(texAspect)
		.select(GPU.vec2(1, texAspect.div(viewAspect)), GPU.vec2(viewAspect.div(texAspect), 1));
	const texUv = uv
		.sub(0.5)
		.mul(cover)
		.add(0.5)
		.add(f.sub(0.5).mul(WARP_AMOUNT))
		.add(GPU.vec2(0, scrollProgress.mul(0.08)));

	const sample = GPU.texture(galaxy, GPU.clamp(texUv, 0, 1)).rgb;
	const colour = sample.mul(f.sub(0.5).mul(NOISE_MIX).add(1));

	return GPU.vec4(colour.mul(STORE_SCALE), fieldRaw.mul(STORE_SCALE));
}

function ditherFragment(
	GPU: ThreeGpu,
	dither: DitherUniforms,
	fieldTexture: FieldTexture,
	palette: PaletteBinding
): Node<'vec4'> {
	const { resolution, pixelSize, revealCut, pointer, pointerAmount, tearAxis, tearStretch } = dither;
	const { scrollProgress } = dither;

	const vUv = bottomLeftUv(GPU, resolution);
	const cell = GPU.floor(vUv.mul(resolution).div(pixelSize));
	const corner = cell.mul(pixelSize);
	const cornerTexel = GPU.ivec2(GPU.vec2(corner.x, resolution.y.sub(1).sub(corner.y)));
	const src = GPU.textureLoad(fieldTexture, cornerTexel);

	const colour = src.rgb.div(STORE_SCALE);
	const lum = GPU.clamp(GPU.dot(colour.mul(EXPOSURE), GPU.vec3(0.299, 0.587, 0.114)), 0, 1).mul(
		GPU.float(1).sub(scrollProgress.mul(0.42))
	);

	const index = ditherIndex(GPU, lum, cell);

	const viewAspect = resolution.x.div(resolution.y);
	const p = vUv.sub(0.5).mul(GPU.vec2(viewAspect, 1));
	const m = pointer.div(resolution).sub(0.5).mul(GPU.vec2(1, -1));
	const reach = p.sub(GPU.vec2(m.x.mul(viewAspect), m.y));

	const offset = reach.sub(
		tearAxis.mul(GPU.dot(reach, tearAxis)).mul(GPU.float(1).sub(GPU.float(1).div(tearStretch)))
	);

	const falloff = GPU.smoothstep(0, REVEAL_RADIUS, GPU.length(offset));
	const near = pointerAmount.mul(GPU.float(1).sub(falloff));

	const revealFloor = GPU.mix(GPU.float(REVEAL_FLOOR), POINTER_FLOOR, near);
	const field = src.a.div(STORE_SCALE).mul(GPU.mix(revealFloor, 1, lum));

	const jitter = bayer8(GPU, cell.add(GPU.vec2(37, 11))).sub(0.5).mul(REVEAL_SOFTNESS);

	const mask = GPU.step(revealCut.sub(near.mul(REVEAL_REACH)), field.add(jitter));

	const revealed = GPU.mix(colour, palette.paletteRamp(lum), palette.inverted);

	return GPU.vec4(GPU.mix(palette.paletteAt(index), revealed, mask.mul(REVEAL_STRENGTH)), 1);
}

async function createStage(
	GPU: ThreeGpu,
	container: HTMLElement,
	galaxy: GalaxyTexture,
	onLost: (stage: Stage) => void
): Promise<Stage> {
	let stage: Stage | undefined;

	const surface = await createShaderSurface(GPU, container, {
		powerPreference: 'high-performance',
		onLost: () => {
			if (stage) onLost(stage);
		}
	});
	const { renderer } = surface;

	galaxy.anisotropy = renderer.getMaxAnisotropy();

	const target = new GPU.RenderTarget(1, 1, {
		minFilter: GPU.NearestFilter,
		magFilter: GPU.NearestFilter,
		depthBuffer: false,
		stencilBuffer: false
	});

	const palette = createPaletteBinding(container, GPU);

	const field: FieldUniforms = {
		resolution: GPU.uniform(new GPU.Vector2(1, 1)),
		time: GPU.uniform(0),
		texAspect: GPU.uniform(1),
		mousePos: GPU.uniform(new GPU.Vector2(0, 0)),
		mouseAmount: GPU.uniform(0),
		scrollProgress: GPU.uniform(0)
	};

	const dither: DitherUniforms = {
		resolution: GPU.uniform(new GPU.Vector2(1, 1)),
		pixelSize: GPU.uniform(CELL),
		revealCut: GPU.uniform(CUT_CLOSED),
		pointer: GPU.uniform(new GPU.Vector2(0, 0)),
		pointerAmount: GPU.uniform(0),
		tearAxis: GPU.uniform(new GPU.Vector2(0, 0)),
		tearStretch: GPU.uniform(1),
		scrollProgress: GPU.uniform(0)
	};

	const drawField = surface.pass(fieldFragment(GPU, field, galaxy), GPU.NoBlending);
	const drawDither = surface.pass(ditherFragment(GPU, dither, target.texture, palette));

	stage = {
		surface,
		field,
		dither,
		resize: (width, height) => {
			renderer.setSize(width, height, false);
			target.setSize(width, height);
			field.resolution.value.set(width, height);
			dither.resolution.value.set(width, height);
		},
		render: () => {
			drawField(target);
			drawDither();
		},
		dispose: () => {
			palette.dispose();
			target.dispose();
			surface.dispose();
		}
	};
	return stage;
}

export function ditherGalaxy(
	getScrollProgress: () => number,
	onReadyChange?: (ready: boolean) => void
): Attachment<HTMLElement> {
	return withThree((container, GPU) => {
		let destroyed = false;
		let stage: Stage | undefined;
		let building = false;
		let ready = false;
		let loaded = false;
		let onScreen = false;
		let running = false;
		let texAspect = 1;

		const setReady = (next: boolean) => {
			if (ready === next) return;
			ready = next;
			onReadyChange?.(next);
		};

		const timer = new GPU.Timer();
		timer.connect(document);

		const galaxy = new GPU.TextureLoader().load(
			GALAXY_SRC,
			(texture) => {
				if (destroyed) return;
				texAspect = texture.image.width / texture.image.height;
				loaded = true;
				start();
			},
			undefined,
			reportThreeFailure
		);
		galaxy.colorSpace = GPU.NoColorSpace;
		galaxy.wrapS = GPU.ClampToEdgeWrapping;
		galaxy.wrapT = GPU.ClampToEdgeWrapping;
		galaxy.minFilter = GPU.LinearMipmapLinearFilter;
		galaxy.magFilter = GPU.LinearFilter;
		galaxy.generateMipmaps = true;

		const pointerTarget = new GPU.Vector2(0, 0);
		const pointerFollow = new GPU.Vector2(0, 0);
		const tearAxis = new GPU.Vector2(0, 0);
		let tearStretch = 1;

		let engaged = 0;
		let amount = 0;
		let rampFrom = 0;
		let rampPhase = 1;
		let rampSeconds = 0;
		let placed = false;
		let touchId: number | null = null;
		let holdLeft = 0;

		const retarget = (next: number) => {
			if (next === engaged) return;
			engaged = next;
			rampFrom = amount;
			rampPhase = 0;
			rampSeconds = (next === 1 ? POINTER_ENTER : POINTER_EXIT) * Math.abs(next - rampFrom);
			if (rampSeconds <= 0) {
				amount = next;
				rampPhase = 1;
			}
		};

		const pointerSurface = container.parentElement ?? container;

		const aim = (event: PointerEvent) => {
			const rect = container.getBoundingClientRect();
			pointerTarget.set(event.clientX - rect.left, event.clientY - rect.top);
		};

		const onPointerDown = (event: PointerEvent) => {
			if (event.pointerType !== 'touch') return;
			touchId = event.pointerId;
			holdLeft = 0;
			aim(event);
			pointerFollow.copy(pointerTarget);
			placed = true;
			retarget(1);
		};

		const onPointerMove = (event: PointerEvent) => {
			if (event.pointerType === 'touch') {
				if (event.pointerId === touchId) aim(event);
				return;
			}

			aim(event);
			if (!placed) {
				pointerFollow.copy(pointerTarget);
				placed = true;
			}
			retarget(1);
		};

		const onPointerRelease = (event: PointerEvent) => {
			if (event.pointerId !== touchId) return;
			touchId = null;
			holdLeft = TOUCH_HOLD;
		};

		const onPointerLeave = (event: PointerEvent) => {
			if (event.pointerType === 'touch') return;
			retarget(0);
			placed = false;
		};

		pointerSurface.addEventListener('pointerdown', onPointerDown, { passive: true });
		pointerSurface.addEventListener('pointermove', onPointerMove, { passive: true });
		pointerSurface.addEventListener('pointerleave', onPointerLeave, { passive: true });
		window.addEventListener('pointerup', onPointerRelease, { passive: true });
		window.addEventListener('pointercancel', onPointerRelease, { passive: true });

		let elapsed = 0;

		const pushUniforms = ({ field, dither }: Stage, scrollProgress: number) => {
			field.time.value = elapsed;
			field.texAspect.value = texAspect;
			field.mouseAmount.value = amount;
			field.scrollProgress.value = scrollProgress;
			field.mousePos.value.copy(pointerFollow);

			dither.pointer.value.copy(pointerFollow);
			dither.pointerAmount.value = amount;
			dither.tearAxis.value.copy(tearAxis);
			dither.tearStretch.value = tearStretch;
			dither.scrollProgress.value = scrollProgress;
			dither.revealCut.value =
				CUT_CLOSED +
				(CUT_OPEN - CUT_CLOSED) * revealTide(elapsed) * REVEAL_PEAK * (1 - scrollProgress * 0.75);
		};

		const renderFrame = (timestamp: number) => {
			if (!stage) return;
			timer.update(timestamp);

			const scrollProgress = getScrollProgress();
			const dt = Math.min(timer.getDelta(), 0.1);
			elapsed += dt;

			if (holdLeft > 0) {
				holdLeft = Math.max(0, holdLeft - dt);
				if (holdLeft === 0) {
					retarget(0);
					placed = false;
				}
			}

			const previousX = pointerFollow.x;
			const previousY = pointerFollow.y;
			pointerFollow.lerp(pointerTarget, 1 - Math.exp(-dt / POINTER_TAU));

			if (rampPhase < 1) {
				rampPhase = Math.min(1, rampPhase + dt / rampSeconds);
				const eased = engaged === 1 ? easeOutExpo(rampPhase) : easeInExpo(rampPhase);
				amount = rampFrom + (engaged - rampFrom) * eased;
			}

			const height = Math.max(1, stage.dither.resolution.value.y);
			const speedX = (pointerFollow.x - previousX) / height / Math.max(dt, 1e-4);
			const speedY = -(pointerFollow.y - previousY) / height / Math.max(dt, 1e-4);
			const speed = Math.hypot(speedX, speedY);

			if (speed > 1e-3) {
				tearAxis.set(speedX / speed, speedY / speed);
				tearStretch = 1 + Math.min(speed * TEAR_GAIN, TEAR_MAX);
			} else {
				tearAxis.set(0, 0);
				tearStretch = 1;
			}

			pushUniforms(stage, scrollProgress);
			stage.render();
			setReady(true);
		};

		const start = () => {
			if (destroyed || running || !onScreen || !loaded) return;
			if (!stage) {
				buildStage();
				return;
			}
			running = true;
			timer.reset();
			stage.surface.run(renderFrame);
		};

		const stop = () => {
			if (!running) return;
			running = false;
			stage?.surface.run(null);
		};

		const resize = () => {
			if (!stage) return;
			stage.resize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
			if (loaded) stage.render();
		};

		const loseStage = (lost: Stage) => {
			if (stage !== lost) return;
			stop();
			setReady(false);
			stage = undefined;
			lost.dispose();
		};

		const buildStage = () => {
			if (destroyed || stage || building) return;
			building = true;
			createStage(GPU, container, galaxy, loseStage)
				.then((built) => {
					building = false;
					if (destroyed) {
						built.dispose();
						return;
					}
					stage = built;
					pushUniforms(built, getScrollProgress());
					resize();
					start();
				})
				.catch((error) => {
					building = false;
					reportThreeFailure(error);
				});
		};

		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(container);

		const visibility = new IntersectionObserver(
			([entry]) => {
				onScreen = entry.isIntersecting;
				if (onScreen) start();
				else stop();
			},
			{ threshold: 0 }
		);
		visibility.observe(container);

		buildStage();

		return () => {
			destroyed = true;
			stop();
			visibility.disconnect();
			resizeObserver.disconnect();
			pointerSurface.removeEventListener('pointerdown', onPointerDown);
			pointerSurface.removeEventListener('pointermove', onPointerMove);
			pointerSurface.removeEventListener('pointerleave', onPointerLeave);
			window.removeEventListener('pointerup', onPointerRelease);
			window.removeEventListener('pointercancel', onPointerRelease);
			timer.dispose();
			galaxy.dispose();
			stage?.dispose();
			stage = undefined;
		};
	});
}
