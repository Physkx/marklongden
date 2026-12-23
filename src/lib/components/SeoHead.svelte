<script lang="ts">
	import { structuredDataJson } from '#lib/schema.js';
	import { absoluteUrl, site, type SeoEntry } from '#lib/seo.js';

	type Props = {
		seo: SeoEntry;
	};

	let { seo }: Props = $props();

	const imageUrl = $derived(absoluteUrl(seo.image.path));
	const structuredData = $derived(structuredDataJson(seo));
</script>

<svelte:head>
	<title>{seo.title}</title>
	<meta name="description" content={seo.description} />
	<meta name="robots" content={seo.robots} />
	<link rel="canonical" href={seo.canonical} />

	<meta property="og:locale" content={site.locale} />
	<meta property="og:type" content={seo.ogType} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:title" content={seo.title} />
	<meta property="og:description" content={seo.description} />
	<meta property="og:url" content={seo.canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={seo.image.alt} />
	<meta property="og:image:width" content={String(seo.image.width)} />
	<meta property="og:image:height" content={String(seo.image.height)} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={seo.title} />
	<meta name="twitter:description" content={seo.description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={seo.image.alt} />

	{#if seo.datePublished}
		<meta property="article:published_time" content={seo.datePublished} />
		<meta property="article:modified_time" content={seo.lastModified} />
		<meta property="article:author" content={site.author.name} />
		{#if seo.articleSection}
			<meta property="article:section" content={seo.articleSection} />
		{/if}
	{/if}

	<link rel="alternate" type="application/rss+xml" title={site.name} href={absoluteUrl('/rss.xml')} />
	<link rel="alternate" type="text/plain" title="LLMs Context" href={absoluteUrl('/llms.txt')} />
	{#if seo.markdownPath}
		<link
			rel="alternate"
			type="text/markdown"
			title={seo.headline ?? seo.title}
			href={absoluteUrl(seo.markdownPath)}
		/>
	{/if}

	<svelte:element this={'script'} type="application/ld+json">{structuredData}</svelte:element>
</svelte:head>
