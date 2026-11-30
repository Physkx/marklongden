import type { Node } from '#lib/three-gpu.js';

import type { HeightNode } from './liquid-solver.js';

type ThreeGpu = typeof import('#lib/three-gpu.js');

type Vec3 = readonly [number, number, number];

type Finish = {
	ramp: readonly [Vec3, Vec3, Vec3, Vec3, Vec3];
	glint: Vec3;
	fringeWarm: Vec3;
	fringeCool: Vec3;
	glintLift: number;
	glintMix: number;
	opacity: number;
};

export type SurfaceInputs = {
	height: HeightNode;
	texel: Node<'vec2'>;
	themeMix: Node<'float'>;
	intensity: Node<'float'>;
	clock: Node<'float'>;
};

const RELIEF_SPAN = 3;
const BODY_TONE = 0.02;
const RIM_LOW = 0.06;
const RIM_HIGH = 0.96;
const RIM_TONE = 0.36;
const SHEEN_TONE = 0.08;
const SHEEN_POWER = 5;
const GLINT_POWER = 20;
const GRAIN = 0.035;
const FRINGE_BAND = 0.12;
const FRINGE_MIX = 0.9;
const COVER_LOW = 0.01;
const COVER_HIGH = 0.1;

const LIGHT_Y = 1 / Math.sqrt(5);
const LIGHT_Z = 2 / Math.sqrt(5);

function rgb(hex: string): Vec3 {
	const value = Number.parseInt(hex.slice(1), 16);
	return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

const GOLD: Finish = {
	ramp: [rgb('#070502'), rgb('#33270f'), rgb('#96763f'), rgb('#c9a86a'), rgb('#f0dcab')],
	glint: rgb('#fff4d2'),
	fringeWarm: rgb('#c9a86a'),
	fringeCool: rgb('#b9774d'),
	glintLift: 0.3,
	glintMix: 0.85,
	opacity: 1
};

const CRIMSON: Finish = {
	ramp: [rgb('#ede4e1'), rgb('#e2cfcb'), rgb('#bd8a85'), rgb('#944a46'), rgb('#5c1f1f')],
	glint: rgb('#7d2e2e'),
	fringeWarm: rgb('#944a46'),
	fringeCool: rgb('#b4687a'),
	glintLift: 0.4,
	glintMix: 0.65,
	opacity: 1
};

export function liquidSurface(GPU: ThreeGpu, inputs: SurfaceInputs): Node<'vec4'> {
	const at = GPU.uv();
	const one = GPU.float(1);
	const heightAt = (where: Node<'vec2'>) => inputs.height.sample(where).x;

	const lit = inputs.themeMix;
	const tint = (pick: (finish: Finish) => Vec3) => {
		const gold = pick(GOLD);
		const crimson = pick(CRIMSON);
		return GPU.mix(GPU.vec3(gold[0], gold[1], gold[2]), GPU.vec3(crimson[0], crimson[1], crimson[2]), lit);
	};
	const blend = (pick: (finish: Finish) => number) => GPU.mix(pick(GOLD), pick(CRIMSON), lit);

	const reach = inputs.texel.mul(RELIEF_SPAN);
	const surface = heightAt(at);
	const left = heightAt(at.sub(GPU.vec2(reach.x, 0)));
	const right = heightAt(at.add(GPU.vec2(reach.x, 0)));
	const above = heightAt(at.sub(GPU.vec2(0, reach.y)));
	const below = heightAt(at.add(GPU.vec2(0, reach.y)));

	const normal = GPU.normalize(
		GPU.vec3(right.sub(left), below.sub(above), surface.mul(surface).mul(surface).add(0.0001))
	);
	const rim = GPU.smoothstep(RIM_LOW, RIM_HIGH, one.sub(GPU.abs(normal.z)));
	const facing = normal.y.mul(LIGHT_Y).add(normal.z.mul(LIGHT_Z)).mul(0.5).add(0.5);
	const sheen = GPU.pow(facing, SHEEN_POWER);
	const glint = GPU.smoothstep(0.2, 1, GPU.pow(facing, GLINT_POWER));

	const cell = at.div(inputs.texel);
	const grain = GPU.fract(GPU.sin(GPU.dot(cell, GPU.vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);

	const tone = GPU.clamp(
		rim
			.mul(RIM_TONE)
			.add(sheen.mul(SHEEN_TONE))
			.add(glint.mul(blend((finish) => finish.glintLift)))
			.add(grain.mul(GRAIN))
			.add(BODY_TONE),
		0,
		1
	);

	const lower = GPU.mix(tint((finish) => finish.ramp[0]), tint((finish) => finish.ramp[1]), GPU.smoothstep(0, 0.25, tone));
	const middle = GPU.mix(lower, tint((finish) => finish.ramp[2]), GPU.smoothstep(0.25, 0.5, tone));
	const upper = GPU.mix(middle, tint((finish) => finish.ramp[3]), GPU.smoothstep(0.5, 0.75, tone));
	const ramped = GPU.mix(upper, tint((finish) => finish.ramp[4]), GPU.smoothstep(0.75, 1, tone));

	const shone = GPU.mix(
		ramped,
		tint((finish) => finish.glint),
		GPU.smoothstep(0.55, 1, glint).mul(blend((finish) => finish.glintMix))
	);

	const shimmer = GPU.cos(facing.mul(8).sub(at.y.mul(3)).add(inputs.clock.mul(2))).mul(0.5).add(0.5);
	const fringe = GPU.mix(tint((finish) => finish.fringeWarm), tint((finish) => finish.fringeCool), shimmer);
	const thin = one.sub(GPU.smoothstep(0, FRINGE_BAND, surface));
	const colour = GPU.mix(shone, fringe, thin.mul(FRINGE_MIX));

	const alpha = GPU.clamp(
		GPU.smoothstep(COVER_LOW, COVER_HIGH, surface)
			.mul(blend((finish) => finish.opacity))
			.mul(inputs.intensity),
		0,
		1
	);
	return GPU.vec4(colour.mul(alpha), alpha);
}
