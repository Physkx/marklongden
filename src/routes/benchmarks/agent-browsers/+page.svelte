<script lang="ts">
	import 'layerchart/core.css';
	import { tick, type Snippet } from 'svelte';
	import Plate from '#lib/components/Plate.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import Candidates from '#lib/components/benchmarks/Candidates.svelte';
	import CloudLanes from '#lib/components/benchmarks/CloudLanes.svelte';
	import Desktop from '#lib/components/benchmarks/Desktop.svelte';
	import Extensions from '#lib/components/benchmarks/Extensions.svelte';
	import Features from '#lib/components/benchmarks/Features.svelte';
	import Memory from '#lib/components/benchmarks/Memory.svelte';
	import Method from '#lib/components/benchmarks/Method.svelte';
	import Security from '#lib/components/benchmarks/Security.svelte';
	import SignedIn from '#lib/components/benchmarks/SignedIn.svelte';
	import Stage0 from '#lib/components/benchmarks/Stage0.svelte';
	import Stage1 from '#lib/components/benchmarks/Stage1.svelte';
	import Stage1b from '#lib/components/benchmarks/Stage1b.svelte';
	import Stage2a from '#lib/components/benchmarks/Stage2a.svelte';
	import Stage2b from '#lib/components/benchmarks/Stage2b.svelte';
	import Stage3 from '#lib/components/benchmarks/Stage3.svelte';
	import Stage3b from '#lib/components/benchmarks/Stage3b.svelte';
	import Stage4 from '#lib/components/benchmarks/Stage4.svelte';
	import Stage4b from '#lib/components/benchmarks/Stage4b.svelte';
	import Summary from '#lib/components/benchmarks/Summary.svelte';
	import TierLists from '#lib/components/benchmarks/TierLists.svelte';
	import { labels } from '#lib/components/benchmarks/labels.js';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { agentBrowsersSeo } from '#lib/seo.js';

	const tabs = [
		{ id: 'summary', label: labels.tabs.summary },
		{ id: 'drivers', label: labels.tabs.drivers },
		{ id: 'memory', label: labels.tabs.memory },
		{ id: 'models', label: labels.tabs.models },
		{ id: 'security', label: labels.tabs.security },
		{ id: 'scripting', label: labels.tabs.scripting },
		{ id: 'signed-in', label: labels.tabs.signedIn },
		{ id: 'cloud-apis', label: labels.tabs.cloudApis },
		{ id: 'controls', label: labels.tabs.controls },
		{ id: 'machines', label: labels.tabs.machines }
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

{#snippet signedInPanel()}
	<TierLists ids={['signed-in-copilot']} />
	<SignedIn />
{/snippet}

{#snippet cloudApisPanel()}
	<CloudLanes />
{/snippet}

{#snippet memoryPanel()}
	<span id="panel-browsers" class="panel-anchor"></span>
	<Memory />
{/snippet}

{#snippet models()}
	<TierLists ids={['models']} />
	<Stage2b />
	<Stage4b />
	<Stage2a />
{/snippet}

{#snippet drivers()}
	<TierLists ids={['local-drivers', 'token-diet']} />
	<Stage3 />
	<Stage3b />
	<Extensions />
	<Desktop />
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
	<span id="panel-features" class="panel-anchor"></span>
	<Features />
{/snippet}

{#snippet security()}
	<TierLists ids={['privacy', 'security', 'stealth-privacy']} />
	<Security />
{/snippet}

{#snippet controls()}
	<Method />
	<Stage0 />
	<Candidates />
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
					aria-controls="panel-{tab.id}"
					aria-selected={selected === tab.id}
					tabindex={selected === tab.id ? 0 : -1}
					onclick={() => select(tab.id)}>{tab.label}</button
				>
			{/each}
		</div>
	</div>

	<div class="body" bind:this={panels} {@attach syncTabs}>
		{@render panel('summary', summary)}
		{@render panel('signed-in', signedInPanel)}
		{@render panel('cloud-apis', cloudApisPanel)}
		{@render panel('memory', memoryPanel)}
		{@render panel('models', models)}
		{@render panel('drivers', drivers)}
		{@render panel('scripting', scripting)}
		{@render panel('machines', machines)}
		{@render panel('security', security)}
		{@render panel('controls', controls)}
	</div>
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
		font-size: 0.75rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--accent);
	}

	h1 {
		margin-top: 1rem;
		font-family: var(--display);
		font-weight: 600;
		font-size: clamp(2.05rem, 6vw, 3rem);
		line-height: 1.04;
		letter-spacing: -0.03em;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	.hero-summary {
		margin-top: 1.5rem;
		max-width: 38rem;
		font-size: 1.16rem;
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
		font-size: 1.16rem;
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

	.panel-anchor {
		display: block;
		height: 0;
	}

	.panel-body > :global(:first-child:not(.panel-anchor)),
	.panel-body > :global(.panel-anchor:first-child + *) {
		padding-top: 2.5rem;
	}

	.closing {
		scroll-margin-top: 1rem;
	}

	.bench :global(.panel-body h2) {
		font-family: var(--display);
		font-weight: 600;
		font-size: 2.05rem;
		line-height: 1.15;
		letter-spacing: -0.02em;
		color: var(--fg-strong);
	}

	.closing h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.closing p {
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
		font-size: 0.78rem;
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
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		text-transform: none;
		color: var(--fg-muted);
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
