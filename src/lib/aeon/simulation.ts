const samples = 512;
const droplets = 6144;

type Aeon = WebAssembly.Exports & {
	memory: WebAssembly.Memory;
	blood_alloc: (bytes: number, alignment: number) => number;
	step: (...values: number[]) => void;
};

type Hand = { x: number; y: number; pull: number; burst: number };

export async function createSimulation(signal: AbortSignal) {
	const response = await fetch(new URL('./aeon.wasm?no-inline', import.meta.url), { signal });
	if (!response.ok) throw new Error('Aeon module unavailable');
	const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
	signal.throwIfAborted();
	const { memory, blood_alloc, step } = instance.exports as Aeon;
	const length = samples * 4;
	const offset = blood_alloc((length * 2 + droplets * 8) * 4, 16);
	if (!offset) throw new Error('Aeon allocation failed');
	const curve = new Float32Array(memory.buffer, offset, length);
	const flow = new Float32Array(memory.buffer, offset + curve.byteLength, length);
	const spray = new Float32Array(memory.buffer, offset + curve.byteLength * 2, droplets * 8);
	const hand: Hand = { x: 0, y: 0, pull: 0, burst: 0 };
	let time = 0;
	let crossing = 0;
	const echo = { x: 0, y: 0, start: -10 };

	function splash(strength = 1) {
		let nearest = Infinity;
		for (let i = 0; i < curve.length; i += 4) {
			const distance = (curve[i] - hand.x) ** 2 + (curve[i + 1] - hand.y) ** 2;
			if (distance >= nearest) continue;
			nearest = distance;
			crossing = i / 4;
		}
		echo.start = time;
		echo.x = hand.x;
		echo.y = hand.y;
		hand.burst = strength;
	}

	function tick(dt: number) {
		time += dt;
		crossing = (crossing + dt * samples * 0.081) % samples;
		step(
			offset, length, flow.byteOffset, length, spray.byteOffset, spray.length,
			time, dt, hand.x, hand.y, hand.pull, hand.burst
		);
		hand.burst = 0;
	}

	function reset() {
		time = 0;
		crossing = samples * 0.045;
		echo.start = -10;
		flow.fill(0);
		hand.burst = hand.pull = 0;
		tick(0);
		for (let i = 0; i < 35; i++) tick(1 / 90);
	}
	reset();
	return {
		curve, spray, hand, echo, splash, reset,
		get crossing() { return crossing; },
		get time() { return time; },
		advance(elapsed: number) {
			const steps = Math.ceil(elapsed * 90);
			for (let i = 0; i < steps; i++) tick(elapsed / steps);
		}
	};
}

export type Simulation = Awaited<ReturnType<typeof createSimulation>>;
