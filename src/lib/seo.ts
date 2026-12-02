import { labels as agentBrowsersLabels } from '#lib/components/benchmarks/labels.js';
import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
import { programmersOfTheUniverse } from '#lib/content/essays.js';

const authorProfiles = {
	github: 'https://github.com/Physkx',
	linkedin: 'https://www.linkedin.com/in/mark-longden/'
} as const;

export const site = {
	url: 'https://marklongden.com',
	name: 'Mark Longden',
	locale: 'en_NZ',
	language: 'en-NZ',
	author: {
		name: 'Mark Longden',
		jobTitle: 'IT Architect',
		description:
			'IT Architect in New Zealand building AI agent systems and writing on computation, physics, emergence, and consciousness.',
		image: '/mark-longden.jpg',
		worksFor: {
			name: 'ITarchitects',
			url: 'https://itarchitects.co.nz/'
		},
		knowsAbout: [
			'Artificial Intelligence',
			'AI Agent Engineering',
			'Computational Complexity',
			'Computational Irreducibility',
			'Quantum Physics',
			'Cosmology',
			'Emergence',
			'Philosophy of Mind',
			'Cellular Automata',
			'Full Stack Development'
		],
		profiles: authorProfiles,
		sameAs: [authorProfiles.github, authorProfiles.linkedin]
	}
} as const;

type SocialImage = {
	path: string;
	alt: string;
	width: number;
	height: number;
};

export type SeoEntity = { name: string; sameAs: string; type?: 'Thing' | 'Person' };

type SeoSection = { id: string; name: string; description: string };

export type SeoEntry = {
	path: string;
	label: string;
	title: string;
	description: string;
	canonical: string;
	robots: string;
	ogType: 'website' | 'article';
	image: SocialImage;
	lastModified: string;
	datePublished?: string;
	articleSection?: string;
	headline?: string;
	alternativeHeadline?: string;
	markdownPath?: string;
	about?: SeoEntity[];
	mentions?: SeoEntity[];
	citations?: string[];
	sections?: SeoSection[];
};

type EssaySeo = SeoEntry & {
	ogType: 'article';
	datePublished: string;
	headline: string;
	alternativeHeadline: string;
	articleSection: string;
	markdownPath: string;
	sections: SeoSection[];
};

type SocialImageInput = Omit<SocialImage, 'width' | 'height'> &
	Partial<Pick<SocialImage, 'width' | 'height'>>;

type PageInput<Entry extends SeoEntry> = Omit<Entry, 'canonical' | 'robots' | 'ogType' | 'image'> & {
	robots?: string;
	ogType?: Entry['ogType'];
	image: SocialImageInput;
};

export const absoluteUrl = (path: string): string => new URL(path, `${site.url}/`).toString();

export const escapeXml = (value: string): string =>
	value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');

const defaultRobots =
	'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1';

const socialImage = (image: SocialImageInput): SocialImage => ({ width: 1200, height: 630, ...image });

const definePage = ({
	robots = defaultRobots,
	ogType = 'website',
	image,
	...entry
}: PageInput<SeoEntry>): SeoEntry => ({
	...entry,
	canonical: absoluteUrl(entry.path),
	robots,
	ogType,
	image: socialImage(image)
});

const defineEssaySeo = ({ robots = defaultRobots, image, ...entry }: PageInput<EssaySeo>): EssaySeo => ({
	...entry,
	canonical: absoluteUrl(entry.path),
	robots,
	ogType: 'article',
	image: socialImage(image)
});

const homeImage: SocialImageInput = {
	path: '/og/home.png',
	alt: 'The barred spiral galaxy NGC 1300'
};

export const homeSeo = definePage({
	path: '/',
	label: 'Home',
	title: 'Mark Longden | IT Architect & AI Engineer in New Zealand',
	description:
		'Mark Longden, IT Architect in New Zealand. Building AI agent systems and writing on computation, physics, emergence, and consciousness.',
	image: homeImage,
	lastModified: '2026-10-13'
});

const wikipedia = (slug: string): string => `https://en.wikipedia.org/wiki/${slug}`;

const person = (name: string, slug: string): SeoEntity => ({
	name,
	sameAs: wikipedia(slug),
	type: 'Person'
});

export const programmersOfTheUniverseSeo = defineEssaySeo({
	path: programmersOfTheUniverse.href,
	label: programmersOfTheUniverse.title,
	title: 'The Programmers of the Universe: Recursion, Emergence & Mind',
	headline: programmersOfTheUniverse.title,
	alternativeHeadline: programmersOfTheUniverse.subtitle,
	description:
		'An essay linking Penrose, Wolfram, computational irreducibility, cyclic cosmology, AI, and consciousness to ask if the universe writes its own code.',
	image: {
		path: '/og/programmers-of-the-universe.png',
		alt: 'An ouroboros infinity figure for The Programmers of the Universe'
	},
	datePublished: programmersOfTheUniverse.published,
	lastModified: programmersOfTheUniverse.revised,
	articleSection: 'Cosmology & Philosophy of Mind',
	markdownPath: programmersOfTheUniverse.markdownPath,
	about: [
		{ name: 'Computational irreducibility', sameAs: wikipedia('Computational_irreducibility') },
		{ name: 'Conformal cyclic cosmology', sameAs: wikipedia('Conformal_cyclic_cosmology') },
		{
			name: 'Mathematical universe hypothesis',
			sameAs: wikipedia('Mathematical_universe_hypothesis')
		},
		{ name: 'Hard problem of consciousness', sameAs: wikipedia('Hard_problem_of_consciousness') },
		{ name: 'Emergence', sameAs: wikipedia('Emergence') }
	],
	mentions: [
		person('Roger Penrose', 'Roger_Penrose'),
		person('Stephen Wolfram', 'Stephen_Wolfram'),
		person('Max Tegmark', 'Max_Tegmark'),
		person('John Archibald Wheeler', 'John_Archibald_Wheeler'),
		person('John Horton Conway', 'John_Horton_Conway'),
		person('John D. Barrow', 'John_D._Barrow'),
		person('Louis Crane', 'Louis_Crane'),
		person('Robin Hanson', 'Robin_Hanson')
	],
	citations: [
		'https://arxiv.org/abs/1808.05966',
		'https://arxiv.org/abs/0704.0646',
		'https://arxiv.org/abs/astro-ph/0302131',
		'https://pmc.ncbi.nlm.nih.gov/articles/PMC10037452/',
		'https://pmc.ncbi.nlm.nih.gov/articles/PMC11363512/'
	],
	sections: programmersOfTheUniverse.sections.map((section) => ({
		id: section.id,
		name: section.title,
		description: section.summary
	}))
});

export const singularitySeo = definePage({
	path: '/singularity',
	label: 'Singularity',
	title: 'Singularity: ASCII Black Hole & Game of Life Field',
	description:
		"Interactive ASCII black hole and NGC 1300 spiral galaxy layered over Conway's Game of Life, illustrating emergence and complexity from simple rules.",
	image: homeImage,
	lastModified: '2026-09-02'
});

export const gameOfLifeSeo = definePage({
	path: '/game-of-life',
	label: "Conway's Game of Life",
	title: "Conway's Game of Life | Emergence & Complexity Sandbox",
	description:
		"Interactive Conway's Game of Life simulation exploring emergence and computational irreducibility. Plant cells, adjust speed, or seed classic rulesets.",
	image: {
		path: '/og/game-of-life.png',
		alt: 'A Game of Life board resolved into an engraved face'
	},
	lastModified: '2026-09-02',
	about: [{ name: "Conway's Game of Life", sameAs: wikipedia('Conway%27s_Game_of_Life') }]
});

export const agentBrowsersSeo = definePage({
	path: '/benchmarks/agent-browsers',
	label: agentBrowsersCopy.hero.title,
	title: agentBrowsersCopy.seo.title,
	description: agentBrowsersCopy.seo.description,
	image: {
		path: '/og/agent-browsers.png',
		alt: agentBrowsersLabels.ogImageAlt
	},
	lastModified: '2026-12-02'
});

export const seoEntries: SeoEntry[] = [
	homeSeo,
	programmersOfTheUniverseSeo,
	singularitySeo,
	gameOfLifeSeo,
	agentBrowsersSeo
];
