<script lang="ts">
	import 'layerchart/core.css';
	import { tick, type Snippet } from 'svelte';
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
	import Stage4 from '#lib/components/benchmarks/Stage4.svelte';
	import { labels } from '#lib/components/benchmarks/labels.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { agentBrowsersSeo } from '#lib/seo.js';

	const tabs = [
		{ id: 'summary', label: labels.tabs.summary },
		{ id: 'models', label: labels.tabs.models },
		{ id: 'scripted', label: labels.tabs.scripted },
		{ id: 'drivers', label: labels.tabs.drivers },
		{ id: 'same-machine', label: labels.tabs.sameMachine },
		{ id: 'detection', label: labels.tabs.detection },
		{ id: 'browsers', label: labels.tabs.browsers },
		{ id: 'method', label: labels.tabs.method }
	] as const;

	type TabId = (typeof tabs)[number]['id'];

	const isTabId = (value: string): value is TabId => tabs.some((tab) => tab.id === value);

	let selected = $state<TabId>('summary');
	let panels = $state<HTMLElement>();

	const scrollTabIntoView: ScrollIntoViewOptions & { container?: 'nearest' } = {
		block: 'nearest',
		inline: 'nearest',
		container: 'nearest'
	};

	async function select(id: TabId, focus = false) {
		selected = id;
		await tick();
		const tab = document.getElementById(`tab-${id}`);
		if (focus) tab?.focus();
		tab?.scrollIntoView(scrollTabIntoView);
		if (panels && panels.getBoundingClientRect().top < 0) panels.scrollIntoView({ block: 'start' });
	}

	function onTabKeydown(event: KeyboardEvent) {
		const index = tabs.findIndex((tab) => tab.id === selected);
		const next = {
			ArrowRight: (index + 1) % tabs.length,
			ArrowLeft: (index - 1 + tabs.length) % tabs.length,
			Home: 0,
			End: tabs.length - 1
		}[event.key];
		if (next === undefined) return;
		event.preventDefault();
		void select(tabs[next].id, true);
	}

	function panelIdOf(element: Element | null): TabId | undefined {
		const id = element?.closest('[role="tabpanel"]')?.id.replace(/^panel-/, '');
		return id && isTabId(id) ? id : undefined;
	}

	async function revealHashTarget() {
		const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
		const id = panelIdOf(target);
		if (!target || !id) return;
		selected = id;
		await tick();
		target.scrollIntoView();
	}

	function syncTabs(node: HTMLElement) {
		const onBeforeMatch = (event: Event) => {
			const id = panelIdOf(event.target as Element);
			if (id) selected = id;
		};
		node.addEventListener('beforematch', onBeforeMatch);
		window.addEventListener('hashchange', revealHashTarget);
		void revealHashTarget();
		return () => {
			node.removeEventListener('beforematch', onBeforeMatch);
			window.removeEventListener('hashchange', revealHashTarget);
		};
	}
</script>

<SeoHead seo={agentBrowsersSeo} />

{#snippet panel(id: TabId, content: Snippet)}
	<div
		class="panel"
		role="tabpanel"
		id="panel-{id}"
		aria-labelledby="tab-{id}"
		hidden={selected === id ? undefined : 'until-found'}
		tabindex={selected === id ? 0 : undefined}
	>
		<div class="panel-body">{@render content()}</div>
	</div>
{/snippet}

{#snippet summary()}
	<section class="verdict" id="verdict" aria-labelledby="verdict-heading">
		<h2 id="verdict-heading">{copy.verdict.heading}</h2>
		<ol>
			{#each copy.verdict.points as point (point)}
				<li>{point}</li>
			{/each}
		</ol>
	</section>
{/snippet}

{#snippet models()}
	<Stage2b />
	<Stage2a />
{/snippet}

{#snippet scripted()}
	<Stage0 />
	<Stage1 />
	<Stage1b />
{/snippet}

{#snippet drivers()}
	<Stage3 />
{/snippet}

{#snippet sameMachine()}
	<Stage4 />
{/snippet}

{#snippet detection()}
	<Stage1c />
	<Security />
{/snippet}

{#snippet browsers()}
	<Candidates />
{/snippet}

{#snippet method()}
	<Method />
	<section class="closing" id="next" aria-labelledby="next-heading" data-dock-clear>
		<h2 id="next-heading">{copy.next.heading}</h2>
		<p>{copy.next.body}</p>
	</section>
{/snippet}

<main class="bench">
	<header class="hero">
		<div class="hero-inner">
			<div class="hero-text">
				<p class="eyebrow">{copy.hero.eyebrow}</p>
				<h1>{copy.hero.title}</h1>
				<p class="hero-summary">{copy.hero.summary}</p>
			</div>
			<div class="hero-art">
				<Plate name="fig-bench-automaton-wide" interactive={false} />
			</div>
		</div>
	</header>

	<div class="tabbar">
		<div class="tablist" role="tablist" aria-label={labels.tabs.label} tabindex="-1" onkeydown={onTabKeydown}>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					role="tab"
					id="tab-{tab.id}"
					aria-selected={selected === tab.id}
					tabindex={selected === tab.id ? 0 : -1}
					onclick={() => select(tab.id)}>{tab.label}</button
				>
			{/each}
		</div>
	</div>

	<div class="body" bind:this={panels} {@attach syncTabs}>
		{@render panel('summary', summary)}
		{@render panel('models', models)}
		{@render panel('scripted', scripted)}
		{@render panel('drivers', drivers)}
		{@render panel('same-machine', sameMachine)}
		{@render panel('detection', detection)}
		{@render panel('browsers', browsers)}
		{@render panel('method', method)}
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

	:global(html:has(main.bench)) {
		scroll-padding-top: 3.75rem;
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

	.hero-summary {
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
		padding: 0 clamp(1.25rem, 4vw, 3rem) 7rem;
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
		border-bottom: 1px solid var(--border);
	}

	.tablist {
		--fade-size: 3rem;
		display: flex;
		gap: 1.75rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 clamp(1.25rem, 4vw, 3rem);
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

	[role='tab'] {
		position: relative;
		flex: none;
		padding: 1rem 0 0.95rem;
		border: 0;
		background: none;
		font: inherit;
		font-size: 0.9rem;
		color: var(--fg-muted);
		cursor: pointer;
		transition: color 160ms ease;
	}

	[role='tab']:hover {
		color: var(--fg-strong);
	}

	[role='tab'][aria-selected='true'] {
		color: var(--fg-strong);
	}

	[role='tab'][aria-selected='true']::after {
		content: '';
		position: absolute;
		inset: auto 0 -1px;
		border-bottom: 2px solid var(--accent);
	}

	.panel-body > :global(:first-child) {
		padding-top: 2.5rem;
	}

	.verdict,
	.closing {
		padding-top: 3.5rem;
		scroll-margin-top: 1rem;
	}

	.bench :global(.panel-body h2) {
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
