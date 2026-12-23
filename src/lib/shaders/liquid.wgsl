struct LiquidParams {
	grid: vec4f,
	stroke: vec4f,
	drive: vec4f,
	finish: vec4f,
	viewport: vec4f,
}
@group(0) @binding(0) var<uniform> u: LiquidParams;
@group(0) @binding(1) var field: texture_2d<f32>;
@group(0) @binding(2) var filtering: sampler;
@group(0) @binding(3) var noiseMap: texture_2d<f32>;
@group(0) @binding(4) var repeating: sampler;

fn heightAt(at: vec2f) -> f32 {
	return textureSampleLevel(field, filtering, at, 0.0).r;
}

fn octave(scaled: vec2f, flow: f32) -> vec3f {
	let a = textureSampleLevel(noiseMap, repeating, scaled + vec2f(flow, 0.0), 0.0).rgb;
	let b = textureSampleLevel(noiseMap, repeating, scaled.yx + vec2f(0.37, 0.61 - flow), 0.0).rgb;
	return (a + b) * 0.5;
}

fn simulate(at: vec2f) -> vec4f {
	let point = at * u.grid.xy;
	let anchored = at + vec2f(0.0, u.drive.z / u.grid.y);
	let reach = vec2f(7.0) / u.grid.xy;
	let centre = heightAt(anchored);
	let dx = vec2f(reach.x, 0.0);
	let dy = vec2f(0.0, reach.y);
	let slope = vec2f(heightAt(anchored + dx) - heightAt(anchored - dx),
		heightAt(anchored + dy) - heightAt(anchored - dy));
	let depth = centre * centre + 0.001;
	let uphill = slope / sqrt(dot(slope, slope) + depth * depth);
	let grain = point / 1536.0;
	let flow = u.drive.x * 0.004;
	let spice = (octave(grain, flow) + octave(grain * 3.0, flow) / 3.0
		+ octave(grain * 9.0, flow) / 9.0) / (1.0 + 1.0 / 3.0 + 1.0 / 9.0);
	let heading = spice.x * 12.5663706144;
	let source = anchored + (uphill + vec2f(cos(heading), sin(heading))) * 0.44 / u.grid.xy;
	let within = step(vec2f(0.0), source) * step(source, vec2f(1.0));
	let carried = heightAt(source) * within.x * within.y;
	let stroke = u.stroke.zw - u.stroke.xy;
	let along = clamp(dot(point - u.stroke.xy, stroke) / max(dot(stroke, stroke), 0.0001), 0.0, 1.0);
	let gap = length(point - (u.stroke.xy + stroke * along));
	let radius = max(mix(17.0, 25.0, 1.0 - carried) + (spice.y - 0.5) * 7.0, 1.0);
	let painted = (1.0 - smoothstep(radius * 0.2, radius, gap)) * (spice.z * 0.5 + 0.5) * u.drive.y;
	let fade = (0.6 + u.drive.w * 3.2) / 120.0;
	return vec4f(clamp(max(painted, carried - fade), 0.0, 1.0), 0.0, 0.0, 1.0);
}

fn tint(gold: vec3f, crimson: vec3f) -> vec3f {
	return mix(gold, crimson, u.finish.x) / 255.0;
}

fn shade(at: vec2f) -> vec4f {
	let reach = u.grid.zw * 3.0;
	let dx = vec2f(reach.x, 0.0);
	let dy = vec2f(0.0, reach.y);
	let h = heightAt(at);
	let normal = normalize(vec3f(heightAt(at + dx) - heightAt(at - dx),
		heightAt(at + dy) - heightAt(at - dy), h * h * h + 0.0001));
	let rim = smoothstep(0.06, 0.96, 1.0 - abs(normal.z));
	let facing = dot(normal.yz, vec2f(0.4472135955, 0.894427191)) * 0.5 + 0.5;
	let sheen = pow(max(facing, 0.0), 5.0);
	let glint = smoothstep(0.2, 1.0, pow(max(facing, 0.0), 20.0));
	let grain = fract(sin(dot(at / u.grid.zw, vec2f(12.9898, 78.233))) * 43758.5453) - 0.5;
	let tone = clamp(rim * 0.36 + sheen * 0.08 + glint * mix(0.3, 0.4, u.finish.x) + grain * 0.035 + 0.02, 0.0, 1.0);
	let warm = tint(vec3f(201,168,106), vec3f(148,74,70));
	let lower = mix(tint(vec3f(7,5,2), vec3f(237,228,225)), tint(vec3f(51,39,15), vec3f(226,207,203)), smoothstep(0.0, 0.25, tone));
	let middle = mix(lower, tint(vec3f(150,118,63), vec3f(189,138,133)), smoothstep(0.25, 0.5, tone));
	let upper = mix(middle, warm, smoothstep(0.5, 0.75, tone));
	let ramped = mix(upper, tint(vec3f(240,220,171), vec3f(92,31,31)), smoothstep(0.75, 1.0, tone));
	let shone = mix(ramped, tint(vec3f(255,244,210), vec3f(125,46,46)), smoothstep(0.55, 1.0, glint) * mix(0.85, 0.65, u.finish.x));
	let shimmer = cos(facing * 8.0 - at.y * 3.0 + u.finish.z * 2.0) * 0.5 + 0.5;
	let fringe = mix(warm, tint(vec3f(185,119,77), vec3f(180,104,122)), shimmer);
	let colour = mix(shone, fringe, (1.0 - smoothstep(0.0, 0.12, h)) * 0.9);
	let alpha = clamp(smoothstep(0.01, 0.1, h) * u.finish.y, 0.0, 1.0);
	return vec4f(colour * alpha, alpha);
}

@fragment fn stepField(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	return simulate(pos.xy * u.grid.zw);
}

@fragment fn display(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	return shade(pos.xy / u.viewport.xy);
}
