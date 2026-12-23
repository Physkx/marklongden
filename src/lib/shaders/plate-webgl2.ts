import maelstrom from './maelstrom.glsl?raw';
import type { GlContext } from './native-surface.js';
import { createProgram } from './webgl-program.js';
import type { PlateRenderer } from './plate-hover.js';

const fragment = `#version 300 es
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

${maelstrom}

void main() {
	vec2 uv = gl_FragCoord.xy / uSize;
	outColor = effect(vec2(uv.x, 1.0 - uv.y));
}`;

export function glPlates(ctx: GlContext, params: Float32Array<ArrayBuffer>): PlateRenderer {
	const { gl, cleanup } = ctx;
	let program: WebGLProgram | undefined;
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

	function compile() {
		const compiled = createProgram(ctx, fragment);
		gl.uniformBlockBinding(compiled, gl.getUniformBlockIndex(compiled, 'Params'), 0);
		return compiled;
	}

	return {
		async load(image) {
			program ??= compile();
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
