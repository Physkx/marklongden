import { createNativeSurface } from '#lib/shaders/native-surface.js';
import { createWebGpuContractionRenderer } from './webgpu.js';

export type {
	ContractionDrawParams,
	ContractionFraming,
	ContractionPalette,
	ContractionPulse,
	ContractionRenderer,
	ContractionViewport
} from './types.js';

export function createContractionStage(
	forceWebGL: boolean,
	gridWidth: number,
	gridHeight: number,
	maxGrains: number,
	grainStride: number,
	signal: AbortSignal,
	createCanvas: () => HTMLCanvasElement | Promise<HTMLCanvasElement>
) {
	return createNativeSurface(
		{ powerPreference: 'high-performance', alpha: false, forceWebGL, createCanvas },
		(ctx) => createWebGpuContractionRenderer(ctx, gridWidth, gridHeight, maxGrains, grainStride),
		async (ctx) => {
			const { createWebGl2ContractionRenderer } = await import('./webgl2.js');
			return createWebGl2ContractionRenderer(ctx, gridWidth, gridHeight, maxGrains, grainStride);
		},
		signal
	);
}
