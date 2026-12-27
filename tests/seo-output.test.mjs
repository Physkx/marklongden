import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const outputRoot = join(process.cwd(), '.svelte-kit', 'cloudflare');
const siteUrl = 'https://marklongden.com';

const benchmarkRoot = '/benchmarks/agent-browsers';
const benchmarkUrl = `${siteUrl}${benchmarkRoot}`;
const benchmarkMarkdownUrl = `${benchmarkUrl}.md`;
const benchmarkPublished = '2026-12-03';

const benchmarkRoutes = [
	{ slug: '', title: 'Best Browsers for AI Agents: 2026 Benchmark | Mark Longden', h1: 'AI Agent Browser Benchmarks' },
	{ slug: 'drivers', title: 'Best Browser Drivers & MCPs for AI Agents: 33 Tested', h1: 'Browser Drivers and MCP Servers Compared' },
	{ slug: 'memory', title: 'AI Agent Browser RAM Benchmarks: Idle & Peak Memory', h1: 'Browser and Driver RAM Benchmarks' },
	{ slug: 'models', title: 'Best LLMs for Browser Automation: 15 Setups Tested', h1: 'Best LLM Models for Driving a Browser' },
	{ slug: 'scripting', title: '18 Browsers Benchmarked: Speed, PDF Text & DOM Edge Cases', h1: 'Scripted Core Tasks and Browser Feature Checks' },
	{ slug: 'security', title: 'AI Browser Security & Chromium CVE Patch Gaps: 18 Tested', h1: 'AI Browser Security and Patch Gaps' },
	{ slug: 'privacy', title: 'Most Private AI Browsers: Telemetry, Tracking & Bot Checks', h1: 'AI Browser Privacy and Bot Checks' },
	{ slug: 'signed-in', title: '1Password AI Agent Login, Signed-In Profiles & Handoff', h1: 'Signed-In Sessions, 1Password Autofill and Handoff' },
	{ slug: 'cloud-apis', title: 'Cloud Browsers, Agent SDKs & Web Extraction APIs Tested', h1: 'Cloud Browsers, Agent SDKs and Extraction APIs' },
	{ slug: 'controls', title: 'AI Browser Benchmark Methodology, Setup & Speedometer 3.1', h1: 'Benchmark Methodology, Setup and Speedometer 3.1' },
	{ slug: 'data', title: 'AI Browser & Driver Feature Matrix: Pricing, Speed & Bots', h1: 'Browser and Driver Pairing Data and Feature Matrix' }
];

function benchmarkPages() {
	return benchmarkRoutes.map(({ slug, title, h1 }) => {
		const route = slug ? `${benchmarkRoot}/${slug}` : benchmarkRoot;
		return {
			route,
			file: `${route.slice(1)}.html`,
			url: `${siteUrl}${route}`,
			title: title.replaceAll('&', '&amp;'),
			h1,
			og: 'agent-browsers',
			schemaTypes: ['Person', 'WebSite', 'WebPage', 'TechArticle', 'BreadcrumbList', ...(slug ? [] : ['Dataset'])]
		};
	});
}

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
		route: '/observatory',
		file: 'observatory.html',
		url: `${siteUrl}/observatory`,
		title: 'Experiments | Mark Longden',
		og: 'home',
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	{
		route: '/aeon',
		file: 'aeon.html',
		url: `${siteUrl}/aeon`,
		title: 'The Aeon Crossing | Mark Longden',
		og: 'programmers-of-the-universe',
		noindex: true,
		linkedFrom: ['observatory.html', 'blog/programmers-of-the-universe.html'],
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	{
		route: '/contraction',
		file: 'contraction.html',
		url: `${siteUrl}/contraction`,
		title: 'The Contraction | Mark Longden',
		og: 'programmers-of-the-universe',
		noindex: true,
		linkedFrom: ['observatory.html', 'blog/programmers-of-the-universe.html'],
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	{
		route: '/singularity',
		file: 'singularity.html',
		url: `${siteUrl}/singularity`,
		title: 'Singularity: ASCII Black Hole &amp; Game of Life Field',
		og: 'home',
		noindex: true,
		linkedFrom: ['observatory.html'],
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	{
		route: '/oldest-machine',
		file: 'oldest-machine.html',
		url: `${siteUrl}/oldest-machine`,
		title: 'The Oldest Machine | Mark Longden',
		og: 'home',
		noindex: true,
		linkedFrom: ['observatory.html'],
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	{
		route: '/game-of-life',
		file: 'game-of-life.html',
		url: `${siteUrl}/game-of-life`,
		title: "Conway's Game of Life | Emergence &amp; Complexity Sandbox",
		og: 'game-of-life',
		schemaTypes: ['Person', 'WebSite', 'WebPage']
	},
	...benchmarkPages()
];

const listedPages = pages.filter((page) => !page.noindex);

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
		const robots = page.noindex ? 'noindex"' : 'index,follow,';
		assert.ok(html.includes(`<meta name="robots" content="${robots}`), `${page.route} robots`);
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

test('the built HTML includes essay and singularity landmarks and the text galaxy', () => {
	const essay = readBuiltFile(essayHtml);
	assert.ok(/<main\b/.test(essay), 'essay main');
	assert.ok(/<a\b[^>]*href="(\/|\.\.\/)"[^>]*>\s*Mark Longden/.test(essay), 'essay author link back home');

	const singularity = readBuiltFile('singularity.html');
	assert.ok(/<main\b/.test(singularity), 'singularity main');
	assert.ok(/<h1\b[^>]*>\s*Singularity\s*<\/h1>/.test(singularity), 'singularity h1');

	const layers = Array.from(singularity.matchAll(/\bdata-ascii-layer\b[^>]*>([^<]*)</g), ([, text]) => text.trim());
	assert.ok(layers.length === 4 && layers.every(Boolean), 'four nonempty text layers before hydration');
	const comments = Array.from(singularity.matchAll(/<!--([\s\S]*?)-->/g), ([, text]) => text);
	assert.ok(comments.some((text) => text.includes('Complexity arises from simple rules.')), 'galaxy greeting in page source');
});

test('llms.txt lists published pages, both Markdown mirrors, all sections, and the feed', () => {
	const llms = readBuiltFile('llms.txt');
	const article = findType(extractStructuredData(readBuiltFile(essayHtml)), 'BlogPosting');

	assert.ok(llms.startsWith('# Mark Longden'), 'llms.txt heading');
	for (const url of [
		...listedPages.map((page) => page.url),
		markdownUrl,
		benchmarkMarkdownUrl,
		`${siteUrl}/rss.xml`
	]) {
		assert.ok(llms.includes(`(${url})`), `llms.txt links ${url}`);
	}
	assert.ok(llms.includes('## Benchmark Sections'), 'benchmark sections heading');
	const benchmarkParts = benchmarkPages().flatMap(
		(page) => findType(extractStructuredData(readBuiltFile(page.file)), 'TechArticle').hasPart
	);
	for (const part of [...article.hasPart, ...benchmarkParts]) {
		assert.ok(llms.includes(`(${part['@id']})`), `llms.txt lists ${part['@id']}`);
	}
});

test('benchmark sub-routes expose TechArticle, breadcrumbs, resolvable sections and a visible publish date', () => {
	for (const page of benchmarkPages()) {
		const html = readBuiltFile(page.file);
		const graph = extractStructuredData(html);
		const article = findType(graph, 'TechArticle');

		const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
		assert.equal(h1.replace(/<[^>]+>/g, '').trim(), page.h1, `${page.route} H1`);
		assert.equal(article.headline, page.h1, `${page.route} headline matches H1`);
		assert.equal(article.articleSection, 'AI Agent Benchmarks', `${page.route} articleSection`);
		assert.ok(article.about.length > 0, `${page.route} about entries`);
		assert.ok(article.dateModified >= article.datePublished, `${page.route} dateModified`);
		assert.equal(article.datePublished.slice(0, 10), benchmarkPublished, `${page.route} datePublished`);

		const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
		assert.ok(article.hasPart.length > 0, `${page.route} hasPart entries`);
		for (const part of article.hasPart) {
			const [base, fragment] = part['@id'].split('#');
			assert.equal(base, page.url, `${part['@id']} base URL`);
			assert.ok(ids.has(fragment), `${page.route} #${fragment} exists in built HTML`);
		}

		const readable = new Date(`${benchmarkPublished}T00:00:00Z`).toLocaleDateString('en-NZ', {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			timeZone: 'UTC'
		});
		assert.ok(
			html.includes(`<time datetime="${benchmarkPublished}">${readable}</time>`),
			`${page.route} visible <time> for ${benchmarkPublished}`
		);
		assert.equal((html.match(/<time\b/g) || []).length, 1, `${page.route} shows only the publish date`);

		const breadcrumbs = findType(graph, 'BreadcrumbList').itemListElement;
		assert.equal(breadcrumbs[0].item, `${siteUrl}/`, `${page.route} breadcrumb home`);
		assert.equal(breadcrumbs.at(-1).item, page.url, `${page.route} breadcrumb leaf`);
		breadcrumbs.forEach((crumb, index) => assert.equal(crumb.position, index + 1));

		const current = [...html.matchAll(/<a\b[^>]*class="tab-link[\s"][^>]*>/g)]
			.map((match) => match[0])
			.filter((link) => link.includes('aria-current="page"'));
		assert.equal(current.length, 1, `${page.route} marks one current tab`);
		assert.match(current[0], new RegExp(`href="[./]*${page.route}"`), `${page.route} current tab href`);
	}

	const root = extractStructuredData(readBuiltFile('benchmarks/agent-browsers.html'));
	const dataset = findType(root, 'Dataset');
	assert.equal(dataset.url, benchmarkUrl, 'Dataset url');
	assert.equal(dataset.isAccessibleForFree, true, 'Dataset is free');
	assert.ok(dataset.variableMeasured.length > 0, 'Dataset variableMeasured');
	assert.equal(dataset.distribution.contentUrl, benchmarkMarkdownUrl, 'Dataset distribution');
	assert.equal(dataset.distribution.encodingFormat, 'text/markdown', 'Dataset encoding');
	assert.ok(
		readBuiltFile('benchmarks/agent-browsers.html').includes(`href="${benchmarkMarkdownUrl}"`),
		'benchmark Markdown alternate'
	);
});

test('the benchmark Markdown mirror is clean report text', () => {
	const markdown = readBuiltFile('benchmarks/agent-browsers.md');

	assert.ok(markdown.startsWith('# AI Agent Browser Benchmarks'), 'Markdown title');
	for (const heading of [
		'## Recommendations',
		'## Tier lists',
		'## Findings and caveats',
		'## Frequently asked questions',
		'## Methodology',
		'### How I ran it',
		'### Eighteen browsers measured',
		'### What comes next'
	]) {
		assert.ok(markdown.includes(`\n${heading}\n`), `Markdown has ${heading}`);
	}
	assert.ok(markdown.includes(`Canonical: ${benchmarkUrl}`), 'Markdown canonical line');
	assert.equal(
		(markdown.match(/^\| Tier \| Name \| Key metric \| Note \| Rationale \|$/gm) || []).length,
		8,
		'eight tier tables without model pricing'
	);
	assert.ok(
		markdown.includes('### Best Models to Drive your Browser\n\n| Tier | Name | Key metric | USD per million tokens (input / output) | Note | Rationale |'),
		'model tier table labels input and output prices'
	);
	for (const page of benchmarkPages()) {
		assert.ok(markdown.includes(`(${page.url})`), `Markdown links ${page.url}`);
	}
	assert.doesNotMatch(markdown, /<\/?[a-z][a-z0-9-]*(\s[^>]*)?>/i, 'no HTML tags');
	for (const leftover of ['{resolve(', '{#each', 'undefined', '[object Object]']) {
		assert.equal(markdown.includes(leftover), false, `no leftover ${leftover}`);
	}
});

test('/benchmarks redirects permanently to the agent browsers report', () => {
	const redirects = readBuiltFile('_redirects');
	assert.match(redirects, /^\/benchmarks \/benchmarks\/agent-browsers 308$/m);
});

test('rss.xml is an RSS 2.0 feed with the essay and the benchmark report', () => {
	const rss = readBuiltFile('rss.xml');
	const rfc822 = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;

	assert.match(rss, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
	assert.match(rss, /<rss version="2\.0"/);
	assert.match(rss, /<atom:link href="https:\/\/marklongden\.com\/rss\.xml" rel="self"/);
	assert.match(rss, /<item>/);
	assert.ok(rss.includes('<title>The Programmers of the Universe</title>'), 'essay item title');
	assert.ok(rss.includes('<title>AI Agent Browser Benchmarks</title>'), 'benchmark item title');
	assert.ok(rss.includes(`<link>${benchmarkUrl}</link>`), 'benchmark item link');
	assert.equal((rss.match(/<item>/g) || []).length, 2, 'two feed items');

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

test('built pages carry their own CSS and fetch no stylesheet file', () => {
	for (const page of pages) {
		const html = readBuiltFile(page.file);
		assert.match(html, /<style>[^<]*@font-face/, `${page.route} inline CSS`);
		const fetched = [...html.matchAll(/<link\b[^>]*>/g)]
			.map(([tag]) => tag)
			.filter((tag) => /rel="stylesheet"/.test(tag) && !/\sdisabled\b/.test(tag));
		assert.deepEqual(fetched, [], `${page.route} stylesheet requests`);
	}
});

test('Cloudflare headers serve the Markdown mirrors, feed and asset caching correctly', () => {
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
	const benchmarkMarkdown = block('/benchmarks/agent-browsers.md');
	assert.match(benchmarkMarkdown, /Content-Type: text\/markdown; charset=utf-8/);
	assert.ok(
		benchmarkMarkdown.includes(`Link: <${benchmarkUrl}>; rel="canonical"`),
		'benchmark Markdown canonical Link header'
	);
	for (const path of ['/og/*', '/plates/*', '/logos/*']) {
		assert.match(block(path), /Cache-Control: public, max-age=86400/, `${path} cache`);
	}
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

test('noindex experiments have links only in their intended reading contexts', () => {
	for (const { route, linkedFrom } of pages.filter((page) => page.noindex)) {
		for (const file of [...listedPages.map((page) => page.file), 'llms.txt', 'sitemap.xml', 'rss.xml']) {
			const html = readBuiltFile(file);
			if (linkedFrom.includes(file)) {
				const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)];
				const base = new URL(file, siteUrl);
				assert.ok(links.some(([, href]) => new URL(href, base).pathname === route), `${file} links to ${route}`);
			} else {
				assert.ok(!html.includes(route), `${file} mentions ${route}`);
			}
		}
	}
});

test('sitemap and robots expose only canonical indexable pages', () => {
	const sitemap = readBuiltFile('sitemap.xml');
	const robots = readBuiltFile('robots.txt');

	assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
	for (const page of listedPages) {
		assert.ok(sitemap.includes(`<loc>${page.url}</loc>`), `${page.route} sitemap entry`);
	}
	assert.equal((sitemap.match(/<url>/g) || []).length, listedPages.length);
	const lastmods = new Map(
		[...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((match) => [
			match[1],
			match[2]
		])
	);
	assert.equal(lastmods.size, listedPages.length, 'every sitemap entry has a lastmod');
	for (const lastmod of lastmods.values()) {
		assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/, `${lastmod} is a YYYY-MM-DD date`);
	}
	const article = findType(extractStructuredData(readBuiltFile(essayHtml)), 'BlogPosting');
	assert.equal(lastmods.get(essayUrl), article.dateModified.slice(0, 10), 'essay lastmod');
	assert.match(robots, /^User-agent: \*$/m);
	assert.match(robots, /^Allow: \/$/m);
	assert.match(robots, /^Sitemap: https:\/\/marklongden\.com\/sitemap\.xml$/m);
});
