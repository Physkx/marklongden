import type { GlContext } from './native-surface.js';
import { createProgram } from './webgl-program.js';
import fragment from './hero.frag.glsl?raw';

export function glHero(ctx: GlContext, image: HTMLImageElement, params: Float32Array<ArrayBuffer>) {
	const { canvas, gl, cleanup } = ctx;
	const program = (source: string) => {
		const prog = createProgram(ctx, source);
		gl.uniformBlockBinding(prog, gl.getUniformBlockIndex(prog, 'Params'), 0);
		return prog;
	};
	const field = program(fragment.replace('#version 300 es', '#version 300 es\n#define FIELD'));
	const dither = program(fragment);
	const buffer = gl.createBuffer();
	const framebuffer = gl.createFramebuffer();
	cleanup(() => gl.deleteBuffer(buffer));
	cleanup(() => gl.deleteFramebuffer(framebuffer));
	if (!buffer || !framebuffer) throw new Error('WebGL buffers unavailable');
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
	gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
	const texture = (min: number, mag: number) => {
		const tex = gl.createTexture();
		if (!tex) throw new Error('WebGL texture unavailable');
		cleanup(() => gl.deleteTexture(tex));
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return tex;
	};
	const galaxy = texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
	const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
	if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
	gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
	gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
	gl.generateMipmap(gl.TEXTURE_2D);
	const target = texture(gl.NEAREST, gl.NEAREST);
	let width = 0;
	let height = 0;
	const draw = (values: Float32Array<ArrayBuffer>) => {
		gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
		if (width !== values[0] || height !== values[1]) {
			width = canvas.width = values[0];
			height = canvas.height = values[1];
			gl.viewport(0, 0, width, height);
			gl.bindTexture(gl.TEXTURE_2D, target);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
			if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('WebGL field target incomplete');
		}
		gl.bufferSubData(gl.UNIFORM_BUFFER, 0, values);
		gl.useProgram(field);
		gl.bindTexture(gl.TEXTURE_2D, galaxy);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.useProgram(dither);
		gl.bindTexture(gl.TEXTURE_2D, target);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};
	draw(params);
	return { draw };
}
