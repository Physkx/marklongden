import type { Node } from '#lib/three-gpu.js';

type ThreeGpu = typeof import('#lib/three-gpu.js');
type Renderer = InstanceType<ThreeGpu['WebGPURenderer']>;

export type HeightNode = { sample: (at: Node<'vec2'>) => Node<'vec4'> };

export type LiquidDrive = {
	time: number;
	fromX: number;
	fromY: number;
	toX: number;
	toY: number;
	brush: number;
	shiftY: number;
	scroll: number;
};

export type LiquidField = {
	readonly heightNode: HeightNode;
	readonly texel: Node<'vec2'>;
	resize(width: number, height: number, pixelRatio: number): void;
	step(drive: LiquidDrive): void;
	dispose(): void;
};

export const STEP_SECONDS = 1 / 120;

const MAX_CELLS = 3_200_000;

const STENCIL = 7;
const CREEP = 0.44;

const FADE = 0.6;
const SCROLL_FADE = 3.2;

const BRUSH_THIN = 17;
const BRUSH_WIDE = 25;
const BRUSH_RAGGED = 7;

const NOISE_SIZE = 256;
const NOISE_LATTICE = 16;
const NOISE_TILE = 1536;
const NOISE_DRIFT = 0.004;
const NOISE_OCTAVES: ReadonlyArray<readonly [number, number]> = [
	[1, 0.5],
	[3, 0.5 / 3],
	[9, 0.5 / 9]
];
const NOISE_TOTAL = NOISE_OCTAVES.reduce((sum, [, weight]) => sum + weight, 0);
const NOISE_EDGE = 0.34;

function seededRandom(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

function tileableNoise(): Uint8Array<ArrayBuffer> {
	const random = seededRandom(0x51ed270b);
	const lattice = Array.from({ length: 3 }, () =>
		Float32Array.from({ length: NOISE_LATTICE * NOISE_LATTICE }, random)
	);
	const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
	const sharpen = (value: number) =>
		ease(Math.min(1, Math.max(0, (value - 0.5) / (NOISE_EDGE * 2) + 0.5)));
	const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
	const cell = NOISE_SIZE / NOISE_LATTICE;
	for (let y = 0; y < NOISE_SIZE; y++) {
		const row = Math.floor(y / cell);
		const blendY = ease(y / cell - row);
		for (let x = 0; x < NOISE_SIZE; x++) {
			const column = Math.floor(x / cell);
			const blendX = ease(x / cell - column);
			const nextColumn = (column + 1) % NOISE_LATTICE;
			const nextRow = (row + 1) % NOISE_LATTICE;
			const index = (y * NOISE_SIZE + x) * 4;
			for (let channel = 0; channel < 3; channel++) {
				const values = lattice[channel];
				const top =
					values[row * NOISE_LATTICE + column] * (1 - blendX) +
					values[row * NOISE_LATTICE + nextColumn] * blendX;
				const bottom =
					values[nextRow * NOISE_LATTICE + column] * (1 - blendX) +
					values[nextRow * NOISE_LATTICE + nextColumn] * blendX;
				data[index + channel] = Math.round(sharpen(top * (1 - blendY) + bottom * blendY) * 255);
			}
			data[index + 3] = 255;
		}
	}
	return data;
}

function heightTarget(GPU: ThreeGpu) {
	return new GPU.RenderTarget(1, 1, {
		type: GPU.HalfFloatType,
		minFilter: GPU.LinearFilter,
		magFilter: GPU.LinearFilter,
		wrapS: GPU.ClampToEdgeWrapping,
		wrapT: GPU.ClampToEdgeWrapping,
		generateMipmaps: false,
		depthBuffer: false,
		stencilBuffer: false
	});
}

export function createLiquidField(GPU: ThreeGpu, renderer: Renderer): LiquidField {
	let read = heightTarget(GPU);
	let write = heightTarget(GPU);

	const noiseTexture = new GPU.DataTexture(tileableNoise(), NOISE_SIZE, NOISE_SIZE);
	noiseTexture.wrapS = GPU.RepeatWrapping;
	noiseTexture.wrapT = GPU.RepeatWrapping;
	noiseTexture.minFilter = GPU.LinearFilter;
	noiseTexture.magFilter = GPU.LinearFilter;
	noiseTexture.needsUpdate = true;

	const previous = GPU.texture(read.texture);
	const heightNode = GPU.texture(read.texture);
	const noise = GPU.texture(noiseTexture);

	const view = GPU.uniform(new GPU.Vector2(1, 1));
	const texel = GPU.uniform(new GPU.Vector2(1, 1));
	const clock = GPU.uniform(0);
	const from = GPU.uniform(new GPU.Vector2(0, 0));
	const to = GPU.uniform(new GPU.Vector2(0, 0));
	const brush = GPU.uniform(0);
	const shift = GPU.uniform(0);
	const scroll = GPU.uniform(0);

	const one = GPU.float(1);
	const at = GPU.uv();
	const point = at.mul(view);
	const anchored = GPU.vec2(at.x, at.y.add(shift.div(view.y)));
	const reach = GPU.vec2(STENCIL, STENCIL).div(view);
	const heightAt = (where: Node<'vec2'>) => previous.sample(where).x;
	const within = (where: Node<'vec2'>) =>
		GPU.step(0, where.x)
			.mul(GPU.step(where.x, 1))
			.mul(GPU.step(0, where.y))
			.mul(GPU.step(where.y, 1));

	const centre = heightAt(anchored);
	const left = heightAt(anchored.sub(GPU.vec2(reach.x, 0)));
	const right = heightAt(anchored.add(GPU.vec2(reach.x, 0)));
	const above = heightAt(anchored.sub(GPU.vec2(0, reach.y)));
	const below = heightAt(anchored.add(GPU.vec2(0, reach.y)));

	const depth = centre.mul(centre).add(0.001);
	const slope = GPU.vec2(right.sub(left), below.sub(above));
	const uphill = slope.div(GPU.sqrt(GPU.dot(slope, slope).add(depth.mul(depth))));

	const grain = point.div(NOISE_TILE);
	const flow = clock.mul(NOISE_DRIFT);
	let layered: Node<'vec3'> = GPU.vec3(0, 0, 0);
	for (const [frequency, weight] of NOISE_OCTAVES) {
		const scaled = grain.mul(frequency);
		const first = noise.sample(scaled.add(GPU.vec2(flow, 0))).xyz;
		const second = noise.sample(GPU.vec2(scaled.y.add(0.37), scaled.x.sub(flow).add(0.61))).xyz;
		layered = layered.add(first.add(second).mul(weight * 0.5));
	}
	const spice = layered.div(NOISE_TOTAL);

	const heading = spice.x.mul(Math.PI * 4);
	const swirl = GPU.vec2(GPU.cos(heading), GPU.sin(heading));

	const source = anchored.add(uphill.add(swirl).mul(CREEP).div(view));
	const carried = heightAt(source).mul(within(source));

	const stroke = to.sub(from);
	const along = GPU.clamp(
		GPU.dot(point.sub(from), stroke).div(GPU.max(GPU.dot(stroke, stroke), 0.0001)),
		0,
		1
	);
	const gap = GPU.length(point.sub(from.add(stroke.mul(along))));
	const radius = GPU.max(
		GPU.mix(BRUSH_THIN, BRUSH_WIDE, one.sub(carried)).add(spice.y.sub(0.5).mul(BRUSH_RAGGED)),
		1
	);
	const painted = one
		.sub(GPU.smoothstep(radius.mul(0.2), radius, gap))
		.mul(spice.z.mul(0.5).add(0.5))
		.mul(brush);

	const fade = GPU.float(FADE).add(scroll.mul(SCROLL_FADE)).mul(STEP_SECONDS);
	const height = GPU.clamp(GPU.max(painted, carried.sub(fade)), 0, 1);

	const material = new GPU.NodeMaterial();
	material.blending = GPU.NoBlending;
	material.depthTest = false;
	material.depthWrite = false;
	material.fragmentNode = GPU.vec4(height, 0, 0, 1);
	const quad = new GPU.QuadMesh(material);

	let needsClear = true;

	return {
		heightNode,
		texel,
		resize(width, height, pixelRatio) {
			const fit = Math.min(1, Math.sqrt(MAX_CELLS / (width * height * pixelRatio * pixelRatio)));
			const columns = Math.max(1, Math.round(width * pixelRatio * fit));
			const rows = Math.max(1, Math.round(height * pixelRatio * fit));
			view.value.set(width, height);
			texel.value.set(1 / columns, 1 / rows);
			if (read.width === columns && read.height === rows) return;
			read.setSize(columns, rows);
			write.setSize(columns, rows);
			needsClear = true;
		},
		step(drive) {
			if (needsClear) {
				for (const target of [read, write]) {
					renderer.setRenderTarget(target);
					renderer.clear();
				}
				needsClear = false;
			}
			clock.value = drive.time;
			from.value.set(drive.fromX, drive.fromY);
			to.value.set(drive.toX, drive.toY);
			brush.value = drive.brush;
			shift.value = drive.shiftY;
			scroll.value = drive.scroll;

			previous.value = read.texture;
			renderer.setRenderTarget(write);
			quad.render(renderer);
			renderer.setRenderTarget(null);
			const filled = write;
			write = read;
			read = filled;
			heightNode.value = read.texture;
		},
		dispose() {
			material.dispose();
			noiseTexture.dispose();
			read.dispose();
			write.dispose();
		}
	};
}
