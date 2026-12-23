struct Params {
	size: vec2f,
	scale: vec2f,
	offset: vec2f,
	pointer: vec2f,
	velocity: vec2f,
	hover: f32,
	time: f32,
	paper: vec4f,
}
@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var image: texture_2d<f32>;
@group(0) @binding(2) var nearest: sampler;

fn plate(p: vec2f) -> vec4f {
	let q = (p - u.offset) / u.scale;
	if (any(q < vec2f(0.0)) || any(q > vec2f(1.0))) { return u.paper; }
	return textureSampleLevel(image, nearest, q, 0.0);
}

@fragment fn fragment(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = vec2f(position.x, u.size.y - position.y) / u.size;
	return effect(vec2f(uv.x, 1.0 - uv.y));
}
