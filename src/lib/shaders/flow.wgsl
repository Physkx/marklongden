struct Frame {
	mouse: vec2f,
	previousMouse: vec2f,
	resolution: vec2f,
	time: f32,
}
struct Varying {
	@builtin(position) position: vec4f,
	@location(0) uv: vec2f,
}
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var source: texture_2d<f32>;
@group(0) @binding(2) var filtering: sampler;
@group(0) @binding(3) var trailMap: texture_2d<f32>;

fn corner(i: u32) -> vec2f {
	return vec2f(f32((i & 1u) << 2u) - 1.0, f32((i & 2u) << 1u) - 1.0);
}

@vertex fn screen(@builtin(vertex_index) i: u32) -> Varying {
	let p = corner(i);
	return Varying(vec4f(p, 0.0, 1.0), p * 0.5 + 0.5);
}

@vertex fn offscreen(@builtin(vertex_index) i: u32) -> Varying {
	let p = corner(i);
	return Varying(vec4f(p.x, -p.y, 0.0, 1.0), p * 0.5 + 0.5);
}

const GRADIENT_PI = 3.14159265;
const GRADIENT_START = vec3f(0.08235294117647059);
const GRADIENT_END = 0.5;
const CONE_TO_LMS = mat3x3f(
	0.4121656120, 0.2118591070, 0.0883097947,
	0.5362752080, 0.6807189584, 0.2818474174,
	0.0514575653, 0.1074065790, 0.6302613616
);
const LMS_TO_CONE = mat3x3f(
	4.0767245293, -1.2681437731, -0.0041119885,
	-3.3072168827, 2.6093323231, -0.7034763098,
	0.2307590544, -0.3411344290, 1.7068625689
);

fn rand(co: vec2f) -> f32 {
	return fract(sin(dot(co, vec2f(12.9898, 78.233))) * 43758.5453);
}

fn gradientColor(position: f32) -> vec3f {
	if (position > GRADIENT_END) {
		return vec3f(0.0);
	}
	let a = position / GRADIENT_END;
	let start = pow(CONE_TO_LMS * pow(GRADIENT_START, vec3f(2.2)), vec3f(1.0 / 3.0));
	let lms = mix(start, vec3f(0.0), a) * (1.0 + 0.025 * a * (1.0 - a));
	return pow(LMS_TO_CONE * (lms * lms * lms), vec3f(1.0 / 2.2));
}

@fragment fn gradient(in: Varying) -> @location(0) vec4f {
	let uv = in.uv - 0.5;
	let angle = (0.0783 - 0.5) * 2.0 * GRADIENT_PI;
	let position = uv.x * cos(angle) - uv.y * sin(angle) + 0.5;
	let even = i32(floor(position)) % 2 == 0;
	let mirrored = select(fract(position), 1.0 - fract(position), even);
	return vec4f(gradientColor(mirrored) + rand(in.position.xy) * 0.005, 1.0);
}

const TRAIL_PI = 3.1415926;
const TRAIL_TAU = 6.2831852;

fn hsv2rgb(c: vec3f) -> vec3f {
	let k = vec4f(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
	let p = abs(fract(c.xxx + k.xyz) * 6.0 - k.www);
	return c.z * mix(k.xxx, clamp(p - k.xxx, vec3f(0.0), vec3f(1.0)), c.y);
}

fn hue(c: vec3f) -> f32 {
	let k = vec4f(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
	let p = mix(vec4f(c.bg, k.wz), vec4f(c.gb, k.xy), step(c.b, c.g));
	let q = mix(vec4f(p.xyw, c.r), vec4f(c.r, p.yzx), step(p.x, c.r));
	let d = q.x - min(q.w, q.y);
	return abs(q.z + (q.w - q.y) / (6.0 * d + 1.0e-10));
}

fn brightest(c: vec3f) -> f32 {
	return max(max(c.b, c.g), c.r);
}

fn rot(a: f32) -> mat2x2f {
	return mat2x2f(cos(a), -sin(a), sin(a), cos(a));
}

fn liquify(start: vec2f) -> vec2f {
	let aspect = frame.resolution.x / frame.resolution.y;
	let amplitude = 0.0025;
	let freq = 6.0;
	var st = vec2f(start.x * aspect, start.y);
	for (var i = 1.0; i <= 5.0; i += 1.0) {
		st = st * rot(i / 5.0 * TRAIL_PI * 2.0);
		st += vec2f(amplitude * cos(i * freq * st.y), amplitude * sin(i * freq * st.x));
	}
	return vec2f(st.x / aspect, st.y);
}

fn trailContribution(
	mouse: vec2f, previousMouse: vec2f, correctedUv: vec2f, aspect: f32, radius: f32
) -> vec3f {
	let stretch = vec2f(aspect, 1.0);
	let travel = mouse - previousMouse;
	let dir = travel * stretch;
	var angle = 0.0;
	if (length(dir) > 0.0) {
		angle = atan2(dir.y, dir.x);
	}
	if (angle < 0.0) {
		angle += TRAIL_TAU;
	}
	let distanceTravelled = length(travel);
	var heading = vec2f(0.0);
	if (distanceTravelled > 0.0) {
		heading = travel / distanceTravelled;
	}
	let offset = (correctedUv - previousMouse) * stretch;
	let projection = clamp(dot(offset, heading * stretch), 0.0, distanceTravelled * aspect);
	let closest = previousMouse * stretch + heading * stretch * projection;
	let s = (1.0 + radius) / (distance(correctedUv, closest) + radius) * radius;
	return pow(hsv2rgb(vec3f(angle / TRAIL_TAU, 1.0, 1.0)), vec3f(2.2)) * pow(s, 6.0);
}

fn linearTrail(uv: vec2f) -> vec3f {
	return pow(textureSampleLevel(source, filtering, uv, 0.0).rgb, vec3f(2.2));
}

@fragment fn trail(in: Varying) -> @location(0) vec4f {
	let aspect = frame.resolution.x / frame.resolution.y;
	let stretch = vec2f(aspect, 1.0);
	let correctedUv = in.uv * stretch;
	let previous = textureSampleLevel(source, filtering, in.uv, 0.0).rgb;
	let previousAngle = hue(previous) * 2.0 * TRAIL_PI;
	let previousDir = vec2f(cos(previousAngle), sin(previousAngle));
	let previousStrength = brightest(pow(previous, vec3f(2.2)));
	let dist = length((frame.mouse - frame.previousMouse) * stretch);
	var uv = in.uv - previousDir * (0.03 * previousStrength);
	uv = mix(uv, liquify(uv - previousDir * 0.005), (1.0 - previousStrength) * 0.25);

	let points = i32(max(12.0, dist * 24.0));
	let radius = mix(0.1, 0.7, 0.528 * clamp(dist, 0.7, 1.3));
	var trailColor = vec3f(0.0);
	for (var i = 0; i <= min(points, 24); i++) {
		let position = mix(frame.previousMouse, frame.mouse, f32(i) / f32(points));
		var previousPosition = frame.previousMouse;
		if (i > 0) {
			previousPosition = mix(frame.previousMouse, frame.mouse, f32(i - 1) / f32(points));
		}
		trailColor += trailContribution(position, previousPosition, correctedUv, aspect, radius);
	}
	trailColor = trailColor / f32(min(points, 50) + 1);

	let reach = 0.005;
	var blurred = linearTrail(uv + vec2f(reach, 0.0)) * 0.2;
	blurred += linearTrail(uv + vec2f(-reach, 0.0)) * 0.2;
	blurred += linearTrail(uv + vec2f(0.0, reach)) * 0.2;
	blurred += linearTrail(uv + vec2f(0.0, -reach)) * 0.2;
	blurred += linearTrail(uv) * 0.2;
	let draw = mix(blurred, trailColor, clamp(length(trailColor) * dist, 0.0, 1.0)) * pow(0.5, 0.2);
	return vec4f(pow(draw, vec3f(1.0 / 2.2)), 1.0);
}

const TRAIL_TINT = vec3f(0.9607843137254902, 0.0, 0.19607843137254902);

fn pcg2d(seed: vec2u) -> vec2u {
	var v = seed * 1664525u + 1013904223u;
	v.x += v.y * v.y * 1664525u + 1013904223u;
	v.y += v.x * v.x * 1664525u + 1013904223u;
	v ^= v >> vec2u(16u);
	v.x += v.y * v.y * 1664525u + 1013904223u;
	v.y += v.x * v.x * 1664525u + 1013904223u;
	return v;
}

fn randFibo(p: vec2f) -> f32 {
	let v = pcg2d(bitcast<vec2u>(p));
	return f32(v.x ^ v.y) / 4294967296.0;
}

@fragment fn composite(in: Varying) -> @location(0) vec4f {
	let mouse = textureSampleLevel(trailMap, filtering, in.uv, 0.0).rgb;
	let background = textureSampleLevel(source, filtering, in.uv, 0.0).rgb;
	let strength = brightest(mouse);
	let color = strength * 2.5 * mix(mouse, TRAIL_TINT, 0.5);
	let dither = (randFibo(in.position.xy) - 0.5) / 255.0;
	return vec4f(mix(background, color + dither + background, strength), 1.0);
}

const DISTORT_PI = 3.14159265359;
const DISTORT_CENTRE = vec2f(0.5685640362225097, 0.6510996119016818);
const OCTAVE = mat2x2f(cos(0.5), sin(0.5), -sin(0.5), cos(0.5)) * 2.5;

fn hash33(seed: vec3f) -> vec3f {
	var p = fract(seed * vec3f(0.1031, 0.11369, 0.13787));
	p += dot(p, p.yxz + 19.19);
	return -1.0 + 2.0 * fract(vec3f((p.x + p.y) * p.z, (p.x + p.z) * p.y, (p.y + p.z) * p.x));
}

fn perlin(p: vec3f) -> f32 {
	let cell = floor(p);
	let f = p - cell;
	let w = f * f * (3.0 - 2.0 * f);
	let n000 = dot(f, hash33(cell));
	let n100 = dot(f - vec3f(1.0, 0.0, 0.0), hash33(cell + vec3f(1.0, 0.0, 0.0)));
	let n010 = dot(f - vec3f(0.0, 1.0, 0.0), hash33(cell + vec3f(0.0, 1.0, 0.0)));
	let n110 = dot(f - vec3f(1.0, 1.0, 0.0), hash33(cell + vec3f(1.0, 1.0, 0.0)));
	let n001 = dot(f - vec3f(0.0, 0.0, 1.0), hash33(cell + vec3f(0.0, 0.0, 1.0)));
	let n101 = dot(f - vec3f(1.0, 0.0, 1.0), hash33(cell + vec3f(1.0, 0.0, 1.0)));
	let n011 = dot(f - vec3f(0.0, 1.0, 1.0), hash33(cell + vec3f(0.0, 1.0, 1.0)));
	let n111 = dot(f - vec3f(1.0, 1.0, 1.0), hash33(cell + vec3f(1.0, 1.0, 1.0)));
	let near = mix(mix(n000, n100, w.x), mix(n010, n110, w.x), w.y);
	let far = mix(mix(n001, n101, w.x), mix(n011, n111, w.x), w.y);
	return mix(near, far, w.z);
}

fn fbm(start: vec2f, depth: f32) -> f32 {
	var st = start;
	var value = 0.0;
	var amplitude = 0.25;
	for (var i = 0; i < 6; i++) {
		value += amplitude * perlin(vec3f(st, depth));
		st = st * OCTAVE + 100.0;
		amplitude *= 0.1 + 0.76 * 0.65;
	}
	return value;
}

@fragment fn distort(in: Varying) -> @location(0) vec4f {
	let aspect = frame.resolution.x / frame.resolution.y;
	let multiplier = 6.0 * (0.15 / ((aspect + 1.0) / 2.0));
	let centred = (in.uv - DISTORT_CENTRE) * vec2f(aspect, 1.0) * multiplier * aspect;
	let st = rot(0.135 * -2.0 * DISTORT_PI) * centred;
	let drift = vec2f(frame.time * 0.005) * 1.44;
	let depth = frame.time * 0.025;
	let r = vec2f(fbm(st - drift + vec2f(1.7, 9.2), depth), fbm(st - drift + vec2f(8.2, 1.3), depth));
	let f = fbm(st + r - drift, depth) * 0.31;
	return textureSampleLevel(source, filtering, in.uv + f * 2.0 + r * 0.31, 0.0);
}
