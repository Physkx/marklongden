import type { RouteId } from '$app/types';
import { labels as benchmarkLabels } from '#lib/components/benchmarks/labels.js';
import { agentBrowsersCopy as benchmarkCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
import { essays } from '#lib/content/essays.js';
import { plateNumeral, plates } from '#lib/content/plates.js';
import { agentBrowsersSeo, site } from '#lib/seo.js';

export type IndexLink = {
	title: string;
	href: RouteId;
	meta?: string;
};

export type IndexSection = {
	label: string;
	links: readonly IndexLink[];
};

export type SpineEntry = {
	id: string;
	marker: string;
	title: string;
};

export type PaletteAction =
	| { kind: 'page'; href: RouteId; hash?: string }
	| { kind: 'plate'; name: string }
	| { kind: 'external'; href: string }
	| { kind: 'theme' }
	| { kind: 'top' };

export type PaletteEntry = {
	key: string;
	group: string;
	title: string;
	meta: string;
	search: string;
	action: PaletteAction;
};

const monthYear = (iso: string): string =>
	new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-NZ', {
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	});

const withoutAside = (heading: string): string => heading.replace(/\s*\([^)]*\)$/, '');

export const homeLink = { title: site.name, href: '/' } as const satisfies IndexLink;

export const benchmarkHref = '/benchmarks/agent-browsers' satisfies RouteId;

const singularity = { title: 'The Singularity', href: '/singularity' } as const satisfies IndexLink;
const gameOfLife = { title: 'The Game of Life', href: '/game-of-life' } as const satisfies IndexLink;

export const essaySlug = (href: string): string => href.split('/').at(-1) ?? '';

export const indexSections: readonly IndexSection[] = [
	{
		label: 'Writing',
		links: essays.map((essay) => ({
			title: essay.title,
			href: essay.href,
			meta: monthYear(essay.published)
		}))
	},
	{
		label: 'Experiments',
		links: [singularity, gameOfLife]
	},
	{
		label: 'Benchmarks',
		links: [
			{
				title: benchmarkCopy.hero.title,
				href: benchmarkHref,
				meta: monthYear(agentBrowsersSeo.lastModified)
			}
		]
	}
];

export const elsewhere = [
	{ title: 'GitHub', href: site.author.profiles.github },
	{ title: 'LinkedIn', href: site.author.profiles.linkedin },
	{ title: site.author.worksFor.name, href: site.author.worksFor.url }
] as const;

export function sectionLabel(pathname: string): string {
	if (pathname === homeLink.href) return 'Home';
	const section = indexSections.find(({ links }) =>
		links.some(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
	);
	return section?.label ?? 'Index';
}

const nav = benchmarkLabels.nav;
const stages = benchmarkCopy.stages;

export const benchmarkSections = [
	{ id: 'verdict', label: nav.verdict, heading: benchmarkCopy.verdict.heading },
	{ id: 'stage-2b', label: nav.stage2b, heading: stages.stage2b.heading },
	{ id: 'stage-0', label: nav.stage0, heading: stages.stage0.heading },
	{ id: 'stage-1', label: nav.stage1, heading: stages.stage1.heading },
	{ id: 'stage-1b', label: nav.stage1b, heading: stages.stage1b.heading },
	{ id: 'stage-1c', label: nav.stage1c, heading: stages.stage1c.heading },
	{ id: 'security', label: nav.security, heading: stages.security.heading },
	{ id: 'stage-2a', label: nav.stage2a, heading: stages.stage2a.heading },
	{ id: 'stage-3', label: nav.stage3, heading: stages.stage3.heading },
	{ id: 'candidates', label: nav.candidates, heading: benchmarkCopy.candidates.heading },
	{ id: 'method', label: nav.method, heading: benchmarkCopy.method.heading },
	{ id: 'next', label: nav.next, heading: benchmarkCopy.next.heading }
] as const;

export const benchmarkSpine: readonly SpineEntry[] = benchmarkSections.map(({ id, heading }) => ({
	id,
	marker: '',
	title: withoutAside(heading)
}));

export const essaySpine = (essay: (typeof essays)[number]): readonly SpineEntry[] =>
	essay.sections.map(({ id, numeral, title }) => ({ id, marker: numeral.toLowerCase(), title }));

const searchText = (...parts: string[]): string =>
	parts.join(' ').toLowerCase().replace(/\s+/g, ' ');

const entry = (
	key: string,
	group: string,
	title: string,
	meta: string,
	action: PaletteAction,
	keywords = ''
): PaletteEntry => ({
	key,
	group,
	title,
	meta,
	search: searchText(title, meta, group, keywords),
	action
});

const pageGroup = 'Pages';

export const paletteEntries: readonly PaletteEntry[] = [
	entry('home', pageGroup, homeLink.title, 'Home', { kind: 'page', href: homeLink.href }, 'start'),
	...essays.map((essay) =>
		entry(
			`essay-${essaySlug(essay.href)}`,
			pageGroup,
			essay.title,
			'Essay',
			{ kind: 'page', href: essay.href },
			`${essay.subtitle} writing blog`
		)
	),
	entry(
		'benchmark',
		pageGroup,
		benchmarkCopy.hero.title,
		'Benchmark',
		{ kind: 'page', href: benchmarkHref },
		'browsers agents helium'
	),
	entry(
		'singularity',
		pageGroup,
		singularity.title,
		'Experiment',
		{ kind: 'page', href: singularity.href },
		'ascii black hole galaxy'
	),
	entry(
		'game-of-life',
		pageGroup,
		gameOfLife.title,
		'Experiment',
		{ kind: 'page', href: gameOfLife.href },
		'conway cellular automaton'
	),
	entry(
		'gallery',
		pageGroup,
		'The gallery',
		`${plates.length} plates`,
		{ kind: 'plate', name: plates[0].name },
		'plates images'
	),
	...essays.flatMap((essay) =>
		essay.sections.map((section) =>
			entry(
				`${essaySlug(essay.href)}-${section.id}`,
				essay.title,
				section.title,
				section.numeral,
				{ kind: 'page', href: essay.href, hash: section.id },
				section.summary
			)
		)
	),
	...benchmarkSections.map(({ id, label, heading }) =>
		entry(
			`benchmark-${id}`,
			benchmarkCopy.hero.title,
			withoutAside(heading.split(/:\s/).at(-1) ?? heading),
			label,
			{ kind: 'page', href: benchmarkHref, hash: id },
			heading
		)
	),
	...plates.map((plate, index) =>
		entry(
			`plate-${plate.name}`,
			'Plates',
			plate.title,
			`Plate ${plateNumeral(index)}`,
			{ kind: 'plate', name: plate.name },
			plate.line
		)
	),
	...elsewhere.map(({ title, href }) =>
		entry(
			`elsewhere-${title.toLowerCase()}`,
			'Elsewhere',
			title,
			new URL(href).hostname.replace(/^www\./, ''),
			{ kind: 'external', href }
		)
	),
	entry('theme', 'Actions', 'Switch theme', 'Action', { kind: 'theme' }, 'dark light mode colour'),
	entry('top', 'Actions', 'Back to top', 'Action', { kind: 'top' }, 'scroll up')
];

export const paletteGroups: readonly string[] = [...new Set(paletteEntries.map(({ group }) => group))];
