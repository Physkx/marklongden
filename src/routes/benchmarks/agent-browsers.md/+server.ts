import { benchmarkMarkdown } from '#lib/markdown-benchmark.js';
import { agentBrowsersSeo, site } from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(benchmarkMarkdown({ author: site.author.name, canonical: agentBrowsersSeo.canonical }), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			Link: `<${agentBrowsersSeo.canonical}>; rel="canonical"`
		}
	});
