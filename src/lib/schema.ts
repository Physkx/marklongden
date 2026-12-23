import {
	absoluteUrl,
	site,
	type SeoBreadcrumb,
	type SeoDataset,
	type SeoEntity,
	type SeoEntry
} from '#lib/seo.js';

type JsonLdNode = Record<string, unknown>;

const isoDateTime = (date: string): string =>
	/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00Z` : date;

const personId = `${site.url}/#person`;
const websiteId = `${site.url}/#website`;

const entityNode = (entity: SeoEntity): JsonLdNode => ({
	'@type': entity.type ?? 'Thing',
	name: entity.name,
	sameAs: entity.sameAs
});

const entityNodes = (entities: SeoEntity[]): JsonLdNode | JsonLdNode[] =>
	entities.length === 1 ? entityNode(entities[0]) : entities.map(entityNode);

const personSchema = (): JsonLdNode => ({
	'@type': 'Person',
	'@id': personId,
	name: site.author.name,
	url: `${site.url}/`,
	image: {
		'@type': 'ImageObject',
		url: absoluteUrl(site.author.image),
		width: 160,
		height: 160
	},
	jobTitle: site.author.jobTitle,
	description: site.author.description,
	knowsAbout: site.author.knowsAbout,
	worksFor: {
		'@type': 'Organization',
		name: site.author.worksFor.name,
		url: site.author.worksFor.url
	},
	address: {
		'@type': 'PostalAddress',
		addressCountry: 'NZ'
	},
	sameAs: site.author.sameAs
});

const websiteSchema = (): JsonLdNode => ({
	'@type': 'WebSite',
	'@id': websiteId,
	url: `${site.url}/`,
	name: site.name,
	alternateName: 'marklongden.com',
	publisher: {
		'@id': personId
	},
	inLanguage: site.language
});

const webPageSchema = (seo: SeoEntry): JsonLdNode => {
	const schema: JsonLdNode = {
		'@type': seo.path === '/' ? 'ProfilePage' : 'WebPage',
		'@id': `${seo.canonical}#webpage`,
		url: seo.canonical,
		name: seo.title,
		description: seo.description,
		isPartOf: {
			'@id': websiteId
		},
		inLanguage: site.language,
		dateModified: isoDateTime(seo.lastModified)
	};

	if (seo.path === '/') {
		schema.mainEntity = {
			'@id': personId
		};
	}

	if (seo.ogType === 'article') {
		schema.mainEntity = {
			'@id': `${seo.canonical}#article`
		};
	} else if (seo.about?.length) {
		schema.about = entityNodes(seo.about);
	}

	if (seo.breadcrumbs?.length) {
		schema.breadcrumb = {
			'@id': `${seo.canonical}#breadcrumb`
		};
	}

	return schema;
};

const articleSchema = (seo: SeoEntry): JsonLdNode => ({
	'@type': seo.articleType ?? 'BlogPosting',
	'@id': `${seo.canonical}#article`,
	url: seo.canonical,
	headline: seo.headline ?? seo.title,
	alternativeHeadline: seo.alternativeHeadline,
	description: seo.description,
	image: {
		'@type': 'ImageObject',
		url: absoluteUrl(seo.image.path),
		width: seo.image.width,
		height: seo.image.height,
		caption: seo.image.alt
	},
	datePublished: seo.datePublished && isoDateTime(seo.datePublished),
	dateModified: isoDateTime(seo.lastModified),
	author: {
		'@id': personId
	},
	mainEntityOfPage: {
		'@id': `${seo.canonical}#webpage`
	},
	isPartOf: {
		'@id': websiteId
	},
	articleSection: seo.articleSection,
	inLanguage: site.language,
	about: seo.about?.length ? entityNodes(seo.about) : undefined,
	mentions: seo.mentions?.length ? entityNodes(seo.mentions) : undefined,
	citation: seo.citations?.length ? seo.citations : undefined,
	hasPart: seo.sections?.length
		? seo.sections.map((section) => ({
				'@type': 'WebPageElement',
				'@id': `${seo.canonical}#${section.id}`,
				url: `${seo.canonical}#${section.id}`,
				name: section.name,
				description: section.description
			}))
		: undefined
});

const breadcrumbSchema = (seo: SeoEntry, breadcrumbs: SeoBreadcrumb[]): JsonLdNode => ({
	'@type': 'BreadcrumbList',
	'@id': `${seo.canonical}#breadcrumb`,
	itemListElement: breadcrumbs.map((crumb, index) => ({
		'@type': 'ListItem',
		position: index + 1,
		name: crumb.name,
		item: absoluteUrl(crumb.path)
	}))
});

const datasetSchema = (seo: SeoEntry, dataset: SeoDataset): JsonLdNode => ({
	'@type': 'Dataset',
	'@id': `${seo.canonical}#dataset`,
	name: dataset.name,
	description: dataset.description,
	url: seo.canonical,
	creator: {
		'@id': personId
	},
	datePublished: seo.datePublished && isoDateTime(seo.datePublished),
	dateModified: isoDateTime(seo.lastModified),
	inLanguage: site.language,
	isAccessibleForFree: true,
	variableMeasured: dataset.variableMeasured,
	distribution: {
		'@type': 'DataDownload',
		encodingFormat: dataset.encodingFormat,
		contentUrl: dataset.contentUrl
	}
});

export function structuredDataJson(seo: SeoEntry): string {
	const graph: JsonLdNode[] = [personSchema(), websiteSchema(), webPageSchema(seo)];

	if (seo.ogType === 'article') {
		graph.push(articleSchema(seo));
	}

	if (seo.breadcrumbs?.length) {
		graph.push(breadcrumbSchema(seo, seo.breadcrumbs));
	}

	if (seo.dataset) {
		graph.push(datasetSchema(seo, seo.dataset));
	}

	return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
		.replaceAll('<', '\\u003c')
		.replaceAll('>', '\\u003e')
		.replaceAll('&', '\\u0026')
		.replaceAll('\u2028', '\\u2028')
		.replaceAll('\u2029', '\\u2029');
}
