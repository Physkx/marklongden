import { dev } from '$app/env';
import { env } from 'cloudflare:workers';
import { parseByteRange, streamByteRange } from '#lib/byte-range.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, request, url }) => {
	if (!Object.hasOwn(FILM_BYTES, params.name)) return new Response('Not found', { status: 404 });
	const path = `/films/${params.name}.mp4`;
	if (dev) return new Response(null, { status: 307, headers: { Location: path } });

	const size = FILM_BYTES[params.name];
	const known = request.headers.get('if-none-match');
	const asset = await env.ASSETS.fetch(new URL(path, url), {
		headers: known ? { 'If-None-Match': known } : {}
	});
	const headers = new Headers(asset.headers);
	if (asset.status !== 200 || !asset.body) {
		return new Response(asset.body, { status: asset.status, headers });
	}

	headers.set('Accept-Ranges', 'bytes');
	const validator = request.headers.get('if-range');
	const requested = validator && validator !== headers.get('etag') ? null : request.headers.get('range');
	const range = parseByteRange(requested, size);

	if (range === 'unsatisfiable') {
		await asset.body.cancel();
		headers.delete('Content-Type');
		headers.set('Content-Range', `bytes */${size}`);
		return new Response(null, { status: 416, headers });
	}

	const { start, end } = range ?? { start: 0, end: size - 1 };
	const length = end - start + 1;
	const status = range ? 206 : 200;
	headers.set('Content-Length', String(length));
	if (range) headers.set('Content-Range', `bytes ${start}-${end}/${size}`);

	if (request.method === 'HEAD') {
		await asset.body.cancel();
		return new Response(null, { status, headers });
	}
	return new Response(length === size ? asset.body : streamByteRange(asset.body, start, length), {
		status,
		headers
	});
};
