<script lang="ts">
	import 'layerchart/core.css';
	import Plate from '#lib/components/Plate.svelte';
	import ReadingSpine from '#lib/components/ReadingSpine.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import Candidates from '#lib/components/benchmarks/Candidates.svelte';
	import Method from '#lib/components/benchmarks/Method.svelte';
	import Security from '#lib/components/benchmarks/Security.svelte';
	import Stage0 from '#lib/components/benchmarks/Stage0.svelte';
	import Stage1 from '#lib/components/benchmarks/Stage1.svelte';
	import Stage1b from '#lib/components/benchmarks/Stage1b.svelte';
	import Stage1c from '#lib/components/benchmarks/Stage1c.svelte';
	import Stage2a from '#lib/components/benchmarks/Stage2a.svelte';
	import Stage2b from '#lib/components/benchmarks/Stage2b.svelte';
	import Stage3 from '#lib/components/benchmarks/Stage3.svelte';
	import Stage4 from '#lib/components/benchmarks/Stage4.svelte';
	import { labels } from '#lib/components/benchmarks/labels.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { benchmarkSections, benchmarkSpine } from '#lib/content/site-index.js';
	import { agentBrowsersSeo } from '#lib/seo.js';
</script>

<SeoHead seo={agentBrowsersSeo} />

<ReadingSpine entries={benchmarkSpine} label="Reading progress" />

<main class="bench">
	<header class="hero">
		<div class="hero-inner">
			<div class="hero-text">
				<p class="eyebrow">{copy.hero.eyebrow}</p>
				<h1>{copy.hero.title}</h1>
				<p class="hero-verdict">{copy.hero.verdict}</p>
			</div>
			<div class="hero-art">
				<Plate name="fig-bench-automaton-wide" interactive={false} />
			</div>
		</div>
	</header>

	<div class="body">
		<nav class="section-nav" aria-label={labels.nav.label}>
			<ul>
				{#each benchmarkSections as { id, label } (id)}
					<li><a href="#{id}">{label}</a></li>
				{/each}
			</ul>
		</nav>

		<section class="verdict" id="verdict" aria-labelledby="verdict-heading">
			<h2 id="verdict-heading">{copy.verdict.heading}</h2>
			<ol>
				{#each copy.verdict.points as point (point)}
					<li>{point}</li>
				{/each}
			</ol>
		</section>

		<Stage2b />
		<Stage0 />
		<Stage1 />
		<Stage1b />
		<Stage1c />
		<Security />
		<Stage2a />
		<Stage3 />
		<Stage4 />
		<Candidates />
		<Method />

		<section class="closing" id="next" aria-labelledby="next-heading" data-dock-clear>
			<h2 id="next-heading">{copy.next.heading}</h2>
			<p>{copy.next.body}</p>
		</section>
	</div>
</main>

<style>
	@font-face {
		font-family: 'DM Sans';
		font-style: normal;
		font-weight: 100 1000;
		font-display: swap;
		src: url('/fonts/dm-sans-latin.woff2') format('woff2');
	}

	:global(:root:has(main.bench)) {
		color-scheme: dark;
		--bg: #000000;
		--surface: #000000;
		--surface-2: #0d0c0b;
		--border: #1f1c1a;
		--border-strong: #3a3430;
		--fg-strong: #ffffff;
		--fg: #ebe9e6;
		--fg-muted: #a39d97;
		--accent: #d4af37;
		--accent-strong: #f2cf63;
		--accent-soft: #8a6f22;
		--fig-page: #000000;
		--dither-0: #000000;
		--dither-1: #4a3a12;
		--dither-2: #8a6f22;
		--dither-3: #d4af37;
		--dither-4: #f6e3a1;
		--chart-series: #d4af37;
		--chart-muted: #5b5650;
		--chart-grid: #1f1c1a;
		--chart-axis: #3a3430;
		--chart-helium: #4b96ff;
		--chart-ego-lite: #e76624;
		--chart-chrome: #34c48f;
		--serif: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
		--display: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
	}

	:global(:root[data-theme='light']:has(main.bench) .plate) {
		background-image: var(--plate-dark);
	}

	:global(body:has(main.bench)) {
		font-size: 1rem;
		line-height: 1.7;
	}

	.bench {
		overflow-x: clip;
	}

	.hero {
		background: var(--bg);
		border-bottom: 1px solid var(--border);
	}

	.hero-inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 2rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 4.5rem clamp(1.25rem, 4vw, 3rem) 3rem;
	}

	.hero-art {
		width: min(100%, 30rem);
		justify-self: center;
	}

	.hero-art :global(.plate) {
		filter: contrast(1.35);
	}

	.eyebrow {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--accent);
	}

	h1 {
		margin-top: 1rem;
		font-family: var(--display);
		font-weight: 600;
		font-size: clamp(2.4rem, 6vw, 4rem);
		line-height: 1.04;
		letter-spacing: -0.03em;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.hero-verdict {
		margin-top: 1.5rem;
		max-width: 38rem;
		font-size: 1.12rem;
		line-height: 1.65;
		color: var(--fg);
	}

	@media (min-width: 900px) {
		.hero-inner {
			grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
			align-items: center;
			gap: 3.5rem;
			padding-top: 5.5rem;
			padding-bottom: 4rem;
		}

		.hero-art {
			width: 100%;
		}
	}

	.body {
		max-width: 76rem;
		margin: 0 auto;
		padding: 1.5rem clamp(1.25rem, 4vw, 3rem) 7rem;
	}

	.section-nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.4rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
		list-style: none;
	}

	.section-nav a {
		display: inline-block;
		padding: 0.2rem 0;
		border-bottom: 1px solid transparent;
		font-size: 0.84rem;
		color: var(--fg-muted);
		text-decoration: none;
		transition:
			border-color 200ms ease,
			color 200ms ease;
	}

	.section-nav a:hover,
	.section-nav a:focus-visible {
		border-bottom-color: var(--accent);
		color: var(--fg-strong);
	}

	.verdict,
	.closing {
		padding-top: 3.5rem;
		scroll-margin-top: 1rem;
	}

	.verdict h2,
	.closing h2,
	.bench :global(.stage h2) {
		padding-bottom: 0;
		border-bottom: 0;
		font-family: var(--display);
		font-weight: 600;
		font-size: clamp(1.5rem, 3.4vw, 2rem);
		line-height: 1.15;
		letter-spacing: -0.02em;
		color: var(--fg-strong);
	}

	.verdict h2,
	.closing h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.verdict ol {
		display: grid;
		gap: 1rem;
		max-width: 46rem;
		margin-top: 1.5rem;
		padding-left: 1.6rem;
	}

	.verdict li::marker {
		font-family: var(--mono);
		font-size: 0.85rem;
		color: var(--accent);
	}

	.closing p {
		max-width: 46rem;
		margin-top: 1.25rem;
	}

	.closing {
		padding-top: 4.5rem;
	}

	.bench :global(.stage .stage-question) {
		font-family: var(--display);
		font-style: normal;
		font-size: 1.12rem;
		font-weight: 450;
		color: var(--fg-muted);
	}

	.bench :global(.stage h3) {
		color: var(--accent);
	}

	.bench :global(.stage li::marker) {
		color: var(--accent);
	}

	.bench :global(.stage .stage-caveats li) {
		font-size: 0.95rem;
	}

	.bench :global(.chart-figure) {
		border-radius: 0;
		border-color: var(--border);
	}

	.bench :global(.hbar .hbar-grid) {
		stroke-dasharray: 2 4;
	}

	.bench :global(.hbar .hbar-value),
	.bench :global(table .num) {
		color: var(--accent-strong);
		fill: var(--accent-strong);
	}

	.bench :global(table thead th) {
		color: var(--fg-muted);
	}
</style>
