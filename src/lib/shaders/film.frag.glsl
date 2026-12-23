#version 300 es
precision highp float;

layout(std140) uniform Params {
	vec4 frame;
	vec4 ink;
	vec4 stops[5];
} u;
uniform sampler2D film;
uniform sampler2D seam;
out vec4 outColor;

float bayer2(vec2 p) {
	vec2 cell = floor(p);
	return fract(cell.x * 0.5 + cell.y * cell.y * 0.75);
}

void main() {
	vec2 cell = floor(gl_FragCoord.xy / u.frame.z);
	vec2 center = (cell + 0.5) * u.frame.z / u.frame.xy;
	vec2 uv = vec2(center.x, 1.0 - center.y);
	vec3 rgb = mix(texture(film, uv).rgb, texture(seam, uv).rgb, u.frame.w);
	float grey = dot(rgb, vec3(0.299, 0.587, 0.114));
	float n = clamp((grey - u.ink.x) / max(u.ink.y - u.ink.x, 0.001), 0.0, 1.0);
	float lum = max(0.0, (pow(1.0 - n, u.ink.z) - u.ink.w) / (1.0 - u.ink.w));
	float bayer = (bayer2(cell * 0.25) * 0.25 + bayer2(cell * 0.5)) * 0.25 + bayer2(cell);
	outColor = u.stops[int(floor(clamp(lum + (bayer - 0.5) / 4.0, 0.0, 1.0) * 4.0 + 0.5))];
}
