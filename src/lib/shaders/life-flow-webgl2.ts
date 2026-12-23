import { createGlSurface, type GlContext } from './native-surface.js';
import { createPrograms } from './webgl-program.js';
import {
	BORN,
	DIED,
	FRAME_SLOTS,
	KERNEL,
	LOOK,
	NOISE_LATTICE,
	NOISE_SIZE,
	RELAX_PASSES,
	SLOT,
	createFlowDriver,
	noiseBytes,
	type FlowLayout,
	type FlowStage,
	type Size
} from './life-flow.js';
import body from './life-flow.frag.glsl?raw';

const PASSES = [
	'STATE',
	'VELOCITY',
	'DIVERGENCE',
	'RELAX',
	'PROJECT',
	'DYE',
	'LIGHT',
	'BLUR',
	'SCENE',
	'BRIGHT',
	'NARROW',
	'WIDEN',
	'OUTPUT'
] as const;
const UNITS = ['uCells', 'uNoise', 'uState', 'uVelocity', 'uPressure', 'uDye', 'uNear', 'uWide', 'uScene', 'uSource'] as const;

type Pass = (typeof PASSES)[number];
type Unit = (typeof UNITS)[number];
type Target = { texture: WebGLTexture; framebuffer: WebGLFramebuffer; size: Size };
type Fields = Record<'velocity' | 'pressure' | 'dye' | 'bloom', Target[]> &
	Record<'light' | 'scratch' | 'near' | 'wide' | 'scene', Target>;

const glslFloat = (value: number) => (Number.isInteger(value) ? `${value}.0` : String(value));
const constants = Object.entries({ ...LOOK, BORN, DIED, NOISE_LATTICE })
	.map(([name, value]) => `const float ${name} = ${glslFloat(value)};`)
	.join('\n');
const kernel = `const float KERNEL[${KERNEL.length}] = float[](${KERNEL.map(glslFloat).join(', ')});`;
const sourceFor = (pass: Pass) =>
	['#version 300 es', `#define ${pass}`, 'precision highp float;', 'precision highp sampler2D;', constants, kernel, body].join('\n');

function rendersInSoftware(gl: WebGL2RenderingContext) {
	const info = gl.getExtension('WEBGL_debug_renderer_info');
	const renderer = gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
	return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

async function createStage(ctx: GlContext, signal: AbortSignal): Promise<FlowStage> {
	const { gl } = ctx;
	if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) {
		throw new Error('Half-float render targets unavailable');
	}

	const linked = await createPrograms(ctx, PASSES.map(sourceFor), signal);
	const passes = new Map(
		linked.map((program, i) => {
			gl.useProgram(program);
			gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, 'Frame'), 0);
			UNITS.forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));
			const places = { pixel: gl.getUniformLocation(program, 'uPixel'), stride: gl.getUniformLocation(program, 'uStride') };
			return [PASSES[i], { program, ...places }] as const;
		})
	);

	const block = gl.createBuffer();
	gl.bindBuffer(gl.UNIFORM_BUFFER, block);
	gl.bufferData(gl.UNIFORM_BUFFER, FRAME_SLOTS * 16, gl.DYNAMIC_DRAW);
	gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, block);
	const vertices = gl.createVertexArray();
	gl.bindVertexArray(vertices);
	gl.disable(gl.DEPTH_TEST);
	gl.disable(gl.DITHER);
	gl.blendFunc(gl.ONE, gl.ONE);
	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

	const bind = (unit: Unit, texture: WebGLTexture) => {
		gl.activeTexture(gl.TEXTURE0 + UNITS.indexOf(unit));
		gl.bindTexture(gl.TEXTURE_2D, texture);
	};
	const allocate = (unit: Unit, format: GLenum, [width, height]: Size, min: GLenum, wrap: GLenum) => {
		const texture = gl.createTexture();
		const levels = min === gl.LINEAR_MIPMAP_LINEAR ? Math.floor(Math.log2(Math.max(width, height))) + 1 : 1;
		bind(unit, texture);
		gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, min === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
		return texture;
	};
	const target = (unit: Unit, size: Size, mipmapped = false): Target => {
		const min = mipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR;
		const texture = allocate(unit, gl.RGBA16F, size, min, mipmapped ? gl.REPEAT : gl.CLAMP_TO_EDGE);
		const framebuffer = gl.createFramebuffer();
		gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
		if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Half-float render target incomplete');
		gl.clear(gl.COLOR_BUFFER_BIT);
		return { texture, framebuffer, size };
	};
	const release = ({ texture, framebuffer }: Target) => {
		gl.deleteFramebuffer(framebuffer);
		gl.deleteTexture(texture);
	};
	const fit = (unit: Unit, size: Size, held?: Target) => {
		if (held?.size.every((side, axis) => side === size[axis])) return held;
		if (held) release(held);
		return target(unit, size);
	};
	const fitPair = (unit: Unit, size: Size, held: Target[] = []) => [fit(unit, size, held[0]), fit(unit, size, held[1])];
	const fieldsFor = (layout: FlowLayout, held: Partial<Fields> = {}): Fields => ({
		velocity: fitPair('uVelocity', layout.sim, held.velocity),
		pressure: fitPair('uPressure', layout.sim, held.pressure),
		dye: fitPair('uDye', layout.dye, held.dye),
		light: fit('uSource', layout.light, held.light),
		scratch: fit('uSource', layout.light, held.scratch),
		near: fit('uNear', layout.light, held.near),
		wide: fit('uWide', layout.light, held.wide),
		scene: fit('uScene', layout.scene, held.scene),
		bloom: layout.bloom.map((size, i) => fit('uSource', size, held.bloom?.[i]))
	});

	allocate('uNoise', gl.RGBA8, [NOISE_SIZE, NOISE_SIZE], gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
	gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NOISE_SIZE, NOISE_SIZE, gl.RGBA, gl.UNSIGNED_BYTE, noiseBytes());
	gl.generateMipmap(gl.TEXTURE_2D);

	const statePair = (size: Size) => [target('uState', size, true), target('uState', size, true)];
	let fields: Fields | undefined;
	let state = statePair([1, 1]);
	let cells = allocate('uCells', gl.R8, [1, 1], gl.NEAREST, gl.REPEAT);

	const run = (name: Pass, into: Target | null, stride?: Size) => {
		const pass = passes.get(name);
		if (!pass) return;
		const [width, height] = into?.size ?? [gl.drawingBufferWidth, gl.drawingBufferHeight];
		gl.bindFramebuffer(gl.FRAMEBUFFER, into?.framebuffer ?? null);
		gl.viewport(0, 0, width, height);
		gl.useProgram(pass.program);
		gl.uniform2f(pass.pixel, 1 / width, 1 / height);
		if (stride) gl.uniform2f(pass.stride, ...stride);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};
	const advance = (name: Pass, field: Target[], unit: Unit) => {
		run(name, field[1]);
		field.reverse();
		bind(unit, field[0].texture);
	};
	const spread = (from: Target, scratch: Target, into: Target, reach: number) => {
		bind('uSource', from.texture);
		run('BLUR', scratch, [reach / from.size[0], 0]);
		bind('uSource', scratch.texture);
		run('BLUR', into, [0, reach / from.size[1]]);
	};
	const sample = (name: Pass, from: Target, into: Target) => {
		bind('uSource', from.texture);
		run(name, into, [1 / from.size[0], 1 / from.size[1]]);
	};

	return {
		setLayout(layout) {
			[gl.canvas.width, gl.canvas.height] = layout.scene;
			fields = fieldsFor(layout, fields);
			bind('uVelocity', fields.velocity[0].texture);
			bind('uPressure', fields.pressure[0].texture);
			bind('uDye', fields.dye[0].texture);
			bind('uNear', fields.near.texture);
			bind('uWide', fields.wide.texture);
			bind('uScene', fields.scene.texture);
		},
		setCells(codes, cols, rows) {
			if (state[0].size[0] !== cols || state[0].size[1] !== rows) {
				state.forEach(release);
				gl.deleteTexture(cells);
				state = statePair([cols, rows]);
				bind('uState', state[0].texture);
				cells = allocate('uCells', gl.R8, [cols, rows], gl.NEAREST, gl.REPEAT);
			}
			bind('uCells', cells);
			gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, codes);
		},
		draw(frame) {
			if (!fields) return;
			const { velocity, pressure, dye, light, scratch, near, wide, scene, bloom } = fields;
			gl.bufferSubData(gl.UNIFORM_BUFFER, 0, frame);
			advance('STATE', state, 'uState');
			if (frame[SLOT.lod * 4 + 2] > 0) gl.generateMipmap(gl.TEXTURE_2D);
			advance('VELOCITY', velocity, 'uVelocity');
			advance('DIVERGENCE', pressure, 'uPressure');
			for (let i = 0; i < RELAX_PASSES; i++) advance('RELAX', pressure, 'uPressure');
			advance('PROJECT', velocity, 'uVelocity');
			advance('DYE', dye, 'uDye');
			run('LIGHT', light);
			spread(light, scratch, near, 1);
			spread(near, scratch, wide, 2.6);
			run('SCENE', scene);
			sample('BRIGHT', scene, bloom[0]);
			for (let i = 1; i < bloom.length; i++) sample('NARROW', bloom[i - 1], bloom[i]);
			gl.enable(gl.BLEND);
			for (let i = bloom.length - 1; i > 0; i--) sample('WIDEN', bloom[i], bloom[i - 1]);
			gl.disable(gl.BLEND);
			bind('uSource', bloom[0].texture);
			run('OUTPUT', null);
		}
	};
}

type FlowOptions = {
	allowSoftware: boolean;
	signal: AbortSignal;
	createCanvas: () => HTMLCanvasElement;
};

export function createFlow({ allowSoftware, signal, createCanvas }: FlowOptions) {
	return createGlSurface({ powerPreference: 'high-performance', alpha: false, createCanvas }, async (ctx) => {
		if (!allowSoftware && rendersInSoftware(ctx.gl)) throw new Error('No graphics hardware');
		return createFlowDriver(await createStage(ctx, signal));
	}, signal);
}

export type Flow = Awaited<ReturnType<typeof createFlow>>;
