import { absoluteUrl, programmersOfTheUniverseSeo, seoEntries, site } from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const essay = programmersOfTheUniverseSeo;
	const markdownBullet = `- [${essay.headline} (Markdown)](${absoluteUrl(essay.markdownPath)}): The full essay text as clean Markdown, with section headings, figure captions, quotations, and references.`;
	const pages = seoEntries.flatMap((entry) => {
		const bullet = `- [${entry.label}](${entry.canonical}): ${entry.description}`;
		return entry === essay ? [bullet, markdownBullet] : [bullet];
	});
	const sections = essay.sections.map(
		(section) => `- [${section.name}](${essay.canonical}#${section.id}): ${section.description}`
	);

	const lines = [
		`# ${site.name}`,
		'',
		`> ${site.author.name} is an ${site.author.jobTitle} in New Zealand who builds AI agent systems and full-stack software. His personal writing explores computation, physics, emergence, and consciousness, led by the long-form essay "${essay.headline}".`,
		'',
		'## Pages',
		'',
		...pages,
		`- [RSS feed](${absoluteUrl('/rss.xml')}): New essays as RSS 2.0.`,
		'',
		'## Essay Sections',
		'',
		...sections,
		''
	];

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8'
		}
	});
};
