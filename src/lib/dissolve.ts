import { BAYER8, CELL } from '#lib/dither.js';

export type DissolveOptions = {
	out?: boolean;
	duration?: number;
	from?: number;
};

export type Dissolve = {
	readonly finished: Promise<void>;
	readonly coverage: number;
	cancel(): void;
};

function paint(context: CanvasRenderingContext2D, frame: ImageData, progress: number) {
	const { width, height, data } = frame;

	for (let y = 0; y < height; y++) {
		const row = BAYER8[y % 8];
		for (let x = 0; x < width; x++) {
			data[(y * width + x) * 4 + 3] = row[x % 8] < progress ? 255 : 0;
		}
	}

	context.putImageData(frame, 0, 0);
}

export function dissolve(canvas: HTMLCanvasElement, options: DissolveOptions = {}): Dissolve {
	const { out = false, duration = 460, from = out ? 1 : 0 } = options;

	let coverage = from;
	let frameId = 0;
	let settle = () => {};
	const finished = new Promise<void>((resolve) => {
		settle = resolve;
	});

	const handle: Dissolve = {
		finished,
		get coverage() {
			return coverage;
		},
		cancel() {
			cancelAnimationFrame(frameId);
			settle();
		}
	};

	const context = canvas.getContext('2d');
	if (!context) {
		settle();
		return handle;
	}

	const width = Math.max(1, Math.ceil(canvas.clientWidth / CELL));
	const height = Math.max(1, Math.ceil(canvas.clientHeight / CELL));
	canvas.width = width;
	canvas.height = height;

	const [r, g, b] = (getComputedStyle(canvas).color.match(/\d+/g) ?? ['0', '0', '0']).map(Number);
	const frame = context.createImageData(width, height);
	for (let i = 0; i < frame.data.length; i += 4) {
		frame.data[i] = r;
		frame.data[i + 1] = g;
		frame.data[i + 2] = b;
	}

	paint(context, frame, from);

	const started = performance.now();

	const step = (now: number) => {
		const elapsed = Math.min(1, (now - started) / duration);
		coverage = out ? from * (1 - elapsed) : from + (1 - from) * (1 - (1 - elapsed) ** 3);

		paint(context, frame, coverage);

		if (elapsed < 1) frameId = requestAnimationFrame(step);
		else settle();
	};

	frameId = requestAnimationFrame(step);

	return handle;
}
