import { LEVELS } from './dither.ts';

export const TICK = 1 / 60;
export const DOCK_ROWS = 24;

export const idleHand = (): Hand => ({ x: -1e4, y: -1e4, dx: 0, dy: 0, pull: 0 });

const MARGIN = 1;
const BONDS_PER_DROP = 48;
const WORD = 4;

type MachineExports = WebAssembly.Exports & {
	memory: WebAssembly.Memory;
	__wasm_call_ctors(): void;
	blood_alloc(bytes: number, align: number): number;
	blood_free(at: number, bytes: number): void;
	machine_drop_size(): number;
	machine_bond_size(): number;
	machine_cells(): number;
	machine_period(): number;
	machine_begin(drops: number, count: number, clock: number): void;
	machine_halve(drops: number, count: number): number;
	machine_step(
		drops: number, count: number, heads: number, headCount: number, bonds: number, bondCount: number,
		clock: number, width: number, height: number,
		x: number, y: number, dx: number, dy: number, pull: number
	): number;
	machine_splash(
		drops: number, count: number, clock: number, width: number, height: number,
		x: number, y: number, force: number
	): void;
	machine_draw(
		drops: number, count: number, sum: number, sums: number, tone: number, tones: number,
		cover: number, covers: number, cells: number, cellCount: number, ramp: number, stops: number,
		width: number, height: number, stride: number, clock: number, lag: number, paper: number
	): void;
};

export type Hand = { x: number; y: number; dx: number; dy: number; pull: number };

export type Frame = { pixels: Uint8ClampedArray<ArrayBuffer>; stride: number; margin: number };

export type Machine = ReturnType<typeof createMachine>;

export function createMachine(module: WebAssembly.Module, count: number, clock = 0) {
	const blood = new WebAssembly.Instance(module).exports as MachineExports;
	blood.__wasm_call_ctors();

	const claim = (bytes: number) => {
		const at = blood.blood_alloc(bytes, 16) >>> 0;
		if (at === 0) throw new RangeError('No memory left for the machine');
		return at;
	};

	const lap = 2 * blood.machine_period();
	const headCount = blood.machine_cells() >>> 0;
	const bondCount = count * BONDS_PER_DROP;
	const drops = claim(count * blood.machine_drop_size());
	const heads = claim(headCount * WORD);
	const bonds = claim(bondCount * blood.machine_bond_size());
	const ramp = claim(LEVELS * WORD);

	let live = count;
	let paper = false;
	let width = 0;
	let height = 0;
	let stride = 0;
	let cells = 0;
	let sheet = 0;
	let pixels = new Uint8ClampedArray(0);

	blood.machine_begin(drops, live, clock);

	return {
		get clock() {
			return clock;
		},
		get drops() {
			return live;
		},
		resize(cols: number, rows: number) {
			const bytes = 4 * cells * WORD;
			width = cols + 2 * MARGIN;
			height = rows + 2 * MARGIN;
			stride = (width + 7) & ~3;
			if (sheet) blood.blood_free(sheet, bytes);
			sheet = 0;
			cells = stride * height;
			sheet = claim(4 * cells * WORD);
		},
		dye(stops: [number, number, number][], onPaper: boolean) {
			const bytes = new Uint8Array(blood.memory.buffer, ramp, LEVELS * WORD);
			stops.forEach(([red, green, blue], i) => bytes.set([red, green, blue, 255], i * WORD));
			paper = onPaper;
		},
		step(hand: Hand) {
			blood.machine_step(
				drops, live, heads, headCount, bonds, bondCount, clock, width, height,
				hand.x + MARGIN, hand.y + MARGIN, hand.dx, hand.dy, hand.pull
			);
			clock = (clock + TICK) % lap;
		},
		splash(x: number, y: number, force: number) {
			blood.machine_splash(drops, live, clock, width, height, x + MARGIN, y + MARGIN, force);
		},
		halve() {
			live = blood.machine_halve(drops, live) >>> 0;
		},
		draw(lag: number): Frame {
			const plane = cells * WORD;
			const at = sheet + 3 * plane;
			blood.machine_draw(
				drops, live, sheet, cells, sheet + plane, cells, sheet + 2 * plane, cells, at, cells,
				ramp, LEVELS, width, height, stride, clock, lag, paper ? 1 : 0
			);
			if (pixels.buffer !== blood.memory.buffer || pixels.byteOffset !== at || pixels.length !== plane) {
				pixels = new Uint8ClampedArray(blood.memory.buffer, at, plane);
			}
			return { pixels, stride, margin: MARGIN };
		}
	};
}

export function createStage(machine: Machine, canvas: HTMLCanvasElement, hiddenRows = 0) {
	const ctx = canvas.getContext('2d', { alpha: false });
	if (!ctx) throw new Error('Canvas unavailable');
	let image: ImageData | null = null;
	let cols = 0;
	let rows = 0;

	const paint = (lag: number) => {
		const { pixels, stride, margin } = machine.draw(lag);
		if (image?.data !== pixels) image = new ImageData(pixels, stride);
		ctx.putImageData(image, -margin, -margin);
	};

	return {
		paint,
		fit(width: number, height: number, cell: number) {
			const across = Math.ceil(width / cell);
			const down = Math.ceil(height / cell);
			if (!across || !down) return;
			canvas.style.width = `${across * cell}px`;
			canvas.style.height = `${down * cell}px`;
			if (across === cols && down === rows) return;
			cols = across;
			rows = down;
			machine.resize(cols, rows + hiddenRows);
			canvas.width = cols;
			canvas.height = rows;
			paint(0);
		}
	};
}

export async function loadMachine(count: number, clock?: number): Promise<Machine> {
	const module = await WebAssembly.compileStreaming(
		fetch(new URL('./oldest-machine.wasm?no-inline', import.meta.url))
	);
	return createMachine(module, count, clock);
}
