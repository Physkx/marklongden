import essaySource from '../programmers-of-the-universe/+page.svelte?raw';
import { programmersOfTheUniverse } from '#lib/content/essays.js';
import { essaySvelteToMarkdown } from '#lib/markdown-essay.js';
import { programmersOfTheUniverseSeo, site } from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const markdown = essaySvelteToMarkdown(essaySource, programmersOfTheUniverse, {
		author: site.author.name,
		canonical: programmersOfTheUniverseSeo.canonical
	});

	return new Response(markdown, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			Link: `<${programmersOfTheUniverseSeo.canonical}>; rel="canonical"`
		}
	});
};
