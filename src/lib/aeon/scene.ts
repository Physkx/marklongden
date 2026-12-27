import type { GlContext } from '#lib/shaders/native-surface.js';
import { createProgram } from '#lib/shaders/webgl-program.js';
import currentVertex from './current.vert.glsl?raw';
import currentFragment from './current.frag.glsl?raw';
import dustVertex from './dust.vert.glsl?raw';
import dustFragment from './dust.frag.glsl?raw';
import finishFragment from './finish.frag.glsl?raw';
import type { Simulation } from './simulation.js';
import type { View } from './view.js';

export function scene(ctx: GlContext, simulation: Simulation, camera: View) {
	const { gl, canvas, cleanup } = ctx;
	const { curve, spray } = simulation;
	const samples = curve.length / 4;
	const current = createProgram(ctx, currentFragment, currentVertex);
	const dust = createProgram(ctx, dustFragment, dustVertex);
	const finish = createProgram(ctx, finishFragment);
	const time = gl.getUniformLocation(current, 'time');
	const view = gl.getUniformLocation(current, 'view');
	const first = gl.getUniformLocation(current, 'first');
	const sides = gl.getUniformLocation(current, 'sides');
	const dustTime = gl.getUniformLocation(dust, 'time');
	const dustView = gl.getUniformLocation(dust, 'view');
	const sky = gl.getUniformLocation(dust, 'sky');
	const pixels = gl.getUniformLocation(dust, 'pixels');
	const paper = gl.getUniformLocation(finish, 'paper');
	const lens = gl.getUniformLocation(finish, 'lens');
	const flash = gl.getUniformLocation(finish, 'flash');

	function texture(filter: number) {
		const texture = gl.createTexture();
		cleanup(() => gl.deleteTexture(texture));
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return texture;
	}

	const path = texture(gl.NEAREST);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, samples, 1, 0, gl.RGBA, gl.FLOAT, null);
	const image = texture(gl.LINEAR_MIPMAP_LINEAR);
	const frame = gl.createFramebuffer();
	const depth = gl.createRenderbuffer();
	const vertices = gl.createBuffer();
	const points = gl.createVertexArray();
	cleanup(() => gl.deleteFramebuffer(frame));
	cleanup(() => gl.deleteRenderbuffer(depth));
	cleanup(() => gl.deleteBuffer(vertices));
	cleanup(() => gl.deleteVertexArray(points));
	if (!points || !vertices || !frame || !depth || !image || !path) throw new Error('Scene buffers unavailable');
	gl.bindVertexArray(points);
	gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
	gl.bufferData(gl.ARRAY_BUFFER, spray.byteLength, gl.DYNAMIC_DRAW);
	for (const index of [0, 1]) {
		gl.enableVertexAttribArray(index);
		gl.vertexAttribPointer(index, 4, gl.FLOAT, false, 32, index * 16);
	}
	gl.bindVertexArray(null);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
	gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
	gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);

	function fit() {
		const { width: w, height: h } = canvas;
		gl.viewport(0, 0, w, h);
		gl.bindTexture(gl.TEXTURE_2D, image);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
		gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
		gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
		gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
		if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
			throw new Error('Scene framebuffer unavailable');
		}
	}

	function braid(start: number, count: number, facets: number) {
		gl.uniform1i(first, start);
		gl.uniform1i(sides, facets);
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (samples + 1) * 2, count * facets);
	}

	function illuminate() {
		const { time, echo } = simulation;
		const { cos, sin, scale } = camera;
		const { x, y, z } = camera.beacon();
		gl.uniform4f(lens, cos * x - sin * y, sin * x + cos * y, z, scale);
		gl.uniform3f(flash, cos * echo.x - sin * echo.y, sin * echo.x + cos * echo.y, time - echo.start);
	}

	function draw(light: boolean) {
		gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		gl.enable(gl.DEPTH_TEST);
		gl.useProgram(current);
		gl.uniform1f(time, simulation.time);
		gl.uniformMatrix2fv(view, false, camera.matrix);
		gl.bindTexture(gl.TEXTURE_2D, path);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, samples, 1, gl.RGBA, gl.FLOAT, curve);
		braid(0, 1, 32);
		braid(1, 4, 12);
		braid(5, 11, 4);
		gl.useProgram(dust);
		gl.enable(gl.BLEND);
		gl.uniform1f(dustTime, simulation.time);
		gl.uniformMatrix2fv(dustView, false, camera.matrix);
		gl.uniform1f(pixels, camera.scale);
		gl.uniform1i(sky, 1);
		gl.depthMask(false);
		gl.drawArrays(gl.POINTS, 0, 3600);
		gl.uniform1i(sky, 0);
		gl.bindVertexArray(points);
		gl.bufferSubData(gl.ARRAY_BUFFER, 0, spray);
		gl.drawArrays(gl.POINTS, 0, spray.length / 8);
		gl.bindVertexArray(null);
		gl.depthMask(true);
		gl.disable(gl.BLEND);
		gl.disable(gl.DEPTH_TEST);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.bindTexture(gl.TEXTURE_2D, image);
		gl.generateMipmap(gl.TEXTURE_2D);
		gl.useProgram(finish);
		gl.uniform1i(paper, light ? 1 : 0);
		illuminate();
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	return { fit, draw };
}
