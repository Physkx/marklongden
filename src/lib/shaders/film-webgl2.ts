import type { GlContext } from './native-surface.js';
import { createProgram } from './webgl-program.js';
import type { FilmSource } from './film.js';
import glsl from './film.frag.glsl?raw';

export function glFilm(ctx: GlContext, source: FilmSource) {
	const { gl, cleanup } = ctx;
	const { video, params } = source;
	const program = createProgram(ctx, glsl);
	gl.useProgram(program);
	const buffer = gl.createBuffer();
	if (!buffer) throw new Error('Film uniform buffer unavailable');
	cleanup(() => gl.deleteBuffer(buffer));
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
	gl.bufferData(gl.UNIFORM_BUFFER, params.byteLength, gl.DYNAMIC_DRAW);
	gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, 'Params'), 0);
	const texture = (unit: number, width: number, height: number) => {
		const target = gl.createTexture();
		if (!target) throw new Error('Film texture unavailable');
		cleanup(() => gl.deleteTexture(target));
		gl.activeTexture(unit);
		gl.bindTexture(gl.TEXTURE_2D, target);
		gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};
	texture(gl.TEXTURE0, video.videoWidth, video.videoHeight);
	if (source.seam) texture(gl.TEXTURE1, params[0], params[1]);
	gl.uniform1i(gl.getUniformLocation(program, 'seam'), source.seam ? 1 : 0);
	gl.viewport(0, 0, params[0], params[1]);
	const upload = (unit: number, image: HTMLCanvasElement | HTMLVideoElement) => {
		gl.activeTexture(unit);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, image);
	};
	return {
		hold: (image: HTMLCanvasElement) => upload(gl.TEXTURE1, image),
		draw(frame: boolean) {
			if (frame) upload(gl.TEXTURE0, video);
			gl.bufferSubData(gl.UNIFORM_BUFFER, 0, params);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}
	};
}
