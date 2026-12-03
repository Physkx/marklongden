import type { RouteId } from '$app/types';
import { labels as benchmarkLabels } from '#lib/components/benchmarks/labels.js';
import { agentBrowsersCopy as benchmarkCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
import { essays } from '#lib/content/essays.js';
import { site } from '#lib/seo.js';

export type IndexLink = {
	title: string;
	href: RouteId;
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

const withoutAside = (heading: string): string => heading.replace(/\s*\([^)]*\)$/, '');

export const homeLink = { title: site.name, href: '/' } as const satisfies IndexLink;

const singularity = { title: 'The Singularity', href: '/singularity' } as const satisfies IndexLink;
const gameOfLife = { title: 'The Game of Life', href: '/game-of-life' } as const satisfies IndexLink;

export const essaySlug = (href: string): string => href.split('/').at(-1) ?? '';

export const indexSections: readonly IndexSection[] = [
	{
		label: 'Writing',
		links: essays.map((essay) => ({
			title: essay.title,
			href: essay.href
		}))
	},
	{
		label: 'Experiments',
		links: [singularity, gameOfLife]
	}
];

export const elsewhere = [
	{ id: 'github', title: 'GitHub', href: site.author.profiles.github },
	{ id: 'linkedin', title: 'LinkedIn', href: site.author.profiles.linkedin },
	{ id: 'itarchitects', title: site.author.worksFor.name, href: site.author.worksFor.url }
] as const;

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
	{ id: 'stage-4', label: nav.stage4, heading: stages.stage4.heading },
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
