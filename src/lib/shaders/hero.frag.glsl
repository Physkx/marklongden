#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D img;
layout(std140) uniform Params {
	vec4 frame;
	vec4 pointer;
	vec4 tear;
	vec4 style;
	vec4 stops[5];
} u;
out vec4 outColor;

vec4 mod289(vec4 x) {
	return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
	return mod289((x * 34.0 + 1.0) * x);
}

float perlin(vec2 p) {
	vec4 base = vec4(0.0, 0.0, 1.0, 1.0);
	vec4 lattice = mod289(floor(p.xyxy) + base);
	vec4 f = fract(p.xyxy) - base;
	vec4 i = permute(permute(lattice.xzxz) + lattice.yyww);
	vec4 raw = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
	vec4 gy = abs(raw) - 0.5;
	vec4 gx = raw - floor(raw + 0.5);
	vec4 norm = 1.79284291400159 - 0.85373472095314 * (gx * gx + gy * gy);
	vec4 n = (gx * norm) * f.xzxz + (gy * norm) * f.yyww;
	vec2 t = f.xy;
	vec2 fade = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
	vec2 nx = mix(n.xz, n.yw, fade.x);
	return mix(nx.x, nx.y, fade.y) * 2.3;
}

float fbm(vec2 start) {
	vec2 p = start;
	float value = 0.0;
	float amp = 1.0;
	for (int octave = 0; octave < 4; octave++) {
		value += amp * abs(perlin(p));
		p *= 2.6;
		amp *= 0.32;
	}
	return value;
}

vec2 pointerOffset(vec2 uv) {
	vec2 mouse = u.pointer.xy / u.frame.xy;
	return (uv - vec2(mouse.x, 1.0 - mouse.y)) * vec2(u.frame.x / u.frame.y, 1.0);
}

#ifdef FIELD
void main() {
	vec2 uv = gl_FragCoord.xy / u.frame.xy;
	float aspect = u.frame.x / u.frame.y;
	vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
	float raw = fbm(p + fbm(p - u.frame.z * 0.035));
	float dent = 0.5 * u.pointer.z * (1.0 - smoothstep(0.0, 0.11, length(pointerOffset(uv))));
	float warp = raw - dent - 0.5;
	vec2 cover = min(vec2(aspect / u.frame.w, u.frame.w / aspect), vec2(1.0));
	vec2 texUv = (uv - 0.5) * cover + 0.5 + warp * 0.055 + vec2(0.0, u.pointer.w * 0.08);
	vec3 colour = texture(img, clamp(texUv, vec2(0.0), vec2(1.0))).rgb;
	outColor = vec4(colour * (1.0 + warp * 0.5), raw) * 0.5;
}

#else
float bayer2(vec2 p) {
	vec2 cell = floor(p);
	return fract(cell.x * 0.5 + cell.y * cell.y * 0.75);
}

float bayer8(vec2 cell) {
	return (bayer2(cell * 0.25) * 0.25 + bayer2(cell * 0.5)) * 0.25 + bayer2(cell);
}

void main() {
	vec2 pixel = gl_FragCoord.xy;
	vec2 uv = pixel / u.frame.xy;
	vec2 cell = floor(pixel / u.style.x);
	vec2 corner = cell * u.style.x;
	vec4 src = texelFetch(img, ivec2(corner), 0) * 2.0;
	float lum = clamp(dot(src.rgb * 1.5, vec3(0.299, 0.587, 0.114)), 0.0, 1.0) * (1.0 - u.pointer.w * 0.42);
	int index = int(floor(clamp(lum + (bayer8(cell) - 0.5) / 4.0, 0.0, 1.0) * 4.0 + 0.5));
	vec2 reach = pointerOffset(uv);
	vec2 offset = reach - u.tear.xy * dot(reach, u.tear.xy) * (1.0 - 1.0 / u.tear.z);
	float influence = u.pointer.z * (1.0 - smoothstep(0.0, 0.22, length(offset)));
	float strength = src.a * mix(mix(0.25, 0.75, influence), 1.0, lum);
	float jitter = (bayer8(cell + vec2(37.0, 11.0)) - 0.5) * 0.28;
	float mask = step(u.tear.w - influence * 0.7, strength + jitter);
	float scaled = lum * 4.0;
	int whole = int(floor(scaled));
	vec3 ramp = mix(u.stops[whole].rgb, u.stops[min(whole + 1, 4)].rgb, fract(scaled));
	outColor = vec4(mix(u.stops[index].rgb, mix(src.rgb, ramp, u.style.y), mask * 0.7), 1.0);
}
#endif
