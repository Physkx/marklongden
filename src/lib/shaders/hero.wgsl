struct Params {
	frame: vec4f,
	pointer: vec4f,
	tear: vec4f,
	style: vec4f,
	stops: array<vec4f, 5>,
}
@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var img: texture_2d<f32>;
@group(0) @binding(2) var filtering: sampler;

@vertex fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
	return vec4f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0);
}

@fragment fn mip(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let size = max(textureDimensions(img) / 2u, vec2u(1u));
	return textureSampleLevel(img, filtering, pos.xy / vec2f(size), 0.0);
}

fn mod289(x: vec4f) -> vec4f {
	return x - floor(x * (1.0 / 289.0)) * 289.0;
}

fn permute(x: vec4f) -> vec4f {
	return mod289((x * 34.0 + 1.0) * x);
}

fn perlin(p: vec2f) -> f32 {
	let base = vec4f(0.0, 0.0, 1.0, 1.0);
	let lattice = mod289(floor(p.xyxy) + base);
	let f = fract(p.xyxy) - base;
	let i = permute(permute(lattice.xzxz) + lattice.yyww);
	let raw = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
	let gy = abs(raw) - 0.5;
	let gx = raw - floor(raw + 0.5);
	let norm = 1.79284291400159 - 0.85373472095314 * (gx * gx + gy * gy);
	let n = (gx * norm) * f.xzxz + (gy * norm) * f.yyww;
	let t = f.xy;
	let fade = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
	let nx = mix(n.xz, n.yw, fade.x);
	return mix(nx.x, nx.y, fade.y) * 2.3;
}

fn fbm(start: vec2f) -> f32 {
	var p = start;
	var value = 0.0;
	var amp = 1.0;
	for (var octave = 0; octave < 4; octave++) {
		value += amp * abs(perlin(p));
		p *= 2.6;
		amp *= 0.32;
	}
	return value;
}

fn pointerOffset(uv: vec2f) -> vec2f {
	let mouse = u.pointer.xy / u.frame.xy;
	return (uv - vec2f(mouse.x, 1.0 - mouse.y)) * vec2f(u.frame.x / u.frame.y, 1.0);
}

@fragment fn field(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let uv = vec2f(pos.x, u.frame.y - pos.y) / u.frame.xy;
	let aspect = u.frame.x / u.frame.y;
	let p = (uv - 0.5) * vec2f(aspect, 1.0);
	let raw = fbm(p + fbm(p - u.frame.z * 0.035));
	let dent = 0.5 * u.pointer.z * (1.0 - smoothstep(0.0, 0.11, length(pointerOffset(uv))));
	let warp = raw - dent - 0.5;
	let cover = min(vec2f(aspect / u.frame.w, u.frame.w / aspect), vec2f(1.0));
	let texUv = (uv - 0.5) * cover + 0.5 + warp * 0.055 + vec2f(0.0, u.pointer.w * 0.08);
	let colour = textureSample(img, filtering, clamp(texUv, vec2f(0.0), vec2f(1.0))).rgb;
	return vec4f(colour * (1.0 + warp * 0.5), raw) * 0.5;
}

fn bayer2(p: vec2f) -> f32 {
	let cell = floor(p);
	return fract(cell.x * 0.5 + cell.y * cell.y * 0.75);
}

fn bayer8(cell: vec2f) -> f32 {
	return (bayer2(cell * 0.25) * 0.25 + bayer2(cell * 0.5)) * 0.25 + bayer2(cell);
}

@fragment fn dither(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let pixel = vec2f(pos.x, u.frame.y - pos.y);
	let uv = pixel / u.frame.xy;
	let cell = floor(pixel / u.style.x);
	let corner = cell * u.style.x;
	let src = textureLoad(img, vec2i(vec2f(corner.x, u.frame.y - 1.0 - corner.y)), 0) * 2.0;
	let lum = clamp(dot(src.rgb * 1.5, vec3f(0.299, 0.587, 0.114)), 0.0, 1.0) * (1.0 - u.pointer.w * 0.42);
	let index = i32(floor(clamp(lum + (bayer8(cell) - 0.5) / 4.0, 0.0, 1.0) * 4.0 + 0.5));
	let reach = pointerOffset(uv);
	let offset = reach - u.tear.xy * dot(reach, u.tear.xy) * (1.0 - 1.0 / u.tear.z);
	let influence = u.pointer.z * (1.0 - smoothstep(0.0, 0.22, length(offset)));
	let strength = src.a * mix(mix(0.25, 0.75, influence), 1.0, lum);
	let jitter = (bayer8(cell + vec2f(37.0, 11.0)) - 0.5) * 0.28;
	let mask = step(u.tear.w - influence * 0.7, strength + jitter);
	let scaled = lum * 4.0;
	let whole = i32(floor(scaled));
	let ramp = mix(u.stops[whole].rgb, u.stops[min(whole + 1, 4)].rgb, fract(scaled));
	return vec4f(mix(u.stops[index].rgb, mix(src.rgb, ramp, u.style.y), mask * 0.7), 1.0);
}
