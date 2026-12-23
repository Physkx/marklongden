@group(0) @binding(0) var image: texture_2d<f32>;
@group(0) @binding(1) var filtering: sampler;

struct Quad {
	@location(0) edges: vec4f,
	@location(1) shift: vec2f,
	@location(2) ink: vec4f,
	@location(3) textured: f32,
}

struct Piece {
	@builtin(position) pos: vec4f,
	@location(0) @interpolate(flat, either) edges: vec4f,
	@location(1) @interpolate(flat, either) shift: vec2f,
	@location(2) @interpolate(flat, either) ink: vec4f,
	@location(3) @interpolate(flat, either) textured: f32,
}

@vertex fn quad(@builtin(vertex_index) i: u32, q: Quad) -> Piece {
	let at = mix(floor(q.edges.xy), ceil(q.edges.zw), vec2f(f32(i & 1u), f32(i >> 1u)));
	let clip = at / vec2f(textureDimensions(image)) * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0);
	return Piece(vec4f(clip, 0.0, 1.0), q.edges, q.shift, q.ink, q.textured);
}

@fragment fn paint(p: Piece) -> @location(0) vec4f {
	let texel = textureSampleLevel(image, filtering, (p.pos.xy + p.shift) / vec2f(textureDimensions(image)), 0.0);
	let overlap = min(p.pos.xy + 0.5, p.edges.zw) - max(p.pos.xy - 0.5, p.edges.xy);
	let covered = clamp(overlap, vec2f(0.0), vec2f(1.0));
	return p.ink * covered.x * covered.y * select(vec4f(1.0), texel, p.textured > 0.5);
}

@fragment fn grain(p: Piece) -> @location(0) vec4f {
	return vec4f(textureLoad(image, vec2u(p.pos.xy), 0).rrr, 1.0) * p.ink;
}

@fragment fn mirror(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	return textureLoad(image, vec2u(pos.xy), 0);
}
