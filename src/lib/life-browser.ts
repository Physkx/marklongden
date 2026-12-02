import { createBoard } from './life.ts';
import { enableLifeWasm } from './life-wasm.ts';

let compiled: Promise<WebAssembly.Module> | undefined;

export function createLifeBoard(...args: Parameters<typeof createBoard>) {
	const board = createBoard(...args);
	if (typeof WebAssembly !== 'undefined' && typeof WebAssembly.compileStreaming === 'function') {
		compiled ??= WebAssembly.compileStreaming(fetch(new URL('./life.wasm?no-inline', import.meta.url)));
		void compiled.then((module) => enableLifeWasm(board, module)).catch(() => {
			compiled = undefined;
		});
	}
	return board;
}
