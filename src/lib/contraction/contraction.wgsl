struct Uniforms {
	frame: vec4f,
	plateRect: vec4f,
	retire: vec4f,
	state: vec4f,
	pointer: vec4f,
	pulses: array<vec4f, 4>,
	stops: array<vec4f, 5>,
	highlight: vec4f,
}

@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var surfaceTex: texture_2d<f32>;
@group(0) @binding(2) var linearSamp: sampler;

const PLATE_SIZE = vec2f(960.0, 540.0);
const PLATE_CENTER = vec2f(480.0, 270.0);
const PULSE_LIFE = 2.4;

fn sampleSurface(uv: vec2f) -> vec4f {
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
		return vec4f(0.5, 0.5, 0.5, 0.0);
	}
	let dims = vec2f(textureDimensions(surfaceTex));
	return textureSampleLevel(surfaceTex, linearSamp, uv + 0.5 / dims, 0.0);
}

fn shine(r: vec3f, center: vec3f, spread: vec3f) -> f32 {
	let d = (r - center) / spread;
	return exp(-dot(d, d));
}

fn lightSurface(normalBytes: vec3f, platePos: vec2f) -> vec4f {
	let raw = normalBytes * 255.0 - vec3f(128.0, 128.0, 0.0);
	let n = select(vec3f(0.0, 0.0, 1.0), normalize(raw), dot(raw, raw) > 1e-6);
	let r = 2.0 * n * n.z - vec3f(0.0, 0.0, 1.0);
	let sway = sin(u.frame.w * 0.28) * 0.12;
	let keyDir = normalize(vec3f(-0.54 + sway, -0.76, 0.34));
	let sun = max(0.0, dot(n, keyDir));
	let rim = pow(1.0 - saturate(n.z), 2.15);
	let body = 0.40 + 0.50 * sun * sun + 0.44 * pow(max(0.0, dot(n.xy, vec2f(0.36, 0.91))), 3.0) + 0.34 * rim;

	let lampVec = vec3f((u.pointer.xy - platePos) * 0.0085, 0.85);
	let lampDist = length(u.pointer.xy - platePos);
	let lampFall = exp(-lampDist / 240.0) * (0.28 + 0.72 * u.state.w);
	let lampSpec = pow(max(0.0, dot(r, normalize(lampVec))), 16.0) * lampFall * 1.15;

	let spec = 1.24 * shine(r, vec3f(-0.41 + sway * 0.4, -0.78, 0.47), vec3f(0.36, 0.11, 0.60))
		+ 0.44 * shine(r, vec3f(-0.46, -0.76, 0.54), vec3f(0.66, 0.28, 0.82))
		+ 0.88 * shine(r, vec3f(-0.88, -0.18, -0.17), vec3f(0.095, 0.31, 0.70))
		+ 0.62 * shine(r, vec3f(0.62, 0.63, -0.44), vec3f(0.31, 0.11, 0.65))
		+ rim * sun * 1.45
		+ lampSpec;

	let lightMode = u.state.z > 0.5;
	let darkLow = mix(u.stops[1].rgb * 0.72, u.stops[2].rgb, 0.35);
	let darkMid = mix(u.stops[2].rgb, u.stops[3].rgb, saturate(body * 0.92));
	let darkCore = mix(darkLow, darkMid, smoothstep(0.24, 0.98, body));
	let darkSheen = mix(darkCore, u.stops[4].rgb, smoothstep(0.16, 0.88, spec * 0.78 + rim * 0.36));
	let darkCol = mix(darkSheen, u.highlight.rgb, smoothstep(0.42, 1.32, spec));

	let inkDeep = u.stops[4].rgb * 0.62;
	let inkBody = mix(inkDeep, u.stops[4].rgb * 1.12, smoothstep(0.22, 0.82, body));
	let inkRim = mix(inkBody, u.stops[3].rgb, rim * 0.52 + sun * 0.22);
	let lightCol = mix(inkRim, u.stops[0].rgb, smoothstep(0.20, 0.98, spec));

	let col = select(darkCol, lightCol, lightMode);
	let density = 0.12 + 0.86 * body + 0.42 * spec;
	return vec4f(col, density);
}

fn squareCov(distance: vec2f, side: f32) -> f32 {
	let a = clamp(vec2f(0.5 * side) - distance + 0.5, vec2f(0.0), vec2f(min(1.0, side)));
	return a.x * a.y;
}

fn pulseEnergy(platePos: vec2f) -> f32 {
	var energy = 0.0;
	for (var i = 0; i < 4; i++) {
		let p = u.pulses[i];
		if (p.z < 0.0 || p.z >= PULSE_LIFE) { continue; }
		let k = p.z / PULSE_LIFE;
		let radius = 18.0 + 460.0 * (1.0 - pow(1.0 - k, 2.2));
		let band = 14.0 + 36.0 * k;
		let dist = length(platePos - p.xy);
		let ring = exp(-pow((dist - radius) / band, 2.0));
		energy += ring * pow(1.0 - k, 1.3) * smoothstep(0.0, 0.06, k) * p.w;
	}
	return 1.0 - exp(-energy * 1.4);
}

fn dust(px: vec2f, uv: vec2f, waveBoost: f32) -> f32 {
	let pitch = u.pointer.z;
	let cell = floor(px / pitch);
	var p = fract(cell.xyx * vec3f(0.1031, 0.1030, 0.0973));
	p += dot(p, p.yzx + 33.33);
	let h = fract((p.x + p.y) * p.z);
	let edge = min(uv, 1.0 - uv);
	let twinkle = 0.78 + 0.22 * sin(u.frame.w * (0.9 + fract(p.x * 13.7) * 1.8) + h * 62.83);
	let star = smoothstep(0.9945, 1.0, h) * smoothstep(0.0, 0.08, min(edge.x, edge.y));
	let d = abs(px - (cell + 0.5) * pitch);
	return squareCov(d, pitch * star * (1.0 + waveBoost * 0.45)) * (0.20 + 0.65 * fract(p.x * p.y)) * (twinkle + waveBoost * 1.4);
}

fn graticule(platePos: vec2f, waveBoost: f32) -> f32 {
	let q = platePos - PLATE_CENTER;
	let mode = i32(round(u.state.x));
	var line = 0.0;
	let width = max(1.1, 1.35 * u.plateRect.w);
	if (mode == 1) {
		let a = 172.0;
		let leftD = abs(length(q - vec2f(-a, 0.0)) - a);
		let rightD = abs(length(q - vec2f(a, 0.0)) - a);
		let r2 = dot(q, q);
		let f = r2 * r2 - 2.0 * (252.0 * 252.0) * (q.x * q.x - q.y * q.y);
		let grad = length(vec2f(
			4.0 * r2 * q.x - 4.0 * 252.0 * 252.0 * q.x,
			4.0 * r2 * q.y + 4.0 * 252.0 * 252.0 * q.y
		)) + 1.0;
		let lemn = abs(f) / grad;
		line = max(line, 1.0 - smoothstep(0.0, width, lemn));
		line = max(line, (1.0 - smoothstep(0.0, width * 0.9, min(leftD, rightD))) * 0.55);
	} else if (mode == 2) {
		let r = length(vec2f(q.x, q.y * 1.14));
		let horizon = 1.0 - smoothstep(0.0, width, abs(r - 58.0));
		let outer = 1.0 - smoothstep(0.0, width, abs(r - 224.0));
		line = max(horizon * 0.85, outer * 0.45);
	} else {
		let r = length(vec2f(q.x * 0.98, q.y * 1.02));
		let inner = 1.0 - smoothstep(0.0, width, abs(r - 114.0));
		let outer = 1.0 - smoothstep(0.0, width, abs(r - 202.0));
		line = max(inner * 0.9, outer * 0.45);
	}
	let axisX = (1.0 - smoothstep(0.0, width * 0.8, abs(q.y))) * smoothstep(380.0, 60.0, abs(q.x)) * 0.25;
	let axisY = (1.0 - smoothstep(0.0, width * 0.8, abs(q.x))) * smoothstep(230.0, 40.0, abs(q.y)) * 0.25;
	let base = max(line, max(axisX, axisY));
	let pullRing = u.state.w * (1.0 - smoothstep(0.0, width * 1.3, abs(length(platePos - u.pointer.xy) - (26.0 + 6.0 * sin(u.frame.w * 4.0)))));
	return base * (0.065 + 0.18 * waveBoost) + pullRing * 0.28;
}

struct FilmOut {
	@builtin(position) pos: vec4f,
}

@vertex fn vsFilm(@builtin(vertex_index) idx: u32) -> FilmOut {
	let xy = vec2f(f32((idx << 1u) & 2u), f32(idx & 2u));
	return FilmOut(vec4f(xy * 2.0 - 1.0, 0.0, 1.0));
}

@fragment fn fsFilm(in: FilmOut) -> @location(0) vec4f {
	let px = in.pos.xy;
	let uv = px / u.frame.xy;
	let platePos = (px - u.plateRect.xy) * u.plateRect.w;
	let plateUv = platePos / PLATE_SIZE;
	let s = sampleSurface(plateUv);
	let wet = smoothstep(0.035, 0.32, s.a);
	let wave = pulseEnergy(platePos);

	let bg = u.stops[0].rgb;
	let lightMode = u.state.z > 0.5;
	let accentInk = u.stops[3].rgb;
	let starInk = select(u.highlight.rgb, u.stops[4].rgb, lightMode);
	let starAmt = dust(px, uv, wave) * (1.0 - wet);
	let guideAmt = graticule(platePos, wave) * (1.0 - wet * 0.85);
	let waveGlow = wave * (1.0 - wet) * 0.10;

	var col = mix(bg, accentInk, saturate(guideAmt + waveGlow));
	col = mix(col, starInk, saturate(starAmt * select(0.95, 0.45, lightMode)));

	if (wet > 0.0) {
		let lit = lightSurface(s.rgb, platePos);
		let gloss = smoothstep(0.72, 1.16, lit.a);
		let fill = mix(min(1.0, lit.a * lit.a), 0.018 + 0.982 * gloss * gloss, smoothstep(0.19, 0.88, s.a));
		if (lightMode) {
			let undercoat = mix(u.stops[4].rgb * 0.88, u.stops[4].rgb * 0.58, smoothstep(0.18, 0.85, s.a));
			col = mix(col, undercoat, saturate(wet * 0.68));
		}
		let filmMix = saturate(wet * fill);
		col = mix(col, lit.rgb, filmMix);
	}
	return vec4f(col, 1.0);
}

struct GrainOut {
	@builtin(position) pos: vec4f,
	@location(0) @interpolate(flat) mark: vec3f,
	@location(1) @interpolate(flat) stretch: vec2f,
	@location(2) @interpolate(flat) ink: vec4f,
}

@vertex fn vsGrain(
	@builtin(vertex_index) vid: u32,
	@builtin(instance_index) iid: u32,
	@location(0) grain: vec3f,
	@location(1) velocity: vec2f,
) -> GrainOut {
	let platePos = grain.xy;
	let plateUv = platePos / PLATE_SIZE;
	let s = sampleSurface(plateUv);
	let wet = smoothstep(0.035, 0.32, s.a);
	if (wet <= 0.0) {
		return GrainOut(vec4f(2.0, 2.0, 0.0, 1.0), vec3f(0.0), vec2f(0.0), vec4f(0.0));
	}

	let lit = lightSurface(s.rgb, platePos);
	let id = f32(iid);
	var p = fract(id * vec3f(0.1031, 0.1030, 0.0973));
	p += dot(p, p.yzx + 33.33);
	let noise = fract((p.x + p.y) * p.z);
	let glint = smoothstep(0.955, 1.0, noise);
	let lightMode = u.state.z > 0.5;
	let glintCol = select(u.highlight.rgb, u.stops[0].rgb, lightMode);
	let ink = vec4f(mix(lit.rgb, glintCol, 0.22 * glint), 1.0) * wet;

	var pitch = u.plateRect.z * inverseSqrt(max(grain.z, 1e-6));
	if (id >= u.retire.x) {
		pitch *= smoothstep(0.0, max(u.retire.z, 1.0), u.retire.y - id);
	}
	let side = pitch * clamp(lit.a + 0.46 * (noise - 0.5) + 0.07 * glint, 0.14, 1.18);
	let centerPx = u.plateRect.xy + platePos * u.plateRect.z;
	let v = velocity;
	let stretch = vec2f(v.x * v.x - v.y * v.y, 2.0 * v.x * v.y) * (0.24 / (12.0 + dot(v, v)));

	let halfSpan = ceil(1.5 * side) + 2.0;
	let corner = vec2f(f32(vid & 1u) * 2.0 - 1.0, f32((vid >> 1u) & 1u) * 2.0 - 1.0);
	let px = centerPx + corner * halfSpan;
	let clip = vec2f(px.x / u.frame.x * 2.0 - 1.0, 1.0 - px.y / u.frame.y * 2.0);
	return GrainOut(vec4f(clip, 0.0, 1.0), vec3f(centerPx, side), stretch, ink);
}

@fragment fn fsGrain(in: GrainOut) -> @location(0) vec4f {
	let px = in.pos.xy;
	var d = px - in.mark.xy;
	let shear = mat2x2f(in.stretch.x, in.stretch.y, in.stretch.y, -in.stretch.x);
	d -= shear * d;
	let cov = squareCov(abs(d), in.mark.z);
	if (cov <= 0.001) { discard; }
	return in.ink * cov;
}
