import type { GlContext } from './native-surface.js';
import vertex from './hero.vert.glsl?raw';

function linkProgram({ gl, cleanup }: GlContext, fragment: string, vertexSource = vertex) {
	const program = gl.createProgram();
	if (!program) throw new Error('WebGL2 program unavailable');
	cleanup(() => gl.deleteProgram(program));
	const shaders = ([[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
		const shader = gl.createShader(type);
		if (!shader) throw new Error('WebGL2 shader unavailable');
		cleanup(() => gl.deleteShader(shader));
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
		return shader;
	});
	gl.linkProgram(program);
	return { program, shaders };
}

function verifyProgram(gl: WebGL2RenderingContext, { program, shaders }: ReturnType<typeof linkProgram>) {
	if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
	const broken = shaders.find((shader) => !gl.getShaderParameter(shader, gl.COMPILE_STATUS));
	throw new Error((broken ? gl.getShaderInfoLog(broken) : gl.getProgramInfoLog(program)) ?? 'Program link failed');
}

export function createProgram(ctx: GlContext, fragment: string, vertexSource = vertex): WebGLProgram {
	return verifyProgram(ctx.gl, linkProgram(ctx, fragment, vertexSource));
}

export async function createPrograms(ctx: GlContext, fragments: string[], signal: AbortSignal): Promise<WebGLProgram[]> {
	const { gl } = ctx;
	const parallel = gl.getExtension('KHR_parallel_shader_compile');
	const linked = fragments.map((fragment) => linkProgram(ctx, fragment));
	const compiling = ({ COMPLETION_STATUS_KHR }: KHR_parallel_shader_compile) =>
		linked.some(({ program }) => !gl.getProgramParameter(program, COMPLETION_STATUS_KHR));
	while (parallel && !gl.isContextLost() && compiling(parallel)) {
		await new Promise((resolve) => setTimeout(resolve, 16));
		signal.throwIfAborted();
	}
	return linked.map((entry) => verifyProgram(gl, entry));
}
