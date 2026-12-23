import {
	absoluteUrl,
	agentBrowsersRouteSeos,
	agentBrowsersSeo,
	programmersOfTheUniverseSeo,
	seoEntries,
	site,
	type SeoEntry
} from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const prerender = true;

const markdownSummaries = new Map<SeoEntry, string>([
	[
		programmersOfTheUniverseSeo,
		'The full essay text as clean Markdown, with section headings, figure captions, quotations, and references.'
	],
	[
		agentBrowsersSeo,
		'The full benchmark report as clean Markdown, with quick picks, tier lists, findings, caveats, FAQs, and methodology.'
	]
]);

const sectionLines = (entry: SeoEntry): string[] =>
	(entry.sections ?? []).map(
		(section) => `- [${section.name}](${entry.canonical}#${section.id}): ${section.description}`
	);

export const GET: RequestHandler = () => {
	const essay = programmersOfTheUniverseSeo;
	const pages = seoEntries.flatMap((entry) => {
		const bullet = `- [${entry.label}](${entry.canonical}): ${entry.description}`;
		if (!entry.markdownPath) return [bullet];
		const title = entry.headline ?? entry.label;
		const summary = markdownSummaries.get(entry) ?? entry.description;
		return [bullet, `- [${title} (Markdown)](${absoluteUrl(entry.markdownPath)}): ${summary}`];
	});

	const lines = [
		`# ${site.name}`,
		'',
		`> ${site.author.name} is an ${site.author.jobTitle} in New Zealand who builds AI agent systems and full-stack software. He publishes hands-on AI agent engineering benchmarks, led by "${agentBrowsersSeo.headline}" (18 macOS browsers, 33 drivers and MCP servers, and 15 model setups tested for speed, RAM, token cost, 1Password autofill, and security), and long-form writing on computation, physics, emergence, and consciousness, led by the essay "${essay.headline}".`,
		'',
		'## Pages',
		'',
		...pages,
		`- [RSS feed](${absoluteUrl('/rss.xml')}): New essays and benchmark reports as RSS 2.0.`,
		'',
		'## Benchmark Sections',
		'',
		...agentBrowsersRouteSeos.flatMap(sectionLines),
		'',
		'## Essay Sections',
		'',
		...sectionLines(essay),
		''
	];

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8'
		}
	});
};
