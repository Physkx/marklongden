import { essays } from '#lib/content/essays.js';
import { absoluteUrl, agentBrowsersSeo, escapeXml, homeSeo, site } from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const prerender = true;

const rfc822 = (iso: string): string => new Date(`${iso}T00:00:00Z`).toUTCString();

type FeedItem = {
	title: string;
	href: string;
	published: string;
	revised: string;
	description: string;
};

export const GET: RequestHandler = () => {
	const feedUrl = absoluteUrl('/rss.xml');
	const feedItems: FeedItem[] = [
		...essays.map((essay) => ({
			title: essay.title,
			href: essay.href,
			published: essay.published,
			revised: essay.revised,
			description: `${essay.subtitle}. ${essay.blurb}`
		})),
		{
			title: agentBrowsersSeo.headline ?? agentBrowsersSeo.label,
			href: agentBrowsersSeo.path,
			published: agentBrowsersSeo.datePublished ?? agentBrowsersSeo.lastModified,
			revised: agentBrowsersSeo.lastModified,
			description: agentBrowsersSeo.description
		}
	].sort((a, b) => b.published.localeCompare(a.published));
	const lastBuild =
		feedItems.map((item) => item.revised).sort().at(-1) ?? homeSeo.lastModified;
	const items = feedItems
		.map((item) => {
			const link = escapeXml(absoluteUrl(item.href));
			return [
				'    <item>',
				`      <title>${escapeXml(item.title)}</title>`,
				`      <link>${link}</link>`,
				`      <guid isPermaLink="true">${link}</guid>`,
				`      <pubDate>${rfc822(item.published)}</pubDate>`,
				`      <description>${escapeXml(item.description)}</description>`,
				'    </item>'
			].join('\n');
		})
		.join('\n');

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		'  <channel>',
		`    <title>${escapeXml(site.name)}</title>`,
		`    <link>${escapeXml(absoluteUrl('/'))}</link>`,
		`    <description>${escapeXml(homeSeo.description)}</description>`,
		`    <language>${escapeXml(site.language)}</language>`,
		`    <lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>`,
		`    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
		items,
		'  </channel>',
		'</rss>',
		''
	].join('\n');

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8'
		}
	});
};
