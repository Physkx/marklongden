<script lang="ts">
	import 'layerchart/core.css';
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';
	import OpeningFigure from '#lib/components/benchmarks/OpeningFigure.svelte';
	import Plate from '#lib/components/Plate.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { labels } from '#lib/components/benchmarks/labels.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import {
		agentBrowsersPublished,
		agentBrowsersRoot,
		agentBrowsersRoutes,
		hashToSubroute
	} from '#lib/content/benchmarks/agent-browsers-routes.js';
	import { formatFullDate } from '#lib/content/essays.js';
	import { agentBrowsersSeo, agentBrowsersSeoByPath, site } from '#lib/seo.js';

	let { children, data }: LayoutProps = $props();

	const titleBreak = copy.hero.title.lastIndexOf(' ');

	const normalisePath = (pathname: string): string =>
		pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

	const activeRoute = $derived(
		agentBrowsersRoutes.find((route) => route.path === normalisePath(page.url.pathname)) ??
			agentBrowsersRoot
	);
	const activeSeo = $derived(agentBrowsersSeoByPath.get(activeRoute.path) ?? agentBrowsersSeo);

	let heroText: HTMLDivElement;
	let tablist = $state<HTMLElement>();
	let body = $state<HTMLElement>();

	function revealCurrentTab() {
		const current = tablist?.querySelector('[aria-current="page"]');
		if (!tablist || !current || tablist.scrollWidth <= tablist.clientWidth) return;
		const strip = tablist.getBoundingClientRect();
		const tab = current.getBoundingClientRect();
		const padding = parseFloat(getComputedStyle(tablist).scrollPaddingInlineStart);
		const start = tab.left - strip.left - padding;
		const end = tab.right - strip.right + padding;
		if (start < 0) tablist.scrollBy(start, 0);
		else if (end > 0) tablist.scrollBy(end, 0);
	}

	async function followHash() {
		const id = decodeURIComponent(location.hash.slice(1));
		if (!id) return;
		const target = document.getElementById(id);
		if (target) {
			for (let panel = target.closest('details'); panel; panel = panel.parentElement?.closest('details') ?? null) {
				panel.open = true;
			}
			target.scrollIntoView();
			return;
		}
		const targetPath = hashToSubroute[id];
		if (targetPath && targetPath !== activeRoute.path) {
			await goto(`${resolve(targetPath)}#${encodeURIComponent(id)}`, { replaceState: true });
			return;
		}
		if (id.startsWith('panel-')) body?.scrollIntoView({ block: 'start' });
	}

	afterNavigate(async ({ type, from }) => {
		await tick();
		if (type === 'link' && !location.hash) {
			const previous = from?.url.pathname.startsWith(agentBrowsersRoot.path) ? from.scroll?.y ?? 0 : 0;
			window.scrollTo({ top: Math.min(previous, heroText.offsetHeight), behavior: 'instant' });
		}
		revealCurrentTab();
		if (location.hash) await followHash();
	});
</script>

<svelte:window onhashchange={followHash} />

<SeoHead seo={activeSeo} />

<main class="bench">
	<header class={['hero', { cover: activeRoute.id === 'summary' }]}>
		<div class="hero-inner">
			<div class="hero-text" bind:this={heroText}>
				{#if activeRoute.id === 'summary'}
					<h1>{copy.hero.title.slice(0, titleBreak)} <em>{copy.hero.title.slice(titleBreak + 1)}</em></h1>
					<p class="hero-summary">{activeRoute.heroSummary}</p>
					<dl class="verdict" aria-label={copy.summary.recommendationsHeading}>
						{#each copy.hero.picks as pick (pick.name)}
							<div>
								<dt><img src="/logos/{pick.logo}.webp" alt="" width="30" height="30" />{pick.name}</dt>
								<dd>{pick.role}</dd>
							</div>
						{/each}
					</dl>
				{:else}
					<h1>{activeRoute.h1}</h1>
					<p class="hero-summary">{activeRoute.heroSummary}</p>
				{/if}
				<p class="hero-meta">
					<span class="platform">{copy.hero.eyebrow}</span>
					<a href={resolve('/')}>{site.author.name}</a>
					<span class="meta-sep" aria-hidden="true">&middot;</span>
					<time datetime={agentBrowsersPublished}>{formatFullDate(agentBrowsersPublished)}</time>
				</p>
			</div>
			{#if data.figure}
				{#key activeRoute.id}
					<OpeningFigure figure={data.figure} />
				{/key}
			{:else if activeRoute.id === 'summary'}
				<div class="hero-art">
					<Plate name="fig-bench-automaton-wide" interactive={false} />
				</div>
			{/if}
		</div>
	</header>

	<nav class="tabbar" aria-label={labels.tabs.label}>
		<div class="tablist" bind:this={tablist}>
			{#each agentBrowsersRoutes as route (route.id)}
				<a
					class="tab-link"
					href={resolve(route.path)}
					aria-current={activeRoute.id === route.id ? 'page' : undefined}>{labels.tabs[route.tabLabelKey]}</a
				>
			{/each}
		</div>
	</nav>

	<div class="body" bind:this={body}>
		<div class="panel-body">{@render children()}</div>
	</div>

	<footer class="bench-footer" data-dock-clear>
		<div class="bench-footer-inner">
			<div class="author">
				<img src={site.author.image} alt={site.author.name} width="56" height="56" loading="lazy" />
				<div class="author-text">
					<a class="author-name" href={resolve('/')}>{site.author.name}</a>
					<span class="author-role">{site.author.jobTitle} &middot; New Zealand</span>
				</div>
			</div>
			<nav class="footer-nav" aria-label="Benchmark footer">
				<ul>
					<li><a href={resolve('/')}>Home</a></li>
				</ul>
			</nav>
		</div>
	</footer>
</main>

<style>
	:global(:root:not([data-theme='light']):has(main.bench)) {
		color-scheme: dark;
		--browser-ardia: #f2edd6;
		--browser-ace: #c792ea;
		--browser-aside: #e09f5a;
		--browser-brave: #ff6a3d;
		--browser-chrome: #3dbe60;
		--browser-chromium: #4c8df6;
		--browser-bundled-chromium: #a5c3fa;
		--browser-comet: #2fb5a5;
		--browser-cra: #e06c9f;
		--browser-crest: #57d6a2;
		--browser-dia: #f5b864;
		--browser-edge: #9be37d;
		--browser-ego-lite: #3cc8f5;
		--browser-firefox: #a66bff;
		--browser-helium: #7b88ff;
		--browser-opera: #ff4d7d;
		--browser-vivaldi: #ef3939;
		--browser-yab: #63c7ff;
		--browser-zen: #7ed99b;
		--browser-webkit: #b8c4d6;
		--driver-playwright-cdp: #2ead33;
		--driver-playwright-mcp: #e2574c;
		--driver-chrome-devtools-mcp: #8ab4f8;
		--driver-agent-browser: #ededed;
		--driver-bsk-mcp: oklch(0.7 0.18 45);
		--driver-bsk-cli: oklch(0.84 0.09 65);
		--driver-cdp-share: #3fd0c9;
		--driver-opencode-browse: #b18cf2;
		--driver-browsermcp: #f06bc4;
		--driver-ardia-cli: #f5c542;
		--driver-agent-chrome: #8f9bff;
		--driver-stagehand-browse: #c3e05a;
		--driver-playwright-cli: #ff8f6b;
		--driver-browser-use: #4cc3ff;
		--driver-pinchtab: #ff9f40;
		--driver-vibium: #c77dff;
		--driver-patchright: #4fe0a0;
		--driver-zendriver: #ff7aa8;
		--driver-puppeteer: #d4b483;
		--driver-scrapling: #9aa3ad;
		--driver-mcp-chrome: #f7a072;
		--driver-browser-control-extension: #7fc8f8;
		--driver-webdriver-bidi: #f28482;
		--driver-safaridriver: #8ecae6;
		--driver-kernel-cloud: #5eead4;
		--driver-stagehand-sdk: #fde047;
		--driver-firecrawl: #fb923c;
		--driver-jina-reader: #a78bfa;
		--driver-aside-repl: #e7b06f;
		--driver-aside-mcp: #f08c4b;
		--driver-aside-exec: #d97736;
		--driver-cra-mcp: #e57ba8;
		--driver-cra-cli: #f09ac0;
		--driver-crest-mcp: #57d6a2;
		--driver-yab-exec: #63c7ff;
		--driver-yab-mcp: #3fa7e6;
	}

	:global(:root[data-theme='light']:has(main.bench)) {
		color-scheme: light;
		--browser-ardia: #a87a12;
		--browser-ace: #7b38a8;
		--browser-aside: #a65d1b;
		--browser-brave: #e2471a;
		--browser-chrome: #1e8e3e;
		--browser-chromium: #1a66d9;
		--browser-bundled-chromium: #6b93d6;
		--browser-comet: #137a6e;
		--browser-cra: #b03068;
		--browser-crest: #128055;
		--browser-dia: #b86b0d;
		--browser-edge: #4c9a2a;
		--browser-ego-lite: #0a8fc4;
		--browser-firefox: #7a3ff0;
		--browser-helium: #3e50d6;
		--browser-opera: #d81f55;
		--browser-vivaldi: #c8202a;
		--browser-yab: #0d74b8;
		--browser-zen: #1b7f4c;
		--browser-webkit: #5e6b7d;
		--driver-playwright-cdp: #23902a;
		--driver-playwright-mcp: #d0463b;
		--driver-chrome-devtools-mcp: #1a73e8;
		--driver-agent-browser: #171717;
		--driver-bsk-mcp: oklch(0.62 0.22 45);
		--driver-bsk-cli: oklch(0.45 0.1 55);
		--driver-cdp-share: #0f8a84;
		--driver-opencode-browse: #7546c9;
		--driver-browsermcp: #c22a8f;
		--driver-ardia-cli: #9a7300;
		--driver-agent-chrome: #3f4fd0;
		--driver-stagehand-browse: #587a0f;
		--driver-playwright-cli: #c4481f;
		--driver-browser-use: #0a74b0;
		--driver-pinchtab: #c76a00;
		--driver-vibium: #8e3fd6;
		--driver-patchright: #138a5a;
		--driver-zendriver: #c8336b;
		--driver-puppeteer: #8a6a3a;
		--driver-scrapling: #5c6670;
		--driver-mcp-chrome: #b8551f;
		--driver-browser-control-extension: #1f78b4;
		--driver-webdriver-bidi: #b23a38;
		--driver-safaridriver: #1d6f8a;
		--driver-kernel-cloud: #0f766e;
		--driver-stagehand-sdk: #854d0e;
		--driver-firecrawl: #c2410c;
		--driver-jina-reader: #6d28d9;
		--driver-aside-repl: #9a5a14;
		--driver-aside-mcp: #b84a14;
		--driver-aside-exec: #8c3d0f;
		--driver-cra-mcp: #a82d63;
		--driver-cra-cli: #8f2452;
		--driver-crest-mcp: #128055;
		--driver-yab-exec: #0d74b8;
		--driver-yab-mcp: #0b5b94;
	}

	:global(html:has(main.bench)) {
		scroll-padding-top: 3.75rem;
	}

	.bench {
		--gutter: clamp(1.25rem, 4vw, 3rem);
		overflow-x: clip;
	}

	.hero-text {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-self: stretch;
		min-height: 36rem;
		padding-block: 2rem;
	}

	.hero-text:only-child {
		grid-column: 1 / -1;
	}

	.hero-text:only-child .hero-summary {
		max-width: 65ch;
	}

	h1 {
		font-family: var(--display);
		font-weight: 600;
		font-size: clamp(2.4rem, 4.4vw, 3.75rem);
		line-height: 1.02;
		letter-spacing: -0.032em;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.cover h1 {
		font-size: clamp(2.2rem, 11vw, 4.75rem);
		line-height: 0.98;
	}

	h1 em {
		display: block;
		font-weight: 500;
		color: var(--accent-strong);
	}

	.verdict {
		max-width: 29rem;
		margin-top: clamp(1.5rem, 2.7vw, 2.25rem);
		border-top: 1px solid var(--border-strong);
	}

	.verdict > div,
	.verdict dt {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.verdict > div {
		justify-content: space-between;
		padding: 0.62rem 0;
		border-bottom: 1px solid var(--border);
	}

	.verdict dt {
		font-family: var(--display);
		font-size: 1.45rem;
		font-weight: 600;
		color: var(--fg-strong);
		line-height: 1.2;
	}

	.verdict img {
		border-radius: 7px;
	}

	.verdict dd {
		font-size: clamp(1rem, 1.45vw, 1.15rem);
		line-height: 1.25;
		text-align: right;
	}

	.hero-summary {
		max-width: 31rem;
		margin-top: 1.25rem;
		line-height: 1.5;
		text-wrap: pretty;
	}

	.hero-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.6rem;
		margin-top: 1.5rem;
		font-family: var(--mono);
		font-size: 0.72rem;
		line-height: 1.5;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	.platform {
		width: 100%;
	}

	.hero-meta a,
	.bench-footer a {
		color: var(--accent);
		text-decoration: none;
		transition: color 160ms ease;
	}

	.hero-meta a:hover,
	.hero-meta a:focus-visible,
	.bench-footer a:hover,
	.bench-footer a:focus-visible {
		color: var(--accent-strong);
	}

	.meta-sep {
		color: var(--border-strong);
	}

	@media (min-width: 52rem) {
		.hero-inner {
			display: grid;
			grid-template-columns: minmax(0, 0.91fr) minmax(0, 1.09fr);
			align-items: center;
			gap: clamp(2rem, 4vw, 3.75rem);
			max-width: 76rem;
			margin: 0 auto;
			padding-inline: var(--gutter);
		}

		.hero-inner > :global(.opening) {
			margin-block: 1rem;
		}

		.cover h1 {
			font-size: min(5.1vw, 4.05rem);
		}
	}

	@media (min-width: 62rem) {
		.hero-text {
			min-height: clamp(31rem, 100svh - 9rem, 36rem);
		}
	}

	@media (width < 52rem) {
		.bench {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			reading-flow: grid-rows;
		}

		.hero,
		.hero-inner {
			display: contents;
		}

		.hero-text {
			min-height: 31rem;
			padding: 1.5rem var(--gutter);
		}

		.tabbar {
			grid-row: 2;
		}

		.hero-art,
		.hero-inner > :global(.opening) {
			width: calc(100% - 2 * var(--gutter));
			justify-self: center;
			margin-top: 2rem;
		}

		.hero-art {
			max-width: 28rem;
		}

		.hero-meta {
			margin-top: 1.1rem;
		}

		.verdict {
			max-width: none;
		}
	}

	@media (width < 32rem) {
		.hero-text {
			min-height: clamp(27rem, 100svh - 9rem, 31rem);
			padding-block: 0.75rem;
		}
	}

	.body {
		width: 100%;
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 var(--gutter) 7rem;
	}

	@property --fade-start {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}

	@property --fade-end {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}

	.tabbar {
		position: sticky;
		top: 0;
		z-index: 5;
		background: var(--bg);
		border-block: 1px solid var(--border);
	}

	.tablist {
		--fade-size: 3rem;
		--tab-padding: 0.625rem;
		display: flex;
		gap: 0.5rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 calc(var(--gutter) - var(--tab-padding));
		overflow-x: auto;
		scrollbar-width: none;
		scroll-padding-inline: var(--fade-size);
		mask:
			linear-gradient(black, black) no-clip subtract,
			linear-gradient(to right, black, transparent) 0 0 / var(--fade-start) 100% no-repeat no-clip,
			linear-gradient(to right, transparent, black) 100% 0 / var(--fade-end) 100% no-repeat no-clip;
		animation:
			reveal-fade-start linear both,
			hide-fade-end linear both;
		animation-timeline: scroll(self inline);
		animation-range:
			0 var(--fade-size),
			calc(100% - var(--fade-size)) 100%;
	}

	@keyframes reveal-fade-start {
		to {
			--fade-start: var(--fade-size);
		}
	}

	@keyframes hide-fade-end {
		from {
			--fade-end: var(--fade-size);
		}
	}

	.tab-link {
		position: relative;
		flex: none;
		padding: 1rem var(--tab-padding) 0.95rem;
		font-size: 1.16rem;
		text-decoration: none;
		color: var(--fg-muted);
		transition: color 160ms ease;
	}

	.tab-link:hover {
		color: var(--fg-strong);
	}

	.tab-link[aria-current='page'] {
		color: var(--fg-strong);
	}

	.tab-link[aria-current='page']::after {
		content: '';
		position: absolute;
		inset: auto var(--tab-padding) -1px;
		border-bottom: 2px solid var(--accent);
	}

	.bench :global(.panel-anchor) {
		display: block;
		height: 0;
	}

	.panel-body > :global(:first-child:not(.panel-anchor)),
	.panel-body > :global(.panel-anchor:first-child + *) {
		padding-top: 2.5rem;
	}

	.bench :global(.panel-body h2) {
		font-family: var(--display);
		font-weight: 600;
		font-size: 2.05rem;
		line-height: 1.15;
		letter-spacing: -0.02em;
		color: var(--fg-strong);
	}

	.bench-footer {
		border-top: 1px solid var(--border);
	}

	.bench-footer-inner {
		display: grid;
		gap: 2rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 3rem clamp(1.25rem, 4vw, 3rem) 6rem;
	}

	.author {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.author img {
		width: 56px;
		height: 56px;
		border-radius: 50%;
		object-fit: cover;
	}

	.author-text {
		display: grid;
		gap: 0.2rem;
	}

	.author-name {
		font-family: var(--display);
		font-size: 1.16rem;
		font-weight: 600;
	}

	.author-role {
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.footer-nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.75rem;
		list-style: none;
	}

	.footer-nav a {
		display: inline-block;
		padding-block: 0.35rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	@media (min-width: 900px) {
		.bench-footer-inner {
			grid-template-columns: auto 1fr;
			align-items: center;
			gap: 3rem;
		}

		.footer-nav ul {
			justify-content: flex-end;
		}
	}

	.bench :global(.stage .stage-question) {
		font-family: var(--display);
		font-style: normal;
		font-size: 1.16rem;
		font-weight: 450;
		color: var(--fg-muted);
	}

	.bench :global(.stage h3) {
		color: var(--accent);
	}

	.bench :global(.stage li::marker) {
		color: var(--accent);
	}

	.bench :global(:is(.card, .matrix-card, .block-table, .chart-figure)) {
		--table-bg: var(--surface);
	}

	.bench :global(.chart-figure) {
		border-radius: 0;
		border-color: var(--border);
	}

	.bench :global(.hbar .hbar-grid) {
		stroke-dasharray: 2 4;
	}

	.bench :global(.hbar .hbar-value) {
		fill: var(--accent-strong);
	}

	.bench :global(table .num) {
		color: var(--row, var(--accent-strong));
	}

	.bench :global(table td.missing) {
		color: var(--fg-muted);
	}

	.bench :global(tr[style*='--row'] > th[scope='row']::before) {
		content: '';
		display: inline-block;
		width: 0.55rem;
		height: 0.55rem;
		margin-right: 0.55rem;
		border-radius: 2px;
		background: var(--row);
	}

	.bench :global(table thead th),
	.bench :global(table thead th.num) {
		color: var(--fg-muted);
	}
</style>
