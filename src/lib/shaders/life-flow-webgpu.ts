import { validateGpu } from '#lib/gpu-device.js';
import { createGpuSurface, type GpuContext } from './native-surface.js';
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
import vertex from './fullscreen.wgsl?raw';
import body from './life-flow.wgsl?raw';

declare const GPUBufferUsage: Record<'UNIFORM' | 'COPY_DST', GPUBufferUsageFlags>;
declare const GPUTextureUsage: Record<'TEXTURE_BINDING' | 'COPY_DST' | 'RENDER_ATTACHMENT', GPUTextureUsageFlags>;
declare const GPUShaderStage: Record<'FRAGMENT', GPUShaderStageFlags>;

const PASSES = [
	'state',
	'halve',
	'velocity',
	'divergence',
	'relax',
	'project',
	'dye',
	'light',
	'blur',
	'scene',
	'bright',
	'narrow',
	'widen',
	'output'
] as const;
const MAPS = ['cells', 'state', 'velocity', 'pressure', 'dye', 'near', 'wide', 'scene', 'source'] as const;
const FIELD_FORMAT = 'rgba16float';
const GRID_BYTES = 16;

type Pass = (typeof PASSES)[number];
type MapName = (typeof MAPS)[number];
type Level = { view: GPUTextureView; size: Size };
type Target = Level & { texture: GPUTexture; levels: Level[] };
type Fields = Record<'velocity' | 'pressure' | 'dye' | 'bloom', Target[]> &
	Record<'light' | 'scratch' | 'near' | 'wide' | 'scene', Target>;
type Draw = { name: Pass; into: Level | null; grid: number[]; reads: GPUBindGroupEntry[]; level: number };
type Step = Pick<Draw, 'into' | 'level'> & { pipeline: GPURenderPipeline; group: GPUBindGroup; loadOp: GPULoadOp };

const READS: Record<Pass, MapName[]> = {
	state: ['cells', 'state'],
	halve: ['source'],
	velocity: ['state', 'velocity'],
	divergence: ['state', 'velocity', 'pressure'],
	relax: ['pressure'],
	project: ['velocity', 'pressure'],
	dye: ['state', 'velocity', 'dye'],
	light: ['state'],
	blur: ['source'],
	scene: ['state', 'dye', 'near', 'wide'],
	bright: ['source'],
	narrow: ['source'],
	widen: ['source'],
	output: ['scene', 'source']
};
const bindingOf = (name: MapName) => MAPS.indexOf(name) + 1;

const constants = Object.entries({ ...LOOK, BORN, DIED, NOISE_LATTICE })
	.map(([name, value]) => `const ${name}: f32 = ${value};`)
	.join('\n');
const kernel = `const KERNEL = array<f32, ${KERNEL.length}>(${KERNEL.join(', ')});`;
const code = [constants, kernel, vertex, body].join('\n');

const levelCount = ([width, height]: Size) => Math.floor(Math.log2(Math.max(width, height))) + 1;

function noiseLevels() {
	const levels = [Float32Array.from(noiseBytes())];
	for (let side = NOISE_SIZE / 2; side >= 1; side /= 2) {
		const finer = levels[levels.length - 1];
		const row = side * 8;
		levels.push(
			Float32Array.from({ length: side * side * 4 }, (_, i) => {
				const channel = i % 4;
				const x = ((i - channel) / 4) % side;
				const y = Math.floor(i / 4 / side);
				const at = y * 2 * row + x * 8 + channel;
				return (finer[at] + finer[at + 4] + finer[at + row] + finer[at + row + 4]) / 4;
			})
		);
	}
	return levels.map((level) => Uint8Array.from(level, (value) => Math.ceil(value - 0.5)));
}

async function compilePasses({ device, format }: GpuContext) {
	const visibility = GPUShaderStage.FRAGMENT;
	const sharedLayout = device.createBindGroupLayout({
		entries: [
			{ binding: 0, visibility, buffer: {} },
			{ binding: 1, visibility, sampler: {} },
			{ binding: 2, visibility, sampler: {} },
			{ binding: 3, visibility, texture: {} }
		]
	});
	const module = device.createShaderModule({ code });
	const build = async (name: Pass) => {
		const reads = READS[name].map((map): GPUBindGroupLayoutEntry => ({
			binding: bindingOf(map),
			visibility,
			texture: { sampleType: map === 'cells' ? 'uint' : 'float' }
		}));
		const layout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility, buffer: {} }, ...reads] });
		const add: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one' };
		const target: GPUColorTargetState = { format: name === 'output' ? format : FIELD_FORMAT };
		if (name === 'widen') target.blend = { color: add, alpha: add };
		const pipeline = await device.createRenderPipelineAsync({
			layout: device.createPipelineLayout({ bindGroupLayouts: [sharedLayout, layout] }),
			vertex: { module, entryPoint: 'vertex' },
			fragment: { module, entryPoint: name, targets: [target] }
		});
		return [name, { layout, pipeline }] as const;
	};
	const passes = new Map(await Promise.all(PASSES.map(build)));
	return { passes, sharedLayout };
}

function createStage(
	{ device, context, canvas, cleanup }: GpuContext,
	{ passes, sharedLayout }: Awaited<ReturnType<typeof compilePasses>>
): FlowStage {
	const held = new Set<GPUTexture | GPUBuffer>();
	cleanup(() => held.forEach((resource) => resource.destroy()));
	const hold = <R extends GPUTexture | GPUBuffer>(resource: R) => {
		held.add(resource);
		return resource;
	};
	const release = (resource: GPUTexture | GPUBuffer) => {
		held.delete(resource);
		resource.destroy();
	};
	const uniforms = (size: number) =>
		hold(device.createBuffer({ size, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }));

	const block = uniforms(FRAME_SLOTS * 16);
	const levels = noiseLevels();
	const noise = hold(
		device.createTexture({
			size: [NOISE_SIZE, NOISE_SIZE],
			mipLevelCount: levels.length,
			format: 'rgba8unorm',
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
		})
	);
	levels.forEach((bytes, mipLevel) => {
		const side = NOISE_SIZE >> mipLevel;
		device.queue.writeTexture({ texture: noise, mipLevel }, bytes, { bytesPerRow: side * 4 }, [side, side]);
	});
	const smooth: GPUSamplerDescriptor = { magFilter: 'linear', minFilter: 'linear' };
	const tiled: GPUSamplerDescriptor = { ...smooth, mipmapFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' };
	const shared = device.createBindGroup({
		layout: sharedLayout,
		entries: [
			{ binding: 0, resource: { buffer: block } },
			{ binding: 1, resource: device.createSampler(smooth) },
			{ binding: 2, resource: device.createSampler(tiled) },
			{ binding: 3, resource: noise.createView() }
		]
	});

	const target = (size: Size, mipmapped = false): Target => {
		const texture = hold(
			device.createTexture({
				size,
				mipLevelCount: mipmapped ? levelCount(size) : 1,
				format: FIELD_FORMAT,
				usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
			})
		);
		const levels = Array.from({ length: texture.mipLevelCount }, (_, level): Level => ({
			view: texture.createView({ baseMipLevel: level, mipLevelCount: 1 }),
			size: [Math.max(1, size[0] >> level), Math.max(1, size[1] >> level)]
		}));
		return { texture, view: texture.createView(), size, levels };
	};
	const fit = (size: Size, old?: Target) => {
		if (old?.size.every((side, axis) => side === size[axis])) return old;
		if (old) release(old.texture);
		return target(size);
	};
	const fitPair = (size: Size, old: Target[] = []) => [fit(size, old[0]), fit(size, old[1])];
	const fieldsFor = (layout: FlowLayout, old: Partial<Fields> = {}): Fields => ({
		velocity: fitPair(layout.sim, old.velocity),
		pressure: fitPair(layout.sim, old.pressure),
		dye: fitPair(layout.dye, old.dye),
		light: fit(layout.light, old.light),
		scratch: fit(layout.light, old.scratch),
		near: fit(layout.light, old.near),
		wide: fit(layout.light, old.wide),
		scene: fit(layout.scene, old.scene),
		bloom: layout.bloom.map((size, i) => fit(size, old.bloom?.[i]))
	});
	const statePair = (size: Size) => [target(size, true), target(size, true)];
	const cellTexture = (size: Size) =>
		hold(
			device.createTexture({
				size,
				format: 'r8uint',
				usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
			})
		);

	let fields: Fields | undefined;
	let state = statePair([1, 1]);
	let cells = cellTexture([1, 1]);
	let grids: GPUBuffer | undefined;
	let turns: Step[][] | null = null;
	let turn = 0;

	const script = ({ velocity, pressure, dye, light, scratch, near, wide, scene, bloom }: Fields) => {
		const draws: Draw[] = [];
		const bound: Record<MapName, GPUTextureView> = {
			cells: cells.createView(),
			state: state[0].view,
			velocity: velocity[0].view,
			pressure: pressure[0].view,
			dye: dye[0].view,
			near: near.view,
			wide: wide.view,
			scene: scene.view,
			source: light.view
		};
		const run = (name: Pass, into: Level | null, stride: Size = [0, 0], level = 0) => {
			const [width, height] = into?.size ?? scene.size;
			const reads = READS[name].map((map) => ({ binding: bindingOf(map), resource: bound[map] }));
			draws.push({ name, into, grid: [1 / width, 1 / height, ...stride], reads, level });
		};
		const advance = (name: Pass, field: Target[], map: MapName) => {
			run(name, field[1].levels[0]);
			field.reverse();
			bound[map] = field[0].view;
		};
		const spread = (from: Target, into: Target, reach: number) => {
			bound.source = from.view;
			run('blur', scratch, [reach / from.size[0], 0]);
			bound.source = scratch.view;
			run('blur', into, [0, reach / from.size[1]]);
		};
		const sample = (name: Pass, from: Target, into: Target) => {
			bound.source = from.view;
			run(name, into, [1 / from.size[0], 1 / from.size[1]]);
		};

		advance('state', state, 'state');
		state[0].levels.forEach((into, level, chain) => {
			if (level === 0) return;
			bound.source = chain[level - 1].view;
			run('halve', into, undefined, level);
		});
		advance('velocity', velocity, 'velocity');
		advance('divergence', pressure, 'pressure');
		for (let i = 0; i < RELAX_PASSES; i++) advance('relax', pressure, 'pressure');
		advance('project', velocity, 'velocity');
		advance('dye', dye, 'dye');
		run('light', light);
		spread(light, near, 1);
		spread(near, wide, 2.6);
		run('scene', scene);
		sample('bright', scene, bloom[0]);
		for (let i = 1; i < bloom.length; i++) sample('narrow', bloom[i - 1], bloom[i]);
		for (let i = bloom.length - 1; i > 0; i--) sample('widen', bloom[i], bloom[i - 1]);
		bound.source = bloom[0].view;
		run('output', null);
		return draws;
	};
	const rehearse = (current: Fields) => {
		if (turn) [state, current.pressure, current.dye].forEach((pair) => pair.reverse());
		turn = 0;
		const scripts = [script(current), script(current)];
		const spacing = device.limits.minUniformBufferOffsetAlignment;
		if (grids) release(grids);
		const buffer = uniforms(scripts.flat().length * spacing);
		grids = buffer;
		let offset = 0;
		return scripts.map((draws) =>
			draws.flatMap(({ name, into, grid, reads, level }): Step[] => {
				const pass = passes.get(name);
				if (!pass) return [];
				device.queue.writeBuffer(buffer, offset, new Float32Array(grid));
				const group = device.createBindGroup({
					layout: pass.layout,
					entries: [{ binding: 0, resource: { buffer, offset, size: GRID_BYTES } }, ...reads]
				});
				offset += spacing;
				return [{ pipeline: pass.pipeline, group, into, level, loadOp: name === 'widen' ? 'load' : 'clear' }];
			})
		);
	};

	return {
		setLayout(layout) {
			[canvas.width, canvas.height] = layout.scene;
			fields = fieldsFor(layout, fields);
			turns = null;
		},
		setCells(codes, cols, rows) {
			if (cells.width !== cols || cells.height !== rows) {
				state.forEach(({ texture }) => release(texture));
				release(cells);
				state = statePair([cols, rows]);
				cells = cellTexture([cols, rows]);
				turns = null;
			}
			device.queue.writeTexture({ texture: cells }, codes, { bytesPerRow: cols }, [cols, rows]);
		},
		draw(frame) {
			if (!fields) return;
			turns ??= rehearse(fields);
			device.queue.writeBuffer(block, 0, frame);
			const coarsest = Math.ceil(frame[SLOT.lod * 4 + 2]);
			const screen = context.getCurrentTexture().createView();
			const encoder = device.createCommandEncoder();
			for (const { pipeline, group, into, level, loadOp } of turns[turn]) {
				if (level > coarsest) continue;
				const pass = encoder.beginRenderPass({
					colorAttachments: [{ view: into?.view ?? screen, loadOp, storeOp: 'store' }]
				});
				pass.setPipeline(pipeline);
				pass.setBindGroup(0, shared);
				pass.setBindGroup(1, group);
				pass.draw(3);
				pass.end();
			}
			device.queue.submit([encoder.finish()]);
			turn = 1 - turn;
		}
	};
}

type FlowOptions = {
	signal: AbortSignal;
	createCanvas: () => HTMLCanvasElement;
};

export async function createFlow({ signal, createCanvas }: FlowOptions) {
	const options = { powerPreference: 'high-performance', alpha: false, createCanvas } as const;
	return createGpuSurface(
		options,
		async (ctx) => {
			const programs = await compilePasses(ctx);
			signal.throwIfAborted();
			return validateGpu(ctx.device, () => createFlowDriver(createStage(ctx, programs)));
		},
		signal
	);
}

export type Flow = Awaited<ReturnType<typeof createFlow>>;
