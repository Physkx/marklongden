import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const outputRoot = join(process.cwd(), '.svelte-kit', 'cloudflare');
const siteUrl = 'https://marklongden.com';

const pages = [
	{
		route: '/',
		file: 'index.html',
		url: `${siteUrl}/`,
		title: 'Mark Longden | IT Architect &amp; AI Engineer in New Zealand',
		og: 'home',
		schemaTypes: ['Person', 'WebSite', 'ProfilePage']
	},
	{
		route: '/blog/programmers-of-the-universe',
		file: 'blog/programmers-of-the-universe.html',
		url: `${siteUrl}/blog/programmers-of-the-universe`,
		title: 'The Programmers of the Universe: Recursion, Emergence &amp; Mind',
		og: 'programmers-of-the-universe',
		schemaTypes: ['Person', 'WebSite', 'WebPage', 'BlogPosting']
	},
	{
		route: '/singularity',
		file: 'singularity.html',
		url: `${siteUrl}/singularity`,
		title: 'Singularity: ASCII Black Hole &amp; Game of Life Field',
		og: 'home',
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	{
		route: '/game-of-life',
		file: 'game-of-life.html',
		url: `${siteUrl}/game-of-life`,
		title: "Conway's Game of Life | Emergence &amp; Complexity Sandbox",
		og: 'game-of-life',
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	}
];

function readBuiltFile(path) {
	const file = join(outputRoot, path);
	assert.equal(existsSync(file), true, `Expected built file ${path}`);
	return readFileSync(file, 'utf8');
}

function extractStructuredData(html) {
	const scripts = [
		...html.matchAll(
			/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
		)
	];
	assert.equal(scripts.length, 1, 'Expected exactly one JSON-LD script');
	const parsed = JSON.parse(scripts[0][1]);
	assert.equal(parsed['@context'], 'https://schema.org');
	assert.ok(Array.isArray(parsed['@graph']), 'Expected a JSON-LD @graph');
	return parsed['@graph'];
}

function hasType(graph, type) {
	return graph.some((node) => {
		const nodeType = node['@type'];
		return Array.isArray(nodeType) ? nodeType.includes(type) : nodeType === type;
	});
}

function findType(graph, type) {
	return graph.find((node) => node['@type'] === type);
}

const essayHtml = 'blog/programmers-of-the-universe.html';
const essayUrl = `${siteUrl}/blog/programmers-of-the-universe`;
const markdownUrl = `${essayUrl}.md`;

test('built pages expose required SEO metadata and JSON-LD', () => {
	for (const page of pages) {
		const html = readBuiltFile(page.file);

		assert.ok(html.includes(`<title>${page.title}</title>`), `${page.route} title`);
		assert.ok(/<meta name="description" content="[^"]+"/.test(html), `${page.route} description`);
		assert.ok(
			html.includes(`<link rel="canonical" href="${page.url}"`),
			`${page.route} canonical`
		);
		assert.ok(html.includes('<meta name="robots" content="index,follow,'), `${page.route} robots`);
		assert.ok(html.includes(`<meta property="og:url" content="${page.url}"`), `${page.route} Open Graph URL`);
		assert.ok(html.includes('<html lang="en-NZ"'), `${page.route} html lang`);
		assert.ok(
			html.includes(`<meta property="og:image" content="${siteUrl}/og/${page.og}.png"`),
			`${page.route} Open Graph image`
		);
		assert.ok(html.includes('<meta property="og:image:width" content="1200"'), `${page.route} og:image width`);
		assert.ok(html.includes('<meta property="og:image:height" content="630"'), `${page.route} og:image height`);
		assert.ok(
			new RegExp(`<link rel="alternate" type="application/rss\\+xml"[^>]*href="${siteUrl}/rss\\.xml"`).test(html),
			`${page.route} RSS alternate`
		);
		assert.ok(
			new RegExp(`<link rel="alternate" type="text/plain"[^>]*href="${siteUrl}/llms\\.txt"`).test(html),
			`${page.route} llms.txt alternate`
		);
		assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image"'), `${page.route} Twitter card`);

		const graph = extractStructuredData(html);
		for (const schemaType of page.schemaTypes) {
			assert.equal(hasType(graph, schemaType), true, `${page.route} ${schemaType} schema`);
		}

		const ids = graph.map((node) => node['@id']).filter((id) => typeof id === 'string');
		assert.equal(new Set(ids).size, ids.length, `${page.route} schema IDs should be unique`);

		const person = findType(graph, 'Person');
		assert.equal(typeof person.description, 'string', `${page.route} Person description`);
		assert.ok(Array.isArray(person.knowsAbout) && person.knowsAbout.length > 0, `${page.route} Person knowsAbout`);
		assert.equal(person.worksFor?.name, 'ITarchitects', `${page.route} Person worksFor name`);
		assert.equal(person.worksFor?.url, 'https://itarchitects.co.nz/', `${page.route} Person worksFor url`);
	}
});

test('home links ITarchitects as an employer, not an identity', () => {
	const html = readBuiltFile('index.html');
	const links = html.match(/<a\b[^>]*href="https:\/\/itarchitects\.co\.nz\/?"[^>]*>/g) || [];
	assert.ok(links.length > 0, 'home links to ITarchitects');
	for (const link of links) {
		assert.doesNotMatch(link, /rel="[^"]*\bme\b/, 'ITarchitects link must not carry rel="me"');
	}
});

test('BlogPosting schema mirrors the essay heading and section anchors', () => {
	const html = readBuiltFile(essayHtml);
	const article = findType(extractStructuredData(html), 'BlogPosting');

	assert.equal(article.headline, 'The Programmers of the Universe');
	const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
	const h1Text = h1
		.replace(/<br\s*\/?>/g, ' ')
		.replace(/<[^>]+>/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	assert.equal(h1Text, article.headline, 'headline matches H1');
	assert.equal(article.alternativeHeadline, 'Recursion, Emergence, and the All-Pervading Mind');
	assert.ok(html.includes(`>${article.alternativeHeadline}</div>`), 'alternativeHeadline matches subtitle');
	assert.equal(article.articleSection, 'Cosmology & Philosophy of Mind');
	assert.ok(article.about.length > 0, 'about entries');
	assert.ok(article.mentions.length > 0, 'mentions entries');
	assert.ok(article.citation.length > 0, 'citation entries');

	const sectionIds = new Set(
		[...html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1])
	);
	assert.equal(article.hasPart.length, sectionIds.size, 'hasPart entries');
	for (const part of article.hasPart) {
		const [base, fragment] = part['@id'].split('#');
		assert.equal(base, essayUrl, `${part['@id']} base URL`);
		assert.ok(sectionIds.has(fragment), `#${fragment} exists as a <section> id`);
	}

	assert.ok(
		html.includes('<meta property="article:section" content="Cosmology &amp; Philosophy of Mind"'),
		'article:section meta'
	);
	assert.ok(
		html.includes(`<link rel="alternate" type="text/markdown"`) && html.includes(`href="${markdownUrl}"`),
		'Markdown alternate'
	);
});

test('the game of life page is about Conway\'s Game of Life', () => {
	const webPage = findType(extractStructuredData(readBuiltFile('game-of-life.html')), 'WebPage');
	assert.equal(webPage.about?.name, "Conway's Game of Life");
	assert.equal(webPage.about?.sameAs, 'https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life');
});

test('svg-animation is noindex and stays out of the sitemap', () => {
	const html = readBuiltFile('svg-animation.html');
	assert.ok(html.includes('<meta name="robots" content="noindex,follow"'), 'noindex,follow');
	assert.ok(html.includes(`<link rel="canonical" href="${siteUrl}/svg-animation"`), 'canonical');
	assert.equal(readBuiltFile('sitemap.xml').includes('/svg-animation'), false, 'absent from sitemap');
});

test('essay and singularity pages expose landmarks', () => {
	const essay = readBuiltFile(essayHtml);
	assert.ok(/<main\b/.test(essay), 'essay main');
	assert.ok(/<a\b[^>]*href="(\/|\.\.\/)"[^>]*>\s*Mark Longden/.test(essay), 'essay author link back home');

	const singularity = readBuiltFile('singularity.html');
	assert.ok(/<main\b/.test(singularity), 'singularity main');
	assert.ok(/<h1\b[^>]*>\s*Singularity\s*<\/h1>/.test(singularity), 'singularity h1');
});

test('llms.txt lists the essay, its mirror, the feed, and every section', () => {
	const llms = readBuiltFile('llms.txt');
	const article = findType(extractStructuredData(readBuiltFile(essayHtml)), 'BlogPosting');

	assert.ok(llms.startsWith('# Mark Longden'), 'llms.txt heading');
	for (const url of [`(${essayUrl})`, `(${markdownUrl})`, `(${siteUrl}/rss.xml)`]) {
		assert.ok(llms.includes(url), `llms.txt links ${url}`);
	}
	for (const part of article.hasPart) {
		assert.ok(llms.includes(`(${part['@id']})`), `llms.txt lists ${part['@id']}`);
	}
});

test('rss.xml is an RSS 2.0 feed with the essay', () => {
	const rss = readBuiltFile('rss.xml');
	const rfc822 = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;

	assert.match(rss, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
	assert.match(rss, /<rss version="2\.0"/);
	assert.match(rss, /<atom:link href="https:\/\/marklongden\.com\/rss\.xml" rel="self"/);
	assert.match(rss, /<item>/);
	assert.ok(rss.includes('<title>The Programmers of the Universe</title>'), 'essay item title');

	const dates = [...rss.matchAll(/<(pubDate|lastBuildDate)>([^<]+)<\/\1>/g)].map((match) => match[2]);
	assert.ok(dates.length >= 2, 'feed carries pubDate and lastBuildDate');
	for (const date of dates) {
		assert.match(date, rfc822, `${date} is an RFC 822 date`);
	}
});

test('the Markdown mirror is clean full essay text', () => {
	const markdown = readBuiltFile('blog/programmers-of-the-universe.md');
	const article = findType(extractStructuredData(readBuiltFile(essayHtml)), 'BlogPosting');
	const headings = markdown.match(/^## .+$/gm) || [];

	assert.ok(markdown.startsWith('# The Programmers of the Universe'), 'Markdown title');
	assert.equal(
		headings.filter((heading) => heading !== '## References').length,
		article.hasPart.length,
		'section headings'
	);
	assert.ok(headings.includes('## References'), 'References heading');
	assert.ok(markdown.split(/\s+/).filter(Boolean).length > 10000, 'over 10,000 words');
	for (const leftover of ['<section', '<p>', '<figure', '<style', '{resolve(']) {
		assert.equal(markdown.includes(leftover), false, `no leftover ${leftover}`);
	}
});

test('Cloudflare headers serve the Markdown mirror and feed correctly', () => {
	const headers = readBuiltFile('_headers');
	const block = (path) => {
		const start = headers.indexOf(`${path}\n`);
		assert.notEqual(start, -1, `${path} header rule`);
		const rest = headers.slice(start + path.length + 1);
		const end = rest.search(/^\S/m);
		return end === -1 ? rest : rest.slice(0, end);
	};

	const markdown = block('/blog/programmers-of-the-universe.md');
	assert.match(markdown, /Content-Type: text\/markdown; charset=utf-8/);
	assert.ok(markdown.includes(`Link: <${essayUrl}>; rel="canonical"`), 'Markdown canonical Link header');
	assert.match(block('/rss.xml'), /Content-Type: application\/rss\+xml; charset=utf-8/);
	assert.match(headers, /^\/_app\/immutable\/\*$/m, 'autogenerated _app rules kept');
});

test('article dates are visible, semantic, and match BlogPosting schema', () => {
	const html = readBuiltFile('blog/programmers-of-the-universe.html');
	const graph = extractStructuredData(html);
	const article = graph.find((node) => node['@type'] === 'BlogPosting');

	for (const iso of [article.datePublished, article.dateModified]) {
		assert.match(
			iso,
			/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/,
			`schema date ${iso} is not an ISO datetime with a zone`
		);
	}

	const published = article.datePublished.slice(0, 10);

	assert.ok(
		article.dateModified >= article.datePublished,
		'dateModified is earlier than datePublished'
	);

	const readable = new Date(`${published}T00:00:00Z`).toLocaleDateString('en-NZ', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});

	assert.ok(
		html.includes(`<time datetime="${published}">${readable}</time>`),
		`Expected a visible <time> for ${published} reading "${readable}"`
	);
});

test('sitemap and robots expose only canonical indexable pages', () => {
	const sitemap = readBuiltFile('sitemap.xml');
	const robots = readBuiltFile('robots.txt');

	assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
	for (const page of pages) {
		assert.ok(sitemap.includes(`<loc>${page.url}</loc>`), `${page.route} sitemap entry`);
	}
	assert.equal((sitemap.match(/<url>/g) || []).length, pages.length);
	const lastmods = new Map(
		[...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((match) => [
			match[1],
			match[2]
		])
	);
	assert.equal(lastmods.size, pages.length, 'every sitemap entry has a lastmod');
	for (const lastmod of lastmods.values()) {
		assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/, `${lastmod} is a YYYY-MM-DD date`);
	}
	const article = findType(extractStructuredData(readBuiltFile(essayHtml)), 'BlogPosting');
	assert.equal(lastmods.get(essayUrl), article.dateModified.slice(0, 10), 'essay lastmod');
	assert.match(robots, /^User-agent: \*$/m);
	assert.match(robots, /^Allow: \/$/m);
	assert.match(robots, /^Sitemap: https:\/\/marklongden\.com\/sitemap\.xml$/m);
});
