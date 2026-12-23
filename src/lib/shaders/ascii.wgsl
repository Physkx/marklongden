override FIELD_SIZE: u32;
override CHAR_STEPS: f32;
override BUCKET_STEPS: f32;
override BLACK_FLOOR: f32;
override GAMMA: f32;
override EXPOSURE: f32;
override SHIMMER: f32;

const RADIUS = 0u;
const OMEGA = 1u;
const GAIN = 2u;
const ADD = 3u;
const SOUP_GAIN = 4u;
const PHASE = 5u;
const OVERLAY = 6u;

const QUADRANTS_PER_RADIAN = 0.636619772;
const QUADRANT_HIGH = 1.5703125;
const QUADRANT_LOW = 4.83826794897e-4;

const RECHECK = 0x80u;

struct Frame {
	cols: u32,
	count: u32,
	drift: f32,
	shimmer: f32,
	overlayScale: f32,
	tolerance: f32,
}

@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var<storage, read> field: array<f32>;
@group(0) @binding(2) var<storage, read> cells: array<f32>;
@group(0) @binding(3) var<storage, read_write> glyphs: array<u32>;

fn plane(index: u32, cell: u32) -> f32 {
	return cells[index * frame.count + cell];
}

fn cosineSine(angle: f32) -> vec2f {
	let quadrant = round(angle * QUADRANTS_PER_RADIAN);
	let rest = (angle - quadrant * QUADRANT_HIGH) - quadrant * QUADRANT_LOW;
	let square = rest * rest;
	let sine = rest + rest * square * (-1.6666654611e-1 + square * (8.3321608736e-3 - square * 1.9515295891e-4));
	let cosine = 1.0 - 0.5 * square
		+ square * square * (4.166664568298827e-2 + square * (-1.388731625493765e-3 + square * 2.443315711809948e-5));
	switch u32(i32(quadrant)) & 3u {
		case 0u: { return vec2f(cosine, sine); }
		case 1u: { return vec2f(-sine, cosine); }
		case 2u: { return vec2f(-cosine, -sine); }
		default: { return vec2f(sine, -cosine); }
	}
}

fn fieldAt(position: vec2f) -> f32 {
	let last = FIELD_SIZE - 1u;
	if (any(position < vec2f(0.0)) || any(position > vec2f(f32(last)))) {
		return 0.0;
	}
	let low = vec2u(position);
	let high = min(low + 1u, vec2u(last));
	let part = position - vec2f(low);
	let top = mix(field[low.y * FIELD_SIZE + low.x], field[low.y * FIELD_SIZE + high.x], part.x);
	let bottom = mix(field[high.y * FIELD_SIZE + low.x], field[high.y * FIELD_SIZE + high.x], part.x);
	return mix(top, bottom, part.y);
}

fn bayer(x: u32, y: u32) -> f32 {
	let mixed = x ^ y;
	let rank = ((mixed & 4u) >> 2u) | ((y & 4u) >> 1u)
		| ((mixed & 2u) << 1u) | ((y & 2u) << 2u)
		| ((mixed & 1u) << 4u) | ((y & 1u) << 5u);
	return (f32(rank) / 64.0 - 0.5) / BUCKET_STEPS;
}

fn glyph(cell: u32) -> u32 {
	let radius = plane(RADIUS, cell);
	if (radius < 0.0) {
		return 0u;
	}

	let theta = plane(PHASE, cell) - plane(OMEGA, cell) * frame.drift;
	let reach = radius + SHIMMER * cosineSine(theta * 5.0 + radius * 9.0 + frame.shimmer).y;
	let last = f32(FIELD_SIZE - 1u);
	let position = (0.5 + reach * cosineSine(theta) * 0.5) * last;
	let toEdge = min(abs(position), abs(position - last));

	let lifted = (fieldAt(position) - BLACK_FLOOR) / (1.0 - BLACK_FLOOR);
	let galaxy = pow(max(lifted, 1e-9), GAMMA) * EXPOSURE + plane(ADD, cell);
	let soup = plane(OVERLAY, cell) * plane(SOUP_GAIN, cell) * frame.overlayScale;
	let light = clamp(
		galaxy * plane(GAIN, cell) + soup + bayer(cell % frame.cols, cell / frame.cols),
		0.0,
		1.0
	);

	let steps = vec2f(CHAR_STEPS, BUCKET_STEPS);
	let raised = light * steps + 0.5;
	let nearest = floor(raised);
	let past = raised - nearest;
	let unsure = any(min(past, 1.0 - past) < frame.tolerance * steps) || any(toEdge < vec2f(frame.tolerance));
	return u32(nearest.x) | (u32(nearest.y) << 4u) | select(0u, RECHECK, unsure);
}

@compute @workgroup_size(64)
fn shade(@builtin(global_invocation_id) id: vec3u) {
	let first = id.x * 4u;
	if (first >= frame.count) {
		return;
	}
	var packed = 0u;
	for (var lane = 0u; lane < 4u; lane++) {
		if (first + lane < frame.count) {
			packed |= glyph(first + lane) << (lane * 8u);
		}
	}
	glyphs[id.x] = packed;
}
