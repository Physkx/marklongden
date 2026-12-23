import { escapeXml, seoEntries } from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const urls = seoEntries
		.map(
			(entry) =>
				`  <url><loc>${escapeXml(entry.canonical)}</loc><lastmod>${entry.lastModified}</lastmod></url>`
		)
		.join('\n');

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{
			headers: {
				'Content-Type': 'application/xml; charset=utf-8'
			}
		}
	);
};
