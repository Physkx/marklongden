struct Weave {
	ink: vec3f,
	solidRanks: f32,
	size: vec2f,
}
@group(0) @binding(0) var<uniform> weave: Weave;
@group(0) @binding(1) var backing: texture_2d<f32>;
@group(0) @binding(2) var linearFilter: sampler;

fn bayerRank(cell: vec2u) -> u32 {
	let y = cell.y;
	let d = cell.x ^ y;
	return ((d & 1u) << 5u) | ((y & 1u) << 4u) | ((d & 2u) << 2u) | ((y & 2u) << 1u) | ((d & 4u) >> 1u) | ((y & 4u) >> 2u);
}

fn masked(position: vec4f, colour: vec3f) -> vec4f {
	let solid = f32(bayerRank(vec2u(position.xy))) < weave.solidRanks;
	return select(vec4f(0.0), vec4f(colour, 1.0), solid);
}

@fragment fn paper(@builtin(position) position: vec4f) -> @location(0) vec4f {
	return masked(position, weave.ink);
}

@fragment fn flow(@builtin(position) position: vec4f) -> @location(0) vec4f {
	return masked(position, textureSample(backing, linearFilter, position.xy / weave.size).rgb);
}
