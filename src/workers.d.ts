declare const FILM_BYTES: Record<string, number>;

declare module 'cloudflare:workers' {
	export const env: { ASSETS: { fetch: typeof fetch } };
}

declare class FixedLengthStream extends TransformStream<Uint8Array, Uint8Array<ArrayBuffer>> {
	constructor(length: number);
}

interface ReadableStreamBYOBReader {
	readAtLeast(
		bytes: number,
		view: Uint8Array<ArrayBuffer>
	): Promise<ReadableStreamReadResult<Uint8Array<ArrayBuffer>>>;
}
