import type { Board } from './life.ts';

type LifeExports = WebAssembly.Exports & {
	memory: WebAssembly.Memory;
	__heap_base: WebAssembly.Global;
	step: (cells: number, next: number, age: number, cols: number, rows: number, hash: number) => number;
};

export function enableLifeWasm(board: Board, module: WebAssembly.Module): void {
	const { memory, __heap_base, step } = new WebAssembly.Instance(module).exports as LifeExports;
	if (!(memory instanceof WebAssembly.Memory) ||
		!(__heap_base instanceof WebAssembly.Global) ||
		typeof step !== 'function') return;
	const base = Number(__heap_base.value);
	let checksum: Uint32Array;
	board.advance = () => {
		if (board.cells.buffer !== memory.buffer) {
			const length = board.cells.length;
			const start = base + Uint32Array.BYTES_PER_ELEMENT;
			try {
				const pages = Math.ceil((start + 4 * length - memory.buffer.byteLength) / 65536);
				if (pages > 0) memory.grow(pages);
				const buffer = memory.buffer;
				const cells = new Uint8Array(buffer, start, length);
				const next = new Uint8Array(buffer, start + length, length);
				const age = new Uint16Array(buffer, start + 2 * length, length);
				checksum = new Uint32Array(buffer, base, 1);
				cells.set(board.cells);
				age.set(board.age);
				board.cells = cells;
				board.next = next;
				board.age = age;
			} catch (error) {
				if (!(error instanceof RangeError)) throw error;
				delete board.advance;
				return;
			}
		}
		board.population = step(
			board.cells.byteOffset, board.next.byteOffset, board.age.byteOffset,
			board.cols, board.rows, board.touched ? 0 : base
		);
		return checksum[0];
	};
}
