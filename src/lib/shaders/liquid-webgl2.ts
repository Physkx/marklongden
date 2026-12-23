import type { GlContext } from './native-surface.js';
import { createProgram } from './webgl-program.js';
import { NOISE_SIZE, tileableNoise } from './liquid-solver.js';
import fragment from './liquid.frag.glsl?raw';

export function glPasses(ctx: GlContext, params: Float32Array<ArrayBuffer>) {
	const { gl, cleanup } = ctx;
	const simulate = createProgram(ctx, fragment.replace('#version 300 es', '#version 300 es\n#define SIMULATE'));
	const display = createProgram(ctx, fragment);
	const buffer = gl.createBuffer();
	if (!buffer) throw new Error('Liquid uniform buffer unavailable');
	cleanup(() => gl.deleteBuffer(buffer));
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
	gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
	for (const program of [simulate, display]) {
		gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, 'Params'), 0);
		gl.useProgram(program);
		gl.uniform1i(gl.getUniformLocation(program, 'field'), 0);
	}
	gl.useProgram(simulate);
	gl.uniform1i(gl.getUniformLocation(simulate, 'noiseMap'), 1);
	const texture = (wrap: number) => {
		const tex = gl.createTexture();
		if (!tex) throw new Error('Liquid texture unavailable');
		cleanup(() => gl.deleteTexture(tex));
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		return tex;
	};
	gl.activeTexture(gl.TEXTURE1);
	texture(gl.REPEAT);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, tileableNoise());
	gl.activeTexture(gl.TEXTURE0);
	const targets = Array.from({ length: 2 }, () => {
		const framebuffer = gl.createFramebuffer();
		if (!framebuffer) throw new Error('Liquid framebuffer unavailable');
		cleanup(() => gl.deleteFramebuffer(framebuffer));
		return { framebuffer, texture: texture(gl.CLAMP_TO_EDGE) };
	});
	const scalarFloat = gl.getExtension('EXT_color_buffer_float');
	const halfFloat = scalarFloat || gl.getExtension('EXT_color_buffer_half_float');
	const internalFormat = scalarFloat ? gl.R16F : halfFloat ? gl.RGBA16F : gl.R8;
	const channels = internalFormat === gl.RGBA16F ? gl.RGBA : gl.RED;
	let read = 0;
	let columns = 1;
	let rows = 1;
	const render = (program: WebGLProgram) => {
		gl.bindTexture(gl.TEXTURE_2D, targets[read].texture);
		gl.useProgram(program);
		gl.bufferSubData(gl.UNIFORM_BUFFER, 0, params);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};
	gl.disable(gl.DITHER);
	return {
		limit: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
		resize(width: number, height: number) {
			columns = width;
			rows = height;
			for (const target of targets) {
				gl.bindTexture(gl.TEXTURE_2D, target.texture);
				gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0,
					channels, halfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
				gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
				if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
					throw new Error('Liquid height target unavailable');
				}
			}
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		},
		step() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1 - read].framebuffer);
			gl.viewport(0, 0, columns, rows);
			render(simulate);
			read = 1 - read;
		},
		draw() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
			render(display);
		},
		clear() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.clear(gl.COLOR_BUFFER_BIT);
		}
	};
}
