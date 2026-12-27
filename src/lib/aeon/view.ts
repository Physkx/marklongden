import type { Simulation } from './simulation.js';

export function createView(simulation: Simulation) {
	const matrix = new Float32Array(4);
	let scale = 0;
	let cos = 1;
	let sin = 0;
	let w = 0;
	let h = 0;

	function resize(canvas: HTMLCanvasElement, width: number, height: number) {
		const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2600000 / (width * height)));
		w = Math.max(1, Math.round(width * ratio));
		h = Math.max(1, Math.round(height * ratio));
		if (w === canvas.width && h === canvas.height && scale) return false;
		canvas.width = w;
		canvas.height = h;
		const vertical = w / h < 0.87;
		const rotation = vertical ? 1.36 : 0.135;
		cos = Math.cos(rotation);
		sin = Math.sin(rotation);
		scale = vertical ? Math.min(w * 0.71, h * 0.282) : Math.min(w * 0.372, h * 0.536);
		matrix.set([2 * cos * scale / w, 2 * sin * scale / h, -2 * sin * scale / w, 2 * cos * scale / h]);
		return true;
	}

	function point(u: number, v: number) {
		const x = (u - 0.5) * w / scale;
		const y = (0.5 - v) * h / scale;
		simulation.hand.x = cos * x + sin * y;
		simulation.hand.y = cos * y - sin * x;
	}

	function beacon() {
		const { crossing, curve } = simulation;
		const i = Math.floor(crossing) * 4;
		const j = (i + 4) % curve.length;
		const f = crossing % 1;
		return {
			x: curve[i] + (curve[j] - curve[i]) * f,
			y: curve[i + 1] + (curve[j + 1] - curve[i + 1]) * f,
			z: curve[i + 2]
		};
	}

	return {
		matrix, point, resize, beacon,
		get scale() { return scale; },
		get cos() { return cos; },
		get sin() { return sin; }
	};
}

export type View = ReturnType<typeof createView>;
