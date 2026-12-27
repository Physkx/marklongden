import type { GlContext } from '#lib/shaders/native-surface.js';
import {
	UNIFORM_FLOATS,
	fitContractionViewport,
	writeContractionUniforms,
	type ContractionDrawParams,
	type ContractionFraming,
	type ContractionRenderer,
	type ContractionViewport
} from './types.js';

const SHARED_GLSL = `
uniform highp sampler2D uSurface;
uniform vec4 uFrame;
uniform vec4 uPlateRect;
uniform vec4 uRetire;
uniform vec4 uState;
uniform vec4 uPointer;
uniform vec4 uPulses[4];
uniform vec4 uStops[5];
uniform vec4 uHighlight;

const vec2 PLATE_SIZE = vec2(960.0, 540.0);
const vec2 PLATE_CENTER = vec2(480.0, 270.0);
const float PULSE_LIFE = 2.4;

vec4 sampleSurface(vec2 uv) {
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
		return vec4(0.5, 0.5, 0.5, 0.0);
	}
	vec2 dims = vec2(textureSize(uSurface, 0));
	return texture(uSurface, uv + 0.5 / dims);
}

float shine(vec3 r, vec3 center, vec3 spread) {
	vec3 d = (r - center) / spread;
	return exp(-dot(d, d));
}

vec4 lightSurface(vec3 normalBytes, vec2 platePos) {
	vec3 raw = normalBytes * 255.0 - vec3(128.0, 128.0, 0.0);
	vec3 n = dot(raw, raw) > 1e-6 ? normalize(raw) : vec3(0.0, 0.0, 1.0);
	vec3 r = 2.0 * n * n.z - vec3(0.0, 0.0, 1.0);
	float sway = sin(uFrame.w * 0.28) * 0.12;
	vec3 keyDir = normalize(vec3(-0.54 + sway, -0.76, 0.34));
	float sun = max(0.0, dot(n, keyDir));
	float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.15);
	float body = 0.40 + 0.50 * sun * sun + 0.44 * pow(max(0.0, dot(n.xy, vec2(0.36, 0.91))), 3.0) + 0.34 * rim;

	vec3 lampVec = vec3((uPointer.xy - platePos) * 0.0085, 0.85);
	float lampDist = length(uPointer.xy - platePos);
	float lampFall = exp(-lampDist / 240.0) * (0.28 + 0.72 * uState.w);
	float lampSpec = pow(max(0.0, dot(r, normalize(lampVec))), 16.0) * lampFall * 1.15;

	float spec = 1.24 * shine(r, vec3(-0.41 + sway * 0.4, -0.78, 0.47), vec3(0.36, 0.11, 0.60))
		+ 0.44 * shine(r, vec3(-0.46, -0.76, 0.54), vec3(0.66, 0.28, 0.82))
		+ 0.88 * shine(r, vec3(-0.88, -0.18, -0.17), vec3(0.095, 0.31, 0.70))
		+ 0.62 * shine(r, vec3(0.62, 0.63, -0.44), vec3(0.31, 0.11, 0.65))
		+ rim * sun * 1.45
		+ lampSpec;

	bool lightMode = uState.z > 0.5;
	vec3 darkLow = mix(uStops[1].rgb * 0.72, uStops[2].rgb, 0.35);
	vec3 darkMid = mix(uStops[2].rgb, uStops[3].rgb, clamp(body * 0.92, 0.0, 1.0));
	vec3 darkCore = mix(darkLow, darkMid, smoothstep(0.24, 0.98, body));
	vec3 darkSheen = mix(darkCore, uStops[4].rgb, smoothstep(0.16, 0.88, spec * 0.78 + rim * 0.36));
	vec3 darkCol = mix(darkSheen, uHighlight.rgb, smoothstep(0.42, 1.32, spec));

	vec3 inkDeep = uStops[4].rgb * 0.62;
	vec3 inkBody = mix(inkDeep, uStops[4].rgb * 1.12, smoothstep(0.22, 0.82, body));
	vec3 inkRim = mix(inkBody, uStops[3].rgb, rim * 0.52 + sun * 0.22);
	vec3 lightCol = mix(inkRim, uStops[0].rgb, smoothstep(0.20, 0.98, spec));

	vec3 col = lightMode ? lightCol : darkCol;
	float density = 0.12 + 0.86 * body + 0.42 * spec;
	return vec4(col, density);
}
`;

const FILM_VERT = `#version 300 es
void main() {
	vec2 xy = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
	gl_Position = vec4(xy * 2.0 - 1.0, 0.0, 1.0);
}`;

const FILM_FRAG = `#version 300 es
precision highp float;
${SHARED_GLSL}
out vec4 outColor;

float squareCov(vec2 distance, float side) {
	vec2 a = clamp(vec2(0.5 * side) - distance + 0.5, vec2(0.0), vec2(min(1.0, side)));
	return a.x * a.y;
}

float pulseEnergy(vec2 platePos) {
	float energy = 0.0;
	for (int i = 0; i < 4; i++) {
		vec4 p = uPulses[i];
		if (p.z < 0.0 || p.z >= PULSE_LIFE) continue;
		float k = p.z / PULSE_LIFE;
		float radius = 18.0 + 460.0 * (1.0 - pow(1.0 - k, 2.2));
		float band = 14.0 + 36.0 * k;
		float dist = length(platePos - p.xy);
		float ring = exp(-pow((dist - radius) / band, 2.0));
		energy += ring * pow(1.0 - k, 1.3) * smoothstep(0.0, 0.06, k) * p.w;
	}
	return 1.0 - exp(-energy * 1.4);
}

float dust(vec2 px, vec2 uv, float waveBoost) {
	float pitch = uPointer.z;
	vec2 cell = floor(px / pitch);
	vec3 p = fract(cell.xyx * vec3(0.1031, 0.1030, 0.0973));
	p += dot(p, p.yzx + 33.33);
	float h = fract((p.x + p.y) * p.z);
	vec2 edge = min(uv, 1.0 - uv);
	float twinkle = 0.78 + 0.22 * sin(uFrame.w * (0.9 + fract(p.x * 13.7) * 1.8) + h * 62.83);
	float star = smoothstep(0.9945, 1.0, h) * smoothstep(0.0, 0.08, min(edge.x, edge.y));
	vec2 d = abs(px - (cell + 0.5) * pitch);
	return squareCov(d, pitch * star * (1.0 + waveBoost * 0.45)) * (0.20 + 0.65 * fract(p.x * p.y)) * (twinkle + waveBoost * 1.4);
}

float graticule(vec2 platePos, float waveBoost) {
	vec2 q = platePos - PLATE_CENTER;
	int mode = int(floor(uState.x + 0.5));
	float line = 0.0;
	float width = max(1.1, 1.35 * uPlateRect.w);
	if (mode == 1) {
		float a = 172.0;
		float leftD = abs(length(q - vec2(-a, 0.0)) - a);
		float rightD = abs(length(q - vec2(a, 0.0)) - a);
		float r2 = dot(q, q);
		float f = r2 * r2 - 2.0 * (252.0 * 252.0) * (q.x * q.x - q.y * q.y);
		float grad = length(vec2(
			4.0 * r2 * q.x - 4.0 * 252.0 * 252.0 * q.x,
			4.0 * r2 * q.y + 4.0 * 252.0 * 252.0 * q.y
		)) + 1.0;
		float lemn = abs(f) / grad;
		line = max(line, 1.0 - smoothstep(0.0, width, lemn));
		line = max(line, (1.0 - smoothstep(0.0, width * 0.9, min(leftD, rightD))) * 0.55);
	} else if (mode == 2) {
		float r = length(vec2(q.x, q.y * 1.14));
		float horizon = 1.0 - smoothstep(0.0, width, abs(r - 58.0));
		float outer = 1.0 - smoothstep(0.0, width, abs(r - 224.0));
		line = max(horizon * 0.85, outer * 0.45);
	} else {
		float r = length(vec2(q.x * 0.98, q.y * 1.02));
		float inner = 1.0 - smoothstep(0.0, width, abs(r - 114.0));
		float outer = 1.0 - smoothstep(0.0, width, abs(r - 202.0));
		line = max(inner * 0.9, outer * 0.45);
	}
	float axisX = (1.0 - smoothstep(0.0, width * 0.8, abs(q.y))) * smoothstep(380.0, 60.0, abs(q.x)) * 0.25;
	float axisY = (1.0 - smoothstep(0.0, width * 0.8, abs(q.x))) * smoothstep(230.0, 40.0, abs(q.y)) * 0.25;
	float base = max(line, max(axisX, axisY));
	float pullRing = uState.w * (1.0 - smoothstep(0.0, width * 1.3, abs(length(platePos - uPointer.xy) - (26.0 + 6.0 * sin(uFrame.w * 4.0)))));
	return base * (0.065 + 0.18 * waveBoost) + pullRing * 0.28;
}

void main() {
	vec2 px = vec2(gl_FragCoord.x, uFrame.y - gl_FragCoord.y);
	vec2 uv = px / uFrame.xy;
	vec2 platePos = (px - uPlateRect.xy) * uPlateRect.w;
	vec2 plateUv = platePos / PLATE_SIZE;
	vec4 s = sampleSurface(plateUv);
	float wet = smoothstep(0.035, 0.32, s.a);
	float wave = pulseEnergy(platePos);

	vec3 bg = uStops[0].rgb;
	bool lightMode = uState.z > 0.5;
	vec3 accentInk = uStops[3].rgb;
	vec3 starInk = lightMode ? uStops[4].rgb : uHighlight.rgb;
	float starAmt = dust(px, uv, wave) * (1.0 - wet);
	float guideAmt = graticule(platePos, wave) * (1.0 - wet * 0.85);
	float waveGlow = wave * (1.0 - wet) * 0.10;

	vec3 col = mix(bg, accentInk, clamp(guideAmt + waveGlow, 0.0, 1.0));
	col = mix(col, starInk, clamp(starAmt * (lightMode ? 0.45 : 0.95), 0.0, 1.0));

	if (wet > 0.0) {
		vec4 lit = lightSurface(s.rgb, platePos);
		float gloss = smoothstep(0.72, 1.16, lit.a);
		float fill = mix(min(1.0, lit.a * lit.a), 0.018 + 0.982 * gloss * gloss, smoothstep(0.19, 0.88, s.a));
		if (lightMode) {
			vec3 undercoat = mix(uStops[4].rgb * 0.88, uStops[4].rgb * 0.58, smoothstep(0.18, 0.85, s.a));
			col = mix(col, undercoat, clamp(wet * 0.68, 0.0, 1.0));
		}
		float filmMix = clamp(wet * fill, 0.0, 1.0);
		col = mix(col, lit.rgb, filmMix);
	}
	outColor = vec4(col, 1.0);
}`;

const GRAIN_VERT = `#version 300 es
precision highp float;
${SHARED_GLSL}
layout(location = 0) in vec3 aGrain;
layout(location = 1) in vec2 aVelocity;
flat out vec3 vMark;
flat out vec2 vStretch;
flat out vec4 vInk;

void main() {
	vec2 platePos = aGrain.xy;
	vec2 plateUv = platePos / PLATE_SIZE;
	vec4 s = sampleSurface(plateUv);
	float wet = smoothstep(0.035, 0.32, s.a);
	if (wet <= 0.0) {
		gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
		vMark = vec3(0.0);
		vStretch = vec2(0.0);
		vInk = vec4(0.0);
		return;
	}

	vec4 lit = lightSurface(s.rgb, platePos);
	float id = float(gl_InstanceID);
	vec3 p = fract(id * vec3(0.1031, 0.1030, 0.0973));
	p += dot(p, p.yzx + 33.33);
	float noise = fract((p.x + p.y) * p.z);
	float glint = smoothstep(0.955, 1.0, noise);
	bool lightMode = uState.z > 0.5;
	vec3 glintCol = lightMode ? uStops[0].rgb : uHighlight.rgb;
	vInk = vec4(mix(lit.rgb, glintCol, 0.22 * glint), 1.0) * wet;

	float pitch = uPlateRect.z * inversesqrt(max(aGrain.z, 1e-6));
	if (id >= uRetire.x) {
		pitch *= smoothstep(0.0, max(uRetire.z, 1.0), uRetire.y - id);
	}
	float side = pitch * clamp(lit.a + 0.46 * (noise - 0.5) + 0.07 * glint, 0.14, 1.18);
	vec2 centerPx = uPlateRect.xy + platePos * uPlateRect.z;
	vec2 v = aVelocity;
	vStretch = vec2(v.x * v.x - v.y * v.y, 2.0 * v.x * v.y) * (0.24 / (12.0 + dot(v, v)));
	vMark = vec3(centerPx, side);

	float halfSpan = ceil(1.5 * side) + 2.0;
	vec2 corner = vec2(float(gl_VertexID & 1) * 2.0 - 1.0, float((gl_VertexID >> 1) & 1) * 2.0 - 1.0);
	vec2 px = centerPx + corner * halfSpan;
	vec2 clip = vec2(px.x / uFrame.x * 2.0 - 1.0, 1.0 - px.y / uFrame.y * 2.0);
	gl_Position = vec4(clip, 0.0, 1.0);
}`;

const GRAIN_FRAG = `#version 300 es
precision highp float;
uniform vec4 uFrame;
flat in vec3 vMark;
flat in vec2 vStretch;
flat in vec4 vInk;
out vec4 outColor;

float squareCov(vec2 distance, float side) {
	vec2 a = clamp(vec2(0.5 * side) - distance + 0.5, vec2(0.0), vec2(min(1.0, side)));
	return a.x * a.y;
}

void main() {
	vec2 px = vec2(gl_FragCoord.x, uFrame.y - gl_FragCoord.y);
	vec2 d = px - vMark.xy;
	d -= mat2(vStretch.x, vStretch.y, vStretch.y, -vStretch.x) * d;
	float cov = squareCov(abs(d), vMark.z);
	if (cov <= 0.001) discard;
	outColor = vInk * cov;
}`;

type UniformSet = {
	surface: WebGLUniformLocation | null;
	frame: WebGLUniformLocation | null;
	plateRect: WebGLUniformLocation | null;
	retire: WebGLUniformLocation | null;
	state: WebGLUniformLocation | null;
	pointer: WebGLUniformLocation | null;
	pulses: WebGLUniformLocation | null;
	stops: WebGLUniformLocation | null;
	highlight: WebGLUniformLocation | null;
};

function compileProgram(gl: WebGL2RenderingContext, vert: string, frag: string, cleanup: (fn: () => void) => void): WebGLProgram {
	const program = gl.createProgram();
	if (!program) throw new Error('WebGL2 program unavailable');
	cleanup(() => gl.deleteProgram(program));
	for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
		const shader = gl.createShader(type);
		if (!shader) throw new Error('WebGL2 shader unavailable');
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
			const log = gl.getShaderInfoLog(shader) ?? 'WebGL2 shader compile failed';
			gl.deleteShader(shader);
			throw new Error(log);
		}
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL2 link failed');
	}
	return program;
}

function locateUniforms(gl: WebGL2RenderingContext, program: WebGLProgram): UniformSet {
	return {
		surface: gl.getUniformLocation(program, 'uSurface'),
		frame: gl.getUniformLocation(program, 'uFrame'),
		plateRect: gl.getUniformLocation(program, 'uPlateRect'),
		retire: gl.getUniformLocation(program, 'uRetire'),
		state: gl.getUniformLocation(program, 'uState'),
		pointer: gl.getUniformLocation(program, 'uPointer'),
		pulses: gl.getUniformLocation(program, 'uPulses[0]'),
		stops: gl.getUniformLocation(program, 'uStops[0]'),
		highlight: gl.getUniformLocation(program, 'uHighlight')
	};
}

function uploadUniforms(gl: WebGL2RenderingContext, loc: UniformSet, u: Float32Array): void {
	if (loc.surface) gl.uniform1i(loc.surface, 0);
	if (loc.frame) gl.uniform4f(loc.frame, u[0], u[1], u[2], u[3]);
	if (loc.plateRect) gl.uniform4f(loc.plateRect, u[4], u[5], u[6], u[7]);
	if (loc.retire) gl.uniform4f(loc.retire, u[8], u[9], u[10], u[11]);
	if (loc.state) gl.uniform4f(loc.state, u[12], u[13], u[14], u[15]);
	if (loc.pointer) gl.uniform4f(loc.pointer, u[16], u[17], u[18], u[19]);
	if (loc.pulses) gl.uniform4fv(loc.pulses, u.subarray(20, 36));
	if (loc.stops) gl.uniform4fv(loc.stops, u.subarray(36, 56));
	if (loc.highlight) gl.uniform4f(loc.highlight, u[56], u[57], u[58], u[59]);
}

export function createWebGl2ContractionRenderer(
	ctx: GlContext,
	gridWidth: number,
	gridHeight: number,
	maxGrains: number,
	grainStride: number
): ContractionRenderer {
	const { gl, canvas, cleanup } = ctx;
	const filmProgram = compileProgram(gl, FILM_VERT, FILM_FRAG, cleanup);
	const grainProgram = compileProgram(gl, GRAIN_VERT, GRAIN_FRAG, cleanup);
	const filmLoc = locateUniforms(gl, filmProgram);
	const grainLoc = locateUniforms(gl, grainProgram);

	const surfaceTex = gl.createTexture();
	if (!surfaceTex) throw new Error('WebGL2 texture unavailable');
	cleanup(() => gl.deleteTexture(surfaceTex));
	gl.activeTexture(gl.TEXTURE0);
	gl.bindTexture(gl.TEXTURE_2D, surfaceTex);
	gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, gridWidth, gridHeight);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

	const filmVao = gl.createVertexArray();
	const grainVao = gl.createVertexArray();
	const grainBuf = gl.createBuffer();
	if (!filmVao || !grainVao || !grainBuf) throw new Error('WebGL2 buffers unavailable');
	cleanup(() => {
		gl.deleteVertexArray(filmVao);
		gl.deleteVertexArray(grainVao);
		gl.deleteBuffer(grainBuf);
	});

	gl.bindVertexArray(grainVao);
	gl.bindBuffer(gl.ARRAY_BUFFER, grainBuf);
	gl.bufferData(gl.ARRAY_BUFFER, Math.max(grainStride, maxGrains * grainStride), gl.DYNAMIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 3, gl.FLOAT, false, grainStride, 0);
	gl.vertexAttribDivisor(0, 1);
	gl.enableVertexAttribArray(1);
	gl.vertexAttribPointer(1, 2, gl.FLOAT, false, grainStride, 12);
	gl.vertexAttribDivisor(1, 1);
	gl.bindVertexArray(null);

	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	const uniforms = new Float32Array(UNIFORM_FLOATS);
	let width = 1;
	let height = 1;
	let dpr = 1;
	let viewport: ContractionViewport = { originX: 0, originY: 0, scale: 1 };

	return {
		resize(cssWidth: number, cssHeight: number, nextDpr: number, framing: ContractionFraming = 'plate') {
			dpr = Math.min(2, Math.max(1, nextDpr));
			width = Math.max(1, Math.round(cssWidth * dpr));
			height = Math.max(1, Math.round(cssHeight * dpr));
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
			}
			gl.viewport(0, 0, width, height);
			viewport = fitContractionViewport(width, height, framing);
			return viewport;
		},
		draw(params: ContractionDrawParams) {
			writeContractionUniforms(uniforms, width, height, dpr, viewport, params);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, surfaceTex);
			gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gridWidth, gridHeight, gl.RGBA, gl.UNSIGNED_BYTE, params.surface);

			gl.disable(gl.BLEND);
			gl.useProgram(filmProgram);
			uploadUniforms(gl, filmLoc, uniforms);
			gl.bindVertexArray(filmVao);
			gl.drawArrays(gl.TRIANGLES, 0, 3);

			if (params.grainCount > 0) {
				gl.enable(gl.BLEND);
				gl.useProgram(grainProgram);
				uploadUniforms(gl, grainLoc, uniforms);
				gl.bindVertexArray(grainVao);
				gl.bindBuffer(gl.ARRAY_BUFFER, grainBuf);
				gl.bufferSubData(gl.ARRAY_BUFFER, 0, params.grains.subarray(0, params.grainCount * (grainStride / 4)));
				gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, params.grainCount);
			}
			gl.bindVertexArray(null);
		},
		dispose() {}
	};
}
