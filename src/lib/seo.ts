import { labels as agentBrowsersLabels } from '#lib/components/benchmarks/labels.js';
import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
import {
	agentBrowsersMarkdownPath,
	agentBrowsersModified,
	agentBrowsersPublished,
	agentBrowsersRoot,
	agentBrowsersRoutes,
	type AgentBrowsersRoute,
	type AgentBrowsersRouteId
} from '#lib/content/benchmarks/agent-browsers-routes.js';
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

export type SeoBreadcrumb = { name: string; path: string };

export type SeoDataset = {
	name: string;
	description: string;
	contentUrl: string;
	encodingFormat: string;
	variableMeasured: string[];
};

export type SeoEntry = {
	path: string;
	label: string;
	title: string;
	description: string;
	canonical: string;
	robots: string;
	ogType: 'website' | 'article';
	articleType?: 'BlogPosting' | 'TechArticle';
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
	breadcrumbs?: SeoBreadcrumb[];
	dataset?: SeoDataset;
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

export const observatorySeo = definePage({
	path: '/observatory',
	label: 'The Observatory',
	title: 'Experiments | Mark Longden',
	description: 'Interactive explorations of black holes, cosmic cycles, fluids and cellular automata from The Programmers of the Universe.',
	image: homeImage,
	lastModified: '2026-12-28'
});

export const aeonSeo = definePage({
	path: '/aeon',
	label: 'The Aeon Crossing',
	title: 'The Aeon Crossing | Mark Longden',
	description: 'Shape a current of liquid gold as it crosses from one universe into the next.',
	robots: 'noindex',
	image: programmersOfTheUniverseSeo.image,
	lastModified: '2026-12-27'
});

export const contractionSeo = definePage({
	path: '/contraction',
	label: 'The Contraction',
	title: 'The Contraction | Mark Longden',
	description: 'Interactive fluid simulation written in Blood and compiled to WebAssembly, withdrawing around a cleared centre with adjustable cohesion.',
	robots: 'noindex',
	image: programmersOfTheUniverseSeo.image,
	lastModified: '2026-12-28'
});

export const singularitySeo = definePage({
	path: '/singularity',
	label: 'Singularity',
	title: 'Singularity: ASCII Black Hole & Game of Life Field',
	description:
		"Interactive ASCII black hole and NGC 1300 spiral galaxy layered over Conway's Game of Life, illustrating emergence and complexity from simple rules.",
	robots: 'noindex',
	image: homeImage,
	lastModified: '2026-09-02'
});

export const oldestMachineSeo = definePage({
	path: '/oldest-machine',
	label: 'The Oldest Machine',
	title: 'The Oldest Machine | Mark Longden',
	description:
		'A point swells into a drop, runs round until it meets itself, folds into two rings and falls back to a point. A fluid simulation written in Blood.',
	robots: 'noindex',
	image: homeImage,
	lastModified: '2026-12-28'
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

const benchmarkEntities = {
	browser: { name: 'Web browser', sameAs: wikipedia('Web_browser') },
	agent: { name: 'Intelligent agent', sameAs: wikipedia('Intelligent_agent') },
	mcp: { name: 'Model Context Protocol', sameAs: wikipedia('Model_Context_Protocol') },
	automation: { name: 'Browser automation', sameAs: wikipedia('Test_automation') },
	llm: { name: 'Large language model', sameAs: wikipedia('Large_language_model') },
	memory: { name: 'Computer memory', sameAs: wikipedia('Computer_memory') },
	security: { name: 'Browser security', sameAs: wikipedia('Browser_security') },
	privacy: { name: 'Internet privacy', sameAs: wikipedia('Internet_privacy') },
	passwordManager: { name: 'Password manager', sameAs: wikipedia('Password_manager') },
	cloud: { name: 'Cloud computing', sameAs: wikipedia('Cloud_computing') },
	scraping: { name: 'Web scraping', sameAs: wikipedia('Web_scraping') },
	benchmark: { name: 'Benchmark (computing)', sameAs: wikipedia('Benchmark_(computing)') }
} as const satisfies Record<string, SeoEntity>;

const e = benchmarkEntities;

const benchmarkAbout: Record<AgentBrowsersRouteId, SeoEntity[]> = {
	summary: [e.browser, e.agent, e.mcp, e.automation],
	drivers: [e.automation, e.mcp, e.agent, e.browser],
	memory: [e.memory, e.browser, e.agent],
	models: [e.llm, e.agent, e.automation],
	scripting: [e.automation, e.browser],
	security: [e.security, e.browser],
	privacy: [e.privacy, e.browser],
	'signed-in': [e.passwordManager, e.agent, e.browser],
	'cloud-apis': [e.cloud, e.scraping, e.agent],
	controls: [e.benchmark, e.browser],
	data: [e.browser, e.mcp, e.automation]
};

const benchmarkImage: SocialImageInput = {
	path: '/og/agent-browsers.png',
	alt: agentBrowsersLabels.ogImageAlt
};

const benchmarkHome: SeoBreadcrumb = { name: 'Home', path: '/' };
const benchmarkRootCrumb: SeoBreadcrumb = { name: agentBrowsersRoot.h1, path: agentBrowsersRoot.path };

const defineBenchmarkSeo = (route: AgentBrowsersRoute): SeoEntry =>
	definePage({
		path: route.path,
		label: route.h1,
		title: route.seoTitle,
		description: route.seoDescription,
		ogType: 'article',
		articleType: 'TechArticle',
		image: benchmarkImage,
		datePublished: agentBrowsersPublished,
		lastModified: agentBrowsersModified,
		headline: route.h1,
		articleSection: 'AI Agent Benchmarks',
		about: benchmarkAbout[route.id],
		sections: route.sections.map((section) => ({ ...section })),
		breadcrumbs:
			route === agentBrowsersRoot
				? [benchmarkHome, benchmarkRootCrumb]
				: [benchmarkHome, benchmarkRootCrumb, { name: route.h1, path: route.path }],
		...(route === agentBrowsersRoot && {
			markdownPath: agentBrowsersMarkdownPath,
			dataset: {
				name: 'AI Agent Browser & MCP Driver Benchmarks (macOS)',
				description: agentBrowsersCopy.seo.description,
				contentUrl: absoluteUrl(agentBrowsersMarkdownPath),
				encodingFormat: 'text/markdown',
				variableMeasured: [
					'Five scripted task medians and pass rates',
					'Task pass rates across 15 model setups',
					'Idle memory footprint and sampled task peak RSS',
					'Driver response and MCP schema token consumption',
					'1Password autofill, passkey login, and snapshot password redaction',
					'Chromium CVE patch gap, Safe Browsing state, and first-launch telemetry'
				]
			}
		})
	});

export const agentBrowsersRouteSeos: SeoEntry[] = agentBrowsersRoutes.map(defineBenchmarkSeo);

export const agentBrowsersSeo: SeoEntry = agentBrowsersRouteSeos[0];

export const agentBrowsersSeoByPath: ReadonlyMap<string, SeoEntry> = new Map(
	agentBrowsersRouteSeos.map((entry) => [entry.path, entry])
);

export const seoEntries: SeoEntry[] = [
	homeSeo,
	programmersOfTheUniverseSeo,
	observatorySeo,
	gameOfLifeSeo,
	...agentBrowsersRouteSeos
];
