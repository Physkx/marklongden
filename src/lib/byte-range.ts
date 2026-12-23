export type ByteRange = { start: number; end: number };

const CHUNK = 256 * 1024;

export function parseByteRange(header: string | null, size: number): ByteRange | 'unsatisfiable' | null {
	const match = header?.match(/^bytes=(\d*)-(\d*)$/i);
	if (!match || (!match[1] && !match[2])) return null;
	const [, first, last] = match;
	if (first && last && Number(last) < Number(first)) return null;
	const start = first ? Number(first) : Math.max(0, size - Number(last));
	const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
	return start > end ? 'unsatisfiable' : { start, end };
}

async function copyByteRange(
	source: ReadableStream<Uint8Array<ArrayBuffer>>,
	sink: WritableStream<Uint8Array>,
	start: number,
	length: number
) {
	const reader = source.getReader({ mode: 'byob' });
	const writer = sink.getWriter();
	let buffer = new ArrayBuffer(CHUNK);

	async function read(bytes: number) {
		const wanted = Math.min(bytes, CHUNK);
		const { value, done } = await reader.readAtLeast(wanted, new Uint8Array(buffer, 0, wanted));
		if (done || !value) throw new Error('The film ended before the requested range');
		buffer = value.buffer;
		return value;
	}

	try {
		for (let left = start; left > 0; ) left -= (await read(left)).byteLength;
		for (let left = length; left > 0; ) {
			const chunk = await read(left);
			left -= chunk.byteLength;
			await writer.write(chunk);
		}
		await writer.close();
	} catch (cause) {
		await writer.abort(cause).catch(() => {});
	} finally {
		await reader.cancel().catch(() => {});
	}
}

export function streamByteRange(source: ReadableStream<Uint8Array<ArrayBuffer>>, start: number, length: number) {
	const { readable, writable } = new FixedLengthStream(length);
	void copyByteRange(source, writable, start, length);
	return readable;
}
