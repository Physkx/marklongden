import drapery from './drapery.glsl?raw';
import maelstrom from './maelstrom.glsl?raw';
import type { GlContext } from './native-surface.js';
import { createProgram } from './webgl-program.js';
import type { PlateEffect, PlateRenderer } from './plate-hover.js';

const effects: Record<PlateEffect, string> = { drapery, maelstrom };

const fragment = (effect: PlateEffect) => `#version 300 es
precision highp float;
uniform sampler2D uImage;
layout(std140) uniform Params {
	vec2 uSize, uScale, uOffset, uPointer, uVelocity;
	float uHover, uTime;
	vec4 uPaper;
};
out vec4 outColor;

vec4 plate(vec2 p) {
	vec2 q = (p - uOffset) / uScale;
	if (any(lessThan(q, vec2(0))) || any(greaterThan(q, vec2(1)))) return uPaper;
	return texture(uImage, q);
}

${effects[effect]}

void main() {
	vec2 uv = gl_FragCoord.xy / uSize;
	outColor = effect(vec2(uv.x, 1.0 - uv.y));
}`;

export function glPlates(ctx: GlContext, params: Float32Array<ArrayBuffer>): PlateRenderer {
	const { gl, cleanup } = ctx;
	const programs = new Map<PlateEffect, WebGLProgram>();
	const buffer = gl.createBuffer();
	const texture = gl.createTexture();
	if (!buffer || !texture) throw new Error('Plate resources unavailable');
	cleanup(() => gl.deleteBuffer(buffer));
	cleanup(() => gl.deleteTexture(texture));
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
	gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
	gl.bindTexture(gl.TEXTURE_2D, texture);
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

	function compile(effect: PlateEffect) {
		const program = createProgram(ctx, fragment(effect));
		gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, 'Params'), 0);
		return program;
	}

	return {
		async load(effect, image) {
			const program = programs.get(effect) ?? compile(effect);
			programs.set(effect, program);
			gl.useProgram(program);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
			if (gl.getError() !== gl.NO_ERROR) throw new Error('Plate upload failed');
		},
		draw() {
			gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
			gl.bufferSubData(gl.UNIFORM_BUFFER, 0, params);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}
	};
}
