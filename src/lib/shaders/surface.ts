import type { Attachment } from 'svelte/attachments';

import { acquireDevice, type PowerPreference } from '#lib/gpu-device.js';
import type { Node, RenderTarget, Texture } from '#lib/three-gpu.js';

export type ThreeGpu = typeof import('#lib/three-gpu.js');

type Renderer = InstanceType<ThreeGpu['WebGPURenderer']>;
type Material = InstanceType<ThreeGpu['NodeMaterial']>;

export type SurfaceOptions = {
	powerPreference: PowerPreference;
	width?: number;
	height?: number;
	pixelated?: boolean;
	onLost: () => void;
};

export type ShaderSurface = {
	renderer: Renderer;
	canvas: HTMLCanvasElement;
	pass: (
		fragmentNode: Node<'vec4'>,
		blending?: Material['blending']
	) => (target?: RenderTarget<Texture>) => void;
	run: (loop: ((time: number) => void) | null) => void;
	dispose: () => void;
};

export function reportThreeFailure(error: unknown) {
	if (import.meta.env.DEV) console.error('three', error);
}

export function withThree(
	mount: (container: HTMLElement, GPU: ThreeGpu) => (() => void) | undefined
): Attachment<HTMLElement> {
	return (container) => {
		let destroyed = false;
		let teardown: (() => void) | undefined;

		import('#lib/three-gpu.js')
			.then((GPU) => {
				if (!destroyed) teardown = mount(container, GPU);
			})
			.catch(reportThreeFailure);

		return () => {
			destroyed = true;
			teardown?.();
		};
	};
}

export async function createShaderSurface(
	GPU: ThreeGpu,
	container: HTMLElement,
	options: SurfaceOptions
): Promise<ShaderSurface> {
	const lease = await acquireDevice(options.powerPreference);
	let renderer: Renderer;
	try {
		renderer = new GPU.WebGPURenderer(
			lease.device
				? { antialias: false, alpha: false, device: lease.device }
				: { antialias: false, alpha: false, forceWebGL: true }
		);
	} catch (error) {
		lease.release();
		throw error;
	}

	let lost = false;
	let live = false;
	const onDeviceLost = () => {
		if (lost) return;
		lost = true;
		if (live) options.onLost();
	};
	renderer.onDeviceLost = onDeviceLost;
	lease.device?.lost.then(onDeviceLost);

	renderer.setPixelRatio(1);
	renderer.outputColorSpace = GPU.LinearSRGBColorSpace;
	if (options.width && options.height) renderer.setSize(options.width, options.height, false);

	try {
		await renderer.init();
	} catch (error) {
		lease.release();
		throw error;
	}

	const canvas = renderer.domElement;
	const camera = new GPU.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	const quad = new GPU.PlaneGeometry(2, 2);
	const materials: Material[] = [];

	const dispose = () => {
		live = false;
		for (const material of materials) material.dispose();
		quad.dispose();
		renderer.dispose().catch(reportThreeFailure).finally(lease.release);
		canvas.remove();
	};

	if (lost) {
		dispose();
		throw new Error('three: device lost during init');
	}

	Object.assign(canvas.style, {
		position: 'absolute',
		inset: '0',
		width: '100%',
		height: '100%',
		display: 'block'
	});
	if (options.pixelated) canvas.style.imageRendering = 'pixelated';
	container.appendChild(canvas);
	live = true;

	return {
		renderer,
		canvas,
		pass: (fragmentNode, blending) => {
			const material = new GPU.NodeMaterial();
			material.depthTest = false;
			material.depthWrite = false;
			if (blending !== undefined) material.blending = blending;
			material.fragmentNode = fragmentNode;
			materials.push(material);
			const scene = new GPU.Scene().add(new GPU.Mesh(quad, material));
			return (target) => {
				renderer.setRenderTarget(target ?? null);
				renderer.render(scene, camera);
			};
		},
		run: (loop) => {
			renderer.setAnimationLoop(loop).catch(reportThreeFailure);
		},
		dispose
	};
}
