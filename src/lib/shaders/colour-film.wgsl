@group(0) @binding(0) var film: texture_external;
@group(0) @binding(1) var filtering: sampler;

@fragment fn fragment(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let uv = pos.xy / vec2f(textureDimensions(film));
	return vec4f(textureSampleBaseClampToEdge(film, filtering, uv).rgb, 1.0);
}
