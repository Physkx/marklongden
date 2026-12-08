import { sectionBodyName, type Essay } from '#lib/content/essays.js';

type EssayMirror = {
	author: string;
	canonical: string;
};

const entities: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	ldquo: '“',
	rdquo: '”',
	lsquo: '‘',
	rsquo: '’',
	hellip: '…',
	mdash: '—',
	ndash: '–',
	minus: '−',
	times: '×',
	deg: '°',
	middot: '·',
	ouml: 'ö',
	uuml: 'ü',
	auml: 'ä',
	eacute: 'é',
	Omega: 'Ω',
	omega: 'ω',
	pi: 'π'
};

const decodeEntities = (text: string): string =>
	text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
		if (code.startsWith('#x') || code.startsWith('#X')) {
			return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
		}
		if (code.startsWith('#')) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
		return entities[code] ?? match;
	});

const attribute = (tag: string, name: string): string | undefined => {
	const match = new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|\\{([^}]*)\\})`).exec(tag);
	if (!match) return undefined;
	return match[1] ?? match[2] ?? `{${match[3]}}`;
};

const resolveHref = (href: string, origin: string, canonical: string): string => {
	const resolved = /^\{\s*resolve\(\s*['"]([^'"]*)['"]\s*\)\s*\}$/.exec(href);
	const raw = decodeEntities(resolved ? resolved[1] : href);
	const absolute = raw.startsWith('#')
		? `${canonical}${raw}`
		: new URL(raw, resolved ? `${origin}/` : canonical).toString();
	return absolute.replaceAll('(', '%28').replaceAll(')', '%29').replaceAll(' ', '%20');
};

const superscripts = (html: string): string => {
	let text = html;
	const innermost = /<sup\b[^>]*>((?:(?!<sup\b)[\s\S])*?)<\/sup>/i;
	for (let match = innermost.exec(text); match; match = innermost.exec(text)) {
		const content = match[1].trim();
		const marker = /^[\w.+-]+$/.test(content) && !content.includes('^') ? `^${content}` : `^(${content})`;
		text = text.slice(0, match.index) + marker + text.slice(match.index + match[0].length);
	}
	return text;
};

const convert = (html: string, origin: string, canonical: string): string => {
	let text = superscripts(html);
	text = text.replace(/<br\s*\/?>/gi, '\n');
	text = text.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_, attrs: string, label: string) => {
		const href = attribute(` ${attrs}`, 'href');
		const body = convert(label, origin, canonical).trim();
		return href ? `[${body}](${resolveHref(href, origin, canonical)})` : body;
	});
	text = text.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, body: string) => `**${body.trim()}**`);
	text = text.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, body: string) => `*${body.trim()}*`);
	text = text.replace(/<[^>]+>/g, '');
	return text.replace(/\{[^{}]*\}/g, '');
};

const inline = (html: string, origin: string, canonical: string): string =>
	decodeEntities(convert(html, origin, canonical))
		.split('\n')
		.map((line) => line.replace(/\s+/g, ' ').trim())
		.filter(Boolean)
		.join('\n');

const quote = (lines: string[]): string =>
	lines
		.flatMap((line) => line.split('\n'))
		.map((line, index, all) => (line === '' ? '>' : `> ${line}${index < all.length - 1 && all[index + 1] !== '' ? ' \\' : ''}`))
		.join('\n');

const attribution = (caption: string): string => caption.replace(/^[-–—]\s*/, '-- ');

const between = (html: string, open: RegExp, close: string): string | undefined => {
	const start = open.exec(html);
	if (!start) return undefined;
	const from = start.index + start[0].length;
	const end = html.indexOf(close, from);
	return end === -1 ? undefined : html.slice(from, end);
};

const figure = (html: string, origin: string, canonical: string): string | undefined => {
	const caption = between(html, /<figcaption\b[^>]*>/i, '</figcaption>');
	const blockquote = between(html, /<blockquote\b[^>]*>/i, '</blockquote>');
	if (blockquote !== undefined) {
		const paragraphs = [...blockquote.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((match) =>
			inline(match[1], origin, canonical)
		);
		const body = paragraphs.length ? paragraphs : [inline(blockquote, origin, canonical)];
		const lines = body.flatMap((paragraph, index) => (index ? ['', paragraph] : [paragraph]));
		if (caption !== undefined) {
			const text = inline(caption, origin, canonical);
			lines.push('', /^[-–—]\s/.test(text) ? attribution(text) : `*${text}*`);
		}
		return quote(lines);
	}
	const outside = html.replace(/<figcaption\b[\s\S]*?<\/figcaption>/gi, '');
	const links = [...outside.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)].map((match) =>
		inline(match[0], origin, canonical)
	);
	const openTag = /<figure\b[^>]*>/i.exec(html)?.[0] ?? '';
	const imageTag = /<img\b[^>]*>/i.exec(html)?.[0] ?? '';
	const description =
		caption !== undefined
			? inline(caption, origin, canonical)
			: inline(attribute(openTag, 'aria-label') ?? attribute(imageTag, 'alt') ?? '', origin, canonical);
	const parts = description ? [`*[Figure: ${description.replace(/\n/g, ' ')}]*`] : [];
	return [...parts, ...links].join('\n\n') || undefined;
};

const splitReferences = (html: string): string[] => {
	const items: string[] = [];
	let depth = 0;
	let inTag = false;
	let start = 0;
	for (let index = 0; index < html.length; index++) {
		const char = html[index];
		if (char === '<') inTag = true;
		else if (char === '>') inTag = false;
		else if (!inTag && char === '(') depth++;
		else if (!inTag && char === ')') depth = Math.max(0, depth - 1);
		else if (!inTag && depth === 0 && char === ';' && !/&[#a-z0-9]+$/i.test(html.slice(start, index))) {
			items.push(html.slice(start, index));
			start = index + 1;
		}
	}
	items.push(html.slice(start));
	return items;
};

const sectionBodies = (source: string, essay: Essay): Map<string, string> => {
	const bodies = new Map<string, string>();
	for (const match of source.matchAll(/\{#snippet\s+([\w$]+)\(\)\}([\s\S]*?)\{\/snippet\}/g)) {
		bodies.set(match[1], match[2]);
	}
	const names = essay.sections.map((section) => sectionBodyName(section.id));
	const missing = names.filter((name) => !bodies.has(name));
	const unplaced = [...bodies.keys()].filter((name) => !names.includes(name));
	if (missing.length || unplaced.length) {
		throw new Error(
			`Essay bodies do not match the outline of ${essay.href}: missing ${missing.join(', ') || 'none'}, unplaced ${unplaced.join(', ') || 'none'}`
		);
	}
	return bodies;
};

export function essaySvelteToMarkdown(svelteSource: string, essay: Essay, mirror: EssayMirror): string {
	const { canonical } = mirror;
	const origin = new URL(canonical).origin;
	const source = svelteSource
		.replace(/<script\b[\s\S]*?<\/script>/gi, '')
		.replace(/<style\b[\s\S]*?<\/style>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '');
	const article = between(source, /<article\b[^>]*>/i, '</article>') ?? source;
	const bodies = sectionBodies(source, essay);
	const blocks: string[] = [
		`# ${essay.title}`,
		`*${essay.subtitle}*`,
		`By ${mirror.author} | Published ${essay.published} | Updated ${essay.revised} | Canonical: ${canonical}`
	];

	const epigraph = between(article, /<div\b[^>]*class="epigraph"[^>]*>/i, '</div>');
	if (epigraph !== undefined) {
		const sourceSpan = /<span\b[^>]*class="epigraph-source"[^>]*>([\s\S]*?)<\/span>/i.exec(epigraph);
		const words = inline(epigraph.replace(sourceSpan?.[0] ?? '', ''), origin, canonical);
		const lines = [words];
		if (sourceSpan) lines.push('', attribution(inline(sourceSpan[1], origin, canonical)));
		blocks.push(quote(lines));
	}

	for (const section of essay.sections) {
		const body = bodies.get(sectionBodyName(section.id)) ?? '';
		blocks.push(`## ${section.numeral}. ${section.title}`);
		const blockPattern = /<figure\b[\s\S]*?<\/figure>|<p\b[^>]*>([\s\S]*?)<\/p>/gi;
		const leftover = body.replace(blockPattern, '').trim();
		if (leftover) throw new Error(`Section ${section.id} has unconverted markup: ${leftover.slice(0, 80)}`);
		for (const block of body.matchAll(blockPattern)) {
			const markdown =
				block[1] === undefined
					? figure(block[0], origin, canonical)
					: inline(block[1], origin, canonical).replace(/\n/g, ' ');
			if (markdown) blocks.push(markdown);
		}
	}

	const provenance = between(article, /<div\b[^>]*class="provenance"[^>]*>/i, '</div>');
	if (provenance !== undefined) {
		const items = splitReferences(provenance.replace(/^\s*References:\s*/i, ''))
			.map((item) => inline(item, origin, canonical).replace(/\n/g, ' '))
			.filter(Boolean)
			.map((item) => `- ${item.replace(/^and\s+/, '').replace(/[.;]$/, '')}`);
		blocks.push('## References', items.join('\n'));
	}

	return `${blocks.join('\n\n')}\n`;
}
