#version 300 es
precision highp float;
uniform highp sampler2D field;
uniform highp sampler2D noiseMap;
layout(std140) uniform Params {
	vec4 grid;
	vec4 stroke;
	vec4 drive;
	vec4 finish;
	vec4 viewport;
} u;
out vec4 colourOut;

float heightAt(vec2 at) {
	return texture(field, at).r;
}

vec3 octave(vec2 scaled, float flow) {
	vec3 a = texture(noiseMap, scaled + vec2(flow, 0.0)).rgb;
	vec3 b = texture(noiseMap, scaled.yx + vec2(0.37, 0.61 - flow)).rgb;
	return (a + b) * 0.5;
}

vec4 simulate(vec2 at) {
	vec2 point = at * u.grid.xy;
	vec2 anchored = at + vec2(0.0, u.drive.z / u.grid.y);
	vec2 reach = vec2(7.0) / u.grid.xy;
	float centre = heightAt(anchored);
	vec2 dx = vec2(reach.x, 0.0);
	vec2 dy = vec2(0.0, reach.y);
	vec2 slope = vec2(heightAt(anchored + dx) - heightAt(anchored - dx),
		heightAt(anchored + dy) - heightAt(anchored - dy));
	float depth = centre * centre + 0.001;
	vec2 uphill = slope / sqrt(dot(slope, slope) + depth * depth);
	vec2 grain = point / 1536.0;
	float flow = u.drive.x * 0.004;
	vec3 spice = (octave(grain, flow) + octave(grain * 3.0, flow) / 3.0
		+ octave(grain * 9.0, flow) / 9.0) / (1.0 + 1.0 / 3.0 + 1.0 / 9.0);
	float heading = spice.x * 12.5663706144;
	vec2 source = anchored + (uphill + vec2(cos(heading), sin(heading))) * 0.44 / u.grid.xy;
	vec2 within = step(vec2(0.0), source) * step(source, vec2(1.0));
	float carried = heightAt(source) * within.x * within.y;
	vec2 stroke = u.stroke.zw - u.stroke.xy;
	float along = clamp(dot(point - u.stroke.xy, stroke) / max(dot(stroke, stroke), 0.0001), 0.0, 1.0);
	float gap = length(point - (u.stroke.xy + stroke * along));
	float radius = max(mix(17.0, 25.0, 1.0 - carried) + (spice.y - 0.5) * 7.0, 1.0);
	float painted = (1.0 - smoothstep(radius * 0.2, radius, gap)) * (spice.z * 0.5 + 0.5) * u.drive.y;
	float fade = (0.6 + u.drive.w * 3.2) / 120.0;
	return vec4(clamp(max(painted, carried - fade), 0.0, 1.0), 0.0, 0.0, 1.0);
}

vec3 tint(vec3 gold, vec3 crimson) {
	return mix(gold, crimson, u.finish.x) / 255.0;
}

vec4 shade(vec2 at) {
	vec2 reach = u.grid.zw * 3.0;
	vec2 dx = vec2(reach.x, 0.0);
	vec2 dy = vec2(0.0, reach.y);
	float h = heightAt(at);
	vec3 normal = normalize(vec3(heightAt(at + dx) - heightAt(at - dx),
		heightAt(at + dy) - heightAt(at - dy), h * h * h + 0.0001));
	float rim = smoothstep(0.06, 0.96, 1.0 - abs(normal.z));
	float facing = dot(normal.yz, vec2(0.4472135955, 0.894427191)) * 0.5 + 0.5;
	float sheen = pow(max(facing, 0.0), 5.0);
	float glint = smoothstep(0.2, 1.0, pow(max(facing, 0.0), 20.0));
	float grain = fract(sin(dot(at / u.grid.zw, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
	float tone = clamp(rim * 0.36 + sheen * 0.08 + glint * mix(0.3, 0.4, u.finish.x) + grain * 0.035 + 0.02, 0.0, 1.0);
	vec3 warm = tint(vec3(201,168,106), vec3(148,74,70));
	vec3 lower = mix(tint(vec3(7,5,2), vec3(237,228,225)), tint(vec3(51,39,15), vec3(226,207,203)), smoothstep(0.0, 0.25, tone));
	vec3 middle = mix(lower, tint(vec3(150,118,63), vec3(189,138,133)), smoothstep(0.25, 0.5, tone));
	vec3 upper = mix(middle, warm, smoothstep(0.5, 0.75, tone));
	vec3 ramped = mix(upper, tint(vec3(240,220,171), vec3(92,31,31)), smoothstep(0.75, 1.0, tone));
	vec3 shone = mix(ramped, tint(vec3(255,244,210), vec3(125,46,46)), smoothstep(0.55, 1.0, glint) * mix(0.85, 0.65, u.finish.x));
	float shimmer = cos(facing * 8.0 - at.y * 3.0 + u.finish.z * 2.0) * 0.5 + 0.5;
	vec3 fringe = mix(warm, tint(vec3(185,119,77), vec3(180,104,122)), shimmer);
	vec3 colour = mix(shone, fringe, (1.0 - smoothstep(0.0, 0.12, h)) * 0.9);
	float alpha = clamp(smoothstep(0.01, 0.1, h) * u.finish.y, 0.0, 1.0);
	return vec4(colour * alpha, alpha);
}

void main() {
#ifdef SIMULATE
	colourOut = simulate(gl_FragCoord.xy * u.grid.zw);
#else
	vec2 at = gl_FragCoord.xy / u.viewport.xy;
	colourOut = shade(vec2(at.x, 1.0 - at.y));
#endif
}
