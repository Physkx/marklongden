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
	import Summary from '#lib/components/benchmarks/Summary.svelte';
	import { labels } from '#lib/components/benchmarks/labels.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { agentBrowsersSeo } from '#lib/seo.js';

	const tabs = [
		{ id: 'summary', label: labels.tabs.summary },
		{ id: 'browsers', label: labels.tabs.browsers },
		{ id: 'models', label: labels.tabs.models },
		{ id: 'drivers', label: labels.tabs.drivers },
		{ id: 'scripting', label: labels.tabs.scripting },
		{ id: 'machines', label: labels.tabs.machines },
		{ id: 'bot-verification', label: labels.tabs.botVerification },
		{ id: 'security', label: labels.tabs.security },
		{ id: 'controls', label: labels.tabs.controls }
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
	<Summary />
{/snippet}

{#snippet browsers()}
	<Stage0 />
	<Candidates />
{/snippet}

{#snippet models()}
	<Stage2b />
	<Stage2a />
{/snippet}

{#snippet drivers()}
	<Stage3 />
{/snippet}

{#snippet scripting()}
	<Stage1 />
	<Stage1b />
{/snippet}

{#snippet machines()}
	<ul class="machines" aria-label={labels.machines.label}>
		<li class="machine current">{labels.machines.macos}</li>
		{#each labels.machines.comingSoon as name (name)}
			<li class="machine">{name}<span class="machine-status">{labels.machines.comingSoonStatus}</span></li>
		{/each}
	</ul>
	<Stage4 />
{/snippet}

{#snippet botVerification()}
	<Stage1c />
{/snippet}

{#snippet security()}
	<Security />
{/snippet}

{#snippet controls()}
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
		{@render panel('browsers', browsers)}
		{@render panel('models', models)}
		{@render panel('drivers', drivers)}
		{@render panel('scripting', scripting)}
		{@render panel('machines', machines)}
		{@render panel('bot-verification', botVerification)}
		{@render panel('security', security)}
		{@render panel('controls', controls)}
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
		--serif: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
		--display: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
	}

	:global(:root:not([data-theme='light']):has(main.bench)) {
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
		--browser-ardia: #f2edd6;
		--browser-brave: #ff6a3d;
		--browser-chrome: #3dbe60;
		--browser-chromium: #4c8df6;
		--browser-bundled-chromium: #a5c3fa;
		--browser-comet: #2fb5a5;
		--browser-edge: #9be37d;
		--browser-ego-lite: #3cc8f5;
		--browser-firefox: #a66bff;
		--browser-helium: #7b88ff;
		--browser-opera: #ff4d7d;
		--browser-vivaldi: #ef3939;
		--browser-webkit: #b8c4d6;
		--driver-playwright-cdp: #2ead33;
		--driver-playwright-mcp: #e2574c;
		--driver-chrome-devtools-mcp: #8ab4f8;
		--driver-agent-browser: #ededed;
		--driver-bsk-mcp: oklch(0.7 0.18 45);
		--driver-bsk-cli: oklch(0.84 0.09 65);
	}

	:global(:root[data-theme='light']:has(main.bench)) {
		color-scheme: light;
		--bg: #f4f3f1;
		--surface: #ffffff;
		--surface-2: #faf9f8;
		--border: #e2dfda;
		--border-strong: #c9c4bc;
		--fg-strong: #111113;
		--fg: #2a2a2f;
		--fg-muted: #6d6862;
		--accent: #9b2c2c;
		--accent-strong: #7d2e2e;
		--accent-soft: #c98a86;
		--fig-page: #ffffff;
		--chart-series: #9b3d3d;
		--chart-muted: #b3ada5;
		--chart-grid: #eeebe6;
		--chart-axis: #c9c4bc;
		--browser-ardia: #a87a12;
		--browser-brave: #e2471a;
		--browser-chrome: #1e8e3e;
		--browser-chromium: #1a66d9;
		--browser-bundled-chromium: #6b93d6;
		--browser-comet: #137a6e;
		--browser-edge: #4c9a2a;
		--browser-ego-lite: #0a8fc4;
		--browser-firefox: #7a3ff0;
		--browser-helium: #3e50d6;
		--browser-opera: #d81f55;
		--browser-vivaldi: #c8202a;
		--browser-webkit: #5e6b7d;
		--driver-playwright-cdp: #23902a;
		--driver-playwright-mcp: #d0463b;
		--driver-chrome-devtools-mcp: #1a73e8;
		--driver-agent-browser: #171717;
		--driver-bsk-mcp: oklch(0.62 0.22 45);
		--driver-bsk-cli: oklch(0.45 0.1 55);
	}

	:global(:root:not([data-theme='light']):has(main.bench)) .hero-art :global(.plate) {
		filter: contrast(1.35);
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

	.closing {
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

	.closing h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.closing p {
		max-width: 46rem;
		margin-top: 1.25rem;
	}

	.closing {
		padding-top: 4.5rem;
	}

	.machines {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		list-style: none;
	}

	.machine {
		display: grid;
		gap: 0.2rem;
		padding: 0.7rem 1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		font-family: var(--mono);
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.machine.current {
		align-content: center;
		border-color: var(--accent);
		color: var(--accent);
	}

	.machine-status {
		font-size: 0.68rem;
		letter-spacing: 0.04em;
		text-transform: none;
		color: var(--fg-muted);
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
