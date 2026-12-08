import type { RouteId } from '$app/types';
import { essays } from '#lib/content/essays.js';
import { site } from '#lib/seo.js';

export type IndexLink = {
	title: string;
	href: RouteId;
};

export type IndexSection = {
	label: string;
	items: readonly { title: string; href?: RouteId }[];
};

export type SpineEntry = {
	id: string;
	marker: string;
	title: string;
};

export const homeLink = { title: site.name, href: '/' } as const satisfies IndexLink;

const singularity = { title: 'The Singularity', href: '/singularity' } as const satisfies IndexLink;
const gameOfLife = { title: 'The Game of Life', href: '/game-of-life' } as const satisfies IndexLink;

export const essaySlug = (href: string): string => href.split('/').at(-1) ?? '';

export const indexSections: readonly IndexSection[] = [
	{
		label: 'Writing',
		items: essays.map((essay) => ({
			title: essay.title,
			href: essay.href
		}))
	},
	{
		label: 'Benchmarks',
		items: [{ title: 'Browser Automation', href: '/benchmarks/agent-browsers' }]
	},
	{
		label: 'Experiments',
		items: [singularity, gameOfLife]
	},
	{
		label: 'Tools',
		items: [{ title: 'Coming Soon' }]
	}
];

export const elsewhere = [
	{ id: 'github', title: 'GitHub', href: site.author.profiles.github },
	{ id: 'linkedin', title: 'LinkedIn', href: site.author.profiles.linkedin },
	{ id: 'itarchitects', title: site.author.worksFor.name, href: site.author.worksFor.url }
] as const;

export const essaySpine = (essay: (typeof essays)[number]): readonly SpineEntry[] =>
	essay.sections.map(({ id, numeral, title }) => ({ id, marker: numeral.toLowerCase(), title }));
