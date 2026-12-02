<script lang="ts">
	import 'layerchart/core.css';
	import Plate from '#lib/components/Plate.svelte';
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
	import { labels } from '#lib/components/benchmarks/labels.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { agentBrowsersSeo } from '#lib/seo.js';

	const sections = [
		['verdict', labels.nav.verdict],
		['stage-2b', labels.nav.stage2b],
		['stage-0', labels.nav.stage0],
		['stage-1', labels.nav.stage1],
		['stage-1b', labels.nav.stage1b],
		['stage-1c', labels.nav.stage1c],
		['security', labels.nav.security],
		['stage-2a', labels.nav.stage2a],
		['stage-3', labels.nav.stage3],
		['candidates', labels.nav.candidates],
		['method', labels.nav.method],
		['next', labels.nav.next]
	] as const;
</script>

<SeoHead seo={agentBrowsersSeo} />

<main class="bench">
	<header class="hero">
		<div class="hero-inner">
			<div class="hero-text">
				<p class="eyebrow">{copy.hero.eyebrow}</p>
				<h1>{copy.hero.title}</h1>
				<p class="hero-verdict">{copy.hero.verdict}</p>
			</div>
			<div class="hero-art">
				<Plate name="fig-bench-automaton" interactive={false} />
			</div>
		</div>
	</header>

	<div class="body">
		<nav class="section-nav" aria-label={labels.nav.label}>
			<ul>
				{#each sections as [id, label] (id)}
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
		<Candidates />
		<Method />

		<section class="closing" id="next" aria-labelledby="next-heading" data-toolbar-clear>
			<h2 id="next-heading">{copy.next.heading}</h2>
			<p>{copy.next.body}</p>
		</section>
	</div>
</main>

<style>
	.bench {
		overflow-x: clip;
	}

	.hero {
		background: var(--fig-page);
		border-bottom: 1px solid var(--border);
	}

	:global(:root[data-theme='light']) .hero {
		background: var(--dither-0);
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

	.eyebrow {
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--accent);
	}

	h1 {
		margin-top: 1rem;
		font-family: var(--display);
		font-weight: 500;
		font-size: clamp(2.6rem, 7vw, 4.6rem);
		line-height: 1.02;
		letter-spacing: 0.01em;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.hero-verdict {
		margin-top: 1.5rem;
		max-width: 38rem;
		font-size: 1.22rem;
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
		padding: 2.5rem clamp(1.25rem, 4vw, 3rem) 7rem;
	}

	.section-nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.5rem;
		list-style: none;
	}

	.section-nav a {
		display: inline-block;
		padding: 0.2rem 0.65rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
		text-decoration: none;
		transition:
			border-color 200ms ease,
			color 200ms ease;
	}

	.section-nav a:hover,
	.section-nav a:focus-visible {
		border-color: var(--accent-soft);
		color: var(--accent-strong);
	}

	.verdict,
	.closing {
		padding-top: 3.5rem;
		scroll-margin-top: 1rem;
	}

	.verdict h2,
	.closing h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
		font-family: var(--display);
		font-weight: 500;
		font-size: clamp(1.7rem, 4vw, 2.35rem);
		line-height: 1.12;
		color: var(--fg-strong);
	}

	.verdict ol {
		display: grid;
		gap: 1rem;
		max-width: 46rem;
		margin-top: 1.5rem;
		padding-left: 1.4rem;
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
</style>
