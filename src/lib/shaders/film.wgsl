struct Params {
	frame: vec4f,
	ink: vec4f,
	stops: array<vec4f, 5>,
}
@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var film: texture_2d<f32>;
@group(0) @binding(2) var seam: texture_2d<f32>;
@group(0) @binding(3) var filtering: sampler;

fn bayer2(p: vec2f) -> f32 {
	let cell = floor(p);
	return fract(cell.x * 0.5 + cell.y * cell.y * 0.75);
}

@fragment fn fragment(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let cell = floor(vec2f(pos.x, u.frame.y - pos.y) / u.frame.z);
	let center = (cell + 0.5) * u.frame.z / u.frame.xy;
	let uv = vec2f(center.x, 1.0 - center.y);
	let rgb = mix(textureSample(film, filtering, uv), textureSample(seam, filtering, uv), u.frame.w);
	let grey = dot(rgb.rgb, vec3f(0.299, 0.587, 0.114));
	let n = clamp((grey - u.ink.x) / max(u.ink.y - u.ink.x, 0.001), 0.0, 1.0);
	let lum = max(0.0, (pow(1.0 - n, u.ink.z) - u.ink.w) / (1.0 - u.ink.w));
	let bayer = (bayer2(cell * 0.25) * 0.25 + bayer2(cell * 0.5)) * 0.25 + bayer2(cell);
	return u.stops[u32(floor(clamp(lum + (bayer - 0.5) / 4.0, 0.0, 1.0) * 4.0 + 0.5))];
}
