<script module lang="ts">
	let introPlayed = false;
	const properSkills = new Set([
		'ACP/MCP',
		'TypeScript',
		'Python',
		'PHP',
		'Svelte',
		'React',
		'Vue',
		'Astro',
		'Next.js',
		'Tailwind',
		'Postgres',
		'pgvector',
		'Docker',
		'FaaS',
		'Linux',
		'Tailscale/VPN',
		'three.js',
		'WebGPU',
		'Blender',
		'SketchUp',
		'V-Ray',
		'Veras',
		'Unreal'
	]);
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import DitherGalaxy from '#lib/components/DitherGalaxy.svelte';
	import GlitchPortrait from '#lib/components/GlitchPortrait.svelte';
	import Plate from '#lib/components/Plate.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { essays } from '#lib/content/essays.js';
	import { essaySlug, observatoryLink } from '#lib/content/site-index.js';
	import { homeSeo, site } from '#lib/seo.js';
	import { currentTheme, observeTheme } from '#lib/theme.js';

	let theme = $state<'dark' | 'light'>('dark');
	const INTRO_WAIT_MS = 1500;
	const intro = !introPlayed;
	let portrait: GlitchPortrait;

	async function skipIntroWait(root: HTMLElement) {
		await Promise.all([document.fonts.ready, portrait.photoDecoded()]);
		for (const animation of root.getAnimations({ subtree: true })) {
			if (!(animation instanceof CSSAnimation) || !animation.animationName.endsWith('glitch-in')) continue;
			animation.currentTime = Math.max(Number(animation.currentTime), INTRO_WAIT_MS);
		}
	}

	onMount(() => {
		if (intro) void skipIntroWait(hero);
		introPlayed = true;
		const sync = () => {
			theme = currentTheme();
		};
		sync();
		return observeTheme(sync);
	});

	let heroProgress = $state(0);
	const nativeReveals = globalThis.CSS?.supports(
		'(animation-timeline: view(block 62% 4%)) and (animation-range-end: exit-crossing 0%)'
	);

	let hero: HTMLElement;
	let main: HTMLElement;

	$effect(() => {
		const targets = nativeReveals || prefersReducedMotion.current
			? []
			: Array.from(main.querySelectorAll<HTMLElement>('[data-reveal]'));
		const previous = new Map<HTMLElement, number>();
		let lastProgress = -1;
		let frame = 0;

		function update() {
			frame = 0;
			const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)));
			if (Math.abs(progress - lastProgress) >= 0.001) {
				lastProgress = progress;
				heroProgress = progress;
			}
			if (!targets.length) return;
			const vh = Math.max(1, window.innerHeight);
			for (const element of targets) {
				const t = Math.max(0, Math.min(1, (vh * 0.96 - element.getBoundingClientRect().top) / Math.max(1, vh * 0.34)));
				const reveal = 1 - (1 - t) ** 3;
				const last = previous.get(element);
				if (last !== undefined && Math.abs(last - reveal) < 0.004) continue;
				element.style.setProperty('--reveal', reveal.toFixed(4));
				previous.set(element, reveal);
			}
		}

		function schedule() {
			if (!frame) frame = requestAnimationFrame(update);
		}

		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		schedule();
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			cancelAnimationFrame(frame);
			for (const element of targets) element.style.removeProperty('--reveal');
		};
	});

	const skills = [
		{
		title: 'Agent Engineering',
		plate: 'tessellation',
		items: [
			'ACP/MCP',
			'Agent orchestration',
			'Context engineering',
			'Local inference',
			'RAG Pipelines'
		]
		},
		{
			title: 'Full stack development',
			plate: 'staircase',
		items: [
			'TypeScript',
			'Python',
			'PHP',
			'Svelte',
			'React',
			'Vue',
			'Astro',
			'Next.js',
			'Tailwind',
			'Postgres',
			'pgvector'
		]
		},
		{
			title: 'Infrastructure',
			plate: 'mobius',
			items: [
				'Cloud Servers',
				'Docker',
				'FaaS',
				'Hardware',
				'Linux',
				'Networking',
				'Secrets management',
				'Tailscale/VPN'
			]
		},
		{
			title: '3D and graphics',
			plate: 'gallery',
			items: [
				'3D modelling',
				'3D rendering',
				'three.js',
				'WebGPU',
				'Blender',
				'SketchUp',
				'V-Ray',
				'Veras',
				'Unreal'
			]
		}
	];
	const properSkills = new Set([
		'ACP/MCP',
		'TypeScript',
		'Python',
		'PHP',
		'Svelte',
		'React',
		'Vue',
		'Astro',
		'Next.js',
		'Tailwind',
		'Postgres',
		'pgvector',
		'Docker',
		'FaaS',
		'Linux',
		'Tailscale/VPN',
		'three.js',
		'WebGPU',
		'Blender',
		'SketchUp',
		'V-Ray',
		'Veras',
		'Unreal'
	]);
</script>

<SeoHead seo={homeSeo} />

<header
	class={['hero', { intro }]}
	id="top"
	bind:this={hero}
	style:--hero-p={heroProgress.toFixed(4)}
	style:--intro-wait="{INTRO_WAIT_MS}ms"
>
	{#if theme === 'light'}
		<DitherGalaxy scrollProgress={heroProgress} />
	{/if}

	<div class="hero-split">
		<div class="hero-left-scrim" aria-hidden="true"></div>
		<div class="hero-portrait-column">
			<div class="portrait-band" onanimationstart={() => portrait.glitchIn()}>
				<GlitchPortrait bind:this={portrait} src="/mark-longden-hero.webp" width={512} height={512} />
				<div class="portrait-dots" aria-hidden="true"></div>
				<div class="portrait-fade" aria-hidden="true"></div>
				<div class="portrait-bloom" aria-hidden="true"></div>
				<div class="portrait-edge" aria-hidden="true"></div>
			</div>
			<div class="hero-content">
				<p class="hero-eyebrow">IT Architect&nbsp;&nbsp;&middot;&nbsp;&nbsp;New Zealand</p>
				<h1 class="hero-title" translate="no">Mark<br /> Longden</h1>
				<div class="hero-rule" aria-hidden="true"></div>
				<p class="hero-strapline">I build systems.</p>
			</div>
			<div class="hero-divider" aria-hidden="true"></div>
		</div>

		<div class="hero-copy-column">
			<div class="hero-right-scrim" aria-hidden="true"></div>
		</div>
	</div>

	<a class="scroll-cue" href="#skills" aria-label="Skip to the rest of the page">
		<span class="scroll-cue-label" aria-hidden="true">Scroll</span>
		<span class="scroll-cue-stem" aria-hidden="true"><span></span></span>
	</a>
</header>

<main bind:this={main}>
	<section id="skills">
		<div class="wrap">
			<h2 class="label">Skills</h2>
			<div class="skill-groups">
				{#each skills as group (group.title)}
					<div class="skill-group" data-reveal>
						<Plate
							name={group.plate}
							maelstrom
							ratio="4 / 3"
							class="group-plate group-plate--{group.plate}"
						/>
						<h3>{group.title}</h3>
						<ul class="skill-list">
							{#each group.items as item (item)}
								<li translate={properSkills.has(item) ? 'no' : undefined}>{item}</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<section id="blog" class="invert">
		<div class="wrap">
			<h2 class="label">Writing</h2>
			<ul class="posts">
				{#each essays as essay (essay.href)}
					<li data-reveal>
						<a href={resolve(essay.href)}>
							<div data-morph="plate-{essaySlug(essay.href)}">
								<Plate name={essay.thumbnail} maelstrom class="post-plate" />
							</div>
							<div class="post-body">
								<h3 data-morph="title-{essaySlug(essay.href)}">{essay.title}</h3>
								<p class="subtitle">{essay.subtitle}</p>
								<p class="blurb">{essay.blurb}</p>
								<span class="more">Read more</span>
							</div>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<section id="benchmarks">
		<div class="wrap">
			<h2 class="label">Benchmarks</h2>
			<ul class="posts">
				<li data-reveal>
					<a class="mirrored" href={resolve('/benchmarks/agent-browsers')}>
						<Plate
							name="fig-bench-automaton-wide"
							maelstrom
							interactive={false}
							class="post-plate"
						/>
						<div class="post-body">
							<h3>Best Browsers for AI Agents</h3>
							<p class="subtitle">{agentBrowsersCopy.hero.summary}</p>
							<p class="blurb">
								18 browsers, 33 MCP and CLI drivers, and 15 model setups tested on macOS for speed, RAM,
								token cost, 1Password autofill, and security.
							</p>
							<span class="more">Read more</span>
						</div>
					</a>
				</li>
			</ul>
		</div>
	</section>

	<section id="contact" data-force-dark>
		<div class="wrap">
			<h2 class="label">Links</h2>
			<ul class="links">
				<li>
					<a href={site.author.profiles.github} rel="me noopener noreferrer" target="_blank" translate="no">
						<svg class="link-icon" viewBox="0 0 16 16" aria-hidden="true">
							<path
								fill="currentColor"
								d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
							/>
						</svg>
						GitHub
					</a>
				</li>
				<li>
					<a
						href={site.author.profiles.linkedin}
						rel="me noopener noreferrer"
						target="_blank"
						translate="no"
					>
						<svg class="link-icon" viewBox="0 0 24 24" aria-hidden="true">
							<path
								fill="currentColor"
								d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"
							/>
						</svg>
						LinkedIn
					</a>
				</li>
				<li>
					<a
						class="ita"
						href={site.author.worksFor.url}
						rel="noopener noreferrer"
						target="_blank"
						translate="no"
					>
						<img class="ita-mark" src="/itarchitects-mark.png" alt="" width="192" height="192" />
						<span
							><span class="ita-strong">IT</span><span class="ita-muted">architects</span></span
						>
					</a>
				</li>
			</ul>
		</div>
	</section>
</main>

<footer>
	<div class="wrap">
		<nav class="footer-links" aria-label="Footer">
			<div class="footer-group" role="group" aria-labelledby="footer-experiments">
				<span class="footer-label" id="footer-experiments">Experiments</span>
				<a class="middle" href={resolve(observatoryLink.href)}>{observatoryLink.title}</a>
				<a class="middle" href={resolve('/game-of-life')}>The Game of Life</a>
			</div>
			<div class="footer-group" role="group" aria-labelledby="footer-blog">
				<span class="footer-label" id="footer-blog">Blog</span>
				{#each essays as essay (essay.href)}
					<a class="middle" href={resolve(essay.href)}>{essay.title}</a>
				{/each}
			</div>
			<div class="footer-group" role="group" aria-labelledby="footer-benchmarks">
				<span class="footer-label" id="footer-benchmarks">Benchmarks</span>
				<a class="middle" href={resolve('/benchmarks/agent-browsers')}>Best Browsers for AI Agents</a>
			</div>
		</nav>
	</div>
	<div class="wordmark" aria-hidden="true" data-dock-clear translate="no">Mark Longden</div>
</footer>

<style>
	.hero {
		--hero-gutter: 40px;
		--hero-column: 100%;
		--hero-ground: transparent;
		--hero-panel: #100e0b;
		--hero-title: #f2ebdc;
		--hero-muted: rgb(242 235 220 / 72%);
		--hero-gold: #c7a65c;
		--hero-hairline: rgb(199 166 92 / 35%);
		--hero-hairline-soft: rgb(199 166 92 / 28%);
		--hero-rule: rgb(199 166 92 / 50%);
		--hero-left-scrim: none;
		--hero-right-scrim: none;
		--hero-stack-scrim: none;

		position: relative;
		z-index: 1;
		height: 100vh;
		height: 100svh;
		overflow: hidden;
		background: var(--hero-ground);
	}

	:global(:root[data-theme='light']) .hero {
		--hero-ground: var(--bg);
		--hero-panel: var(--surface);
		--hero-title: var(--fg-strong);
		--hero-muted: var(--fg-strong);
		--hero-gold: var(--accent-strong);
		--hero-hairline: color-mix(in srgb, var(--accent-strong) 35%, transparent);
		--hero-hairline-soft: color-mix(in srgb, var(--accent-strong) 28%, transparent);
		--hero-rule: color-mix(in srgb, var(--accent-strong) 50%, transparent);
		--hero-left-scrim: linear-gradient(
			90deg,
			color-mix(in srgb, var(--bg) 72%, transparent) 0%,
			color-mix(in srgb, var(--bg) 58%, transparent) 100%
		);
		--hero-right-scrim: linear-gradient(
			90deg,
			color-mix(in srgb, var(--bg) 62%, transparent) 0%,
			color-mix(in srgb, var(--bg) 50%, transparent) 46%,
			color-mix(in srgb, var(--bg) 12%, transparent) 100%
		);
		--hero-stack-scrim: linear-gradient(
			180deg,
			color-mix(in srgb, var(--bg) 34%, transparent) 0%,
			color-mix(in srgb, var(--bg) 56%, transparent) 40%,
			color-mix(in srgb, var(--bg) 88%, transparent) 100%
		);
	}

	:global(:root[data-theme='light']) :is(.hero-eyebrow, .hero-title, .hero-strapline, .scroll-cue-label) {
		font-weight: 500;
	}

	.hero-split {
		position: relative;
		z-index: 1;
		width: 100%;
		height: 100%;
		display: flex;
	}

	.hero-portrait-column {
		position: relative;
		flex: 0 0 var(--hero-column);
		width: var(--hero-column);
		display: flex;
		flex-direction: column;
		justify-content: center;
		container-type: inline-size;
		transform: translate3d(0, calc(var(--hero-p, 0) * -40px), 0);
		opacity: calc(1 - var(--hero-p, 0) * 0.45);
		will-change: transform, opacity;
	}

	.hero-left-scrim,
	.hero-right-scrim {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.hero-left-scrim {
		background: var(--hero-left-scrim);
	}

	.portrait-band {
		position: relative;
		flex: 0 1 auto;
		width: auto;
		margin-left: var(--hero-gutter);
		height: 44%;
		min-height: 220px;
		overflow: hidden;
		background: var(--hero-panel);
	}

	.portrait-dots,
	.portrait-fade,
	.portrait-bloom,
	.portrait-edge {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.portrait-dots {
		background-image: radial-gradient(
			circle at 50% 50%,
			rgb(6 5 4 / 28%) 38%,
			rgb(6 5 4 / 0%) 44%
		);
		background-size: 3px 3px;
	}

	.portrait-fade {
		background: linear-gradient(
			180deg,
			rgb(11 10 9 / 30%) 0%,
			rgb(11 10 9 / 0%) 40%,
			rgb(11 10 9 / 45%) 100%
		);
	}

	.portrait-bloom {
		background: radial-gradient(
			120% 90% at 30% 30%,
			rgb(199 166 92 / 18%) 0%,
			rgb(199 166 92 / 0%) 60%
		);
	}

	.portrait-edge {
		border: 1px solid var(--hero-hairline-soft);
	}

	.hero-divider {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		width: 1px;
		background: var(--hero-hairline);
	}

	:global(:root[data-theme='light']) .portrait-dots {
		background-image: radial-gradient(
			circle at 50% 50%,
			color-mix(in srgb, var(--accent-strong) 12%, transparent) 38%,
			transparent 44%
		);
	}

	:global(:root[data-theme='light']) .portrait-fade {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--bg) 26%, transparent) 0%,
			transparent 40%,
			color-mix(in srgb, var(--bg) 48%, transparent) 100%
		);
	}

	:global(:root[data-theme='light']) .portrait-bloom {
		background: radial-gradient(
			120% 90% at 30% 30%,
			color-mix(in srgb, var(--accent) 8%, transparent) 0%,
			transparent 60%
		);
	}

	.hero-copy-column {
		position: relative;
		flex: 1 1 auto;
		min-width: 0;
	}

	.hero-right-scrim {
		background: var(--hero-right-scrim);
	}

	.hero-content {
		position: relative;
		flex: 0 0 auto;
		padding: 46px var(--hero-gutter) 0;
	}

	.hero-eyebrow {
		margin: 0 0 34px;
		font-family: var(--mono);
		font-weight: 400;
		font-size: 12px;
		line-height: 1.4;
		letter-spacing: calc(0.3em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--hero-gold);
	}

	.hero-title {
		margin: 0;
		font-family: var(--display);
		font-weight: 300;
		font-size: min(17cqw, 100px);
		line-height: 0.9;
		letter-spacing: 0.01em;
		text-transform: uppercase;
		color: var(--hero-title);
	}

	.hero-rule {
		width: 88px;
		height: 1px;
		margin: 44px 0 26px;
		background: var(--hero-rule);
	}

	.hero-strapline {
		margin: 0;
		font-family: var(--display);
		font-style: italic;
		font-weight: 300;
		font-size: 30px;
		line-height: 1.2;
		color: var(--hero-muted);
	}

	.scroll-cue {
		position: absolute;
		z-index: 2;
		right: calc(100% - var(--hero-column) + var(--hero-gutter));
		bottom: 1.75rem;
		display: inline-flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.55rem;
		min-width: 44px;
		padding: 0.45rem 0 0.25rem;
		text-decoration: none;
		color: var(--hero-gold);
		opacity: calc(1 - min(1, var(--hero-p, 0) * 5));
		transition: color 200ms ease;
	}

	.scroll-cue::before {
		content: '';
		position: absolute;
		inset: -6px -12px;
		z-index: -1;
		background: none;
		pointer-events: none;
	}

	:global(:root[data-theme='light']) .scroll-cue::before {
		background: radial-gradient(
			ellipse at center,
			color-mix(in srgb, var(--bg) 82%, transparent) 0%,
			transparent 72%
		);
	}

	.scroll-cue-label {
		margin-right: calc(-0.26em * var(--tracking-scale));
		font-family: var(--mono);
		font-size: 0.72rem;
		line-height: 1;
		letter-spacing: calc(0.26em * var(--tracking-scale));
		text-transform: uppercase;
		color: inherit;
	}

	.scroll-cue-stem {
		position: relative;
		display: block;
		width: 1px;
		height: 2.75rem;
		background: linear-gradient(to bottom, transparent, currentColor);
	}

	.scroll-cue-stem span {
		position: absolute;
		bottom: 0;
		left: -2px;
		width: 5px;
		height: 5px;
		background: currentColor;
		animation: scroll-cue-pulse 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
	}

	.scroll-cue:hover,
	.scroll-cue:focus-visible {
		color: var(--hero-title);
	}

	@keyframes scroll-cue-pulse {
		0%,
		100% {
			transform: translateY(0);
			opacity: 1;
		}
		55% {
			transform: translateY(-10px);
			opacity: 0.45;
		}
	}

	.intro .portrait-band,
	.intro .hero-content > *,
	.intro .scroll-cue {
		animation: glitch-in 900ms var(--ease-out) calc(var(--intro-wait) + var(--intro-order, 0) * 60ms) backwards;
	}

	.intro .hero-eyebrow {
		--intro-order: 1;
	}

	.intro .hero-title {
		--intro-order: 2;
	}

	.intro .hero-rule {
		--intro-order: 3;
	}

	.intro .hero-strapline {
		--intro-order: 4;
	}

	.intro .scroll-cue {
		--intro-order: 5;
	}

	@keyframes glitch-in {
		0% {
			opacity: 0;
			translate: -22px 0;
			clip-path: inset(6% -40px 72% -40px);
			text-shadow:
				-14px 0 color-mix(in srgb, var(--accent) 70%, transparent),
				14px 0 color-mix(in srgb, var(--accent-soft) 55%, transparent);
		}
		20% {
			opacity: 0.55;
			translate: 14px 0;
			clip-path: inset(48% -40px 14% -40px);
			text-shadow:
				-10px 0 color-mix(in srgb, var(--accent) 60%, transparent),
				10px 0 color-mix(in srgb, var(--accent-soft) 45%, transparent);
		}
		42% {
			opacity: 0.8;
			translate: -8px 0;
			clip-path: inset(12% -40px 30% -40px);
			text-shadow:
				-6px 0 color-mix(in srgb, var(--accent) 45%, transparent),
				6px 0 color-mix(in srgb, var(--accent-soft) 35%, transparent);
		}
		66% {
			translate: 3px 0;
			clip-path: inset(-20% -40px -20% -40px);
			text-shadow:
				-2px 0 color-mix(in srgb, var(--accent) 30%, transparent),
				2px 0 color-mix(in srgb, var(--accent-soft) 22%, transparent);
		}
		100% {
			clip-path: inset(-20% -40px -20% -40px);
		}
	}

	@media screen and (prefers-reduced-motion: no-preference) {
		[data-reveal] {
			opacity: calc(0.72 + 0.28 * var(--reveal, 1));
			transform: translateY(calc((1 - var(--reveal, 1)) * 22px));
		}

		@supports (animation-timeline: view(block 62% 4%)) and (animation-range-end: exit-crossing 0%) {
			[data-reveal] {
				animation: reveal auto cubic-bezier(0.3333, 1, 0.6667, 1) both;
				animation-timeline: view(block 62% 4%);
				animation-range: cover 0% exit-crossing 0%;
			}
		}
	}

	@keyframes reveal {
		from {
			opacity: 0.72;
			transform: translateY(22px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.wrap {
		max-width: 64rem;
		margin: 0 auto;
		padding: 0 1.5rem;
	}

	main,
	footer {
		position: relative;
		z-index: 1;
	}

	section {
		padding: 7rem 0;
		border-bottom: 1px solid var(--border);
		background: transparent;
	}

	:global(:root[data-theme='light']) section:not(.invert):not([data-force-dark]),
	:global(:root[data-theme='light']) footer {
		background: var(--bg);
	}

	:global(:root:not([data-theme='light'])) footer {
		background: transparent;
	}

	section.invert {
		background: var(--bg);
		color: var(--fg);
		border-bottom-color: var(--border);
	}

	:global(:root[data-theme='light']) section.invert,
	section[data-force-dark] {
		background: transparent;
		color: var(--fg);
		border-bottom-color: var(--border);
	}

	.label {
		display: inline-block;
		font-family: var(--mono);
		font-weight: 400;
		font-size: 0.75rem;
		letter-spacing: calc(0.28em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--accent);
		border: 1px solid var(--accent-soft);
		padding: 0.5rem 0.9rem 0.5rem 1.05rem;
		margin-bottom: 3rem;
	}

	.skill-groups {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 3.5rem 3rem;
	}

	.skill-group :global(.group-plate) {
		width: 100%;
		margin-bottom: 1.4rem;
	}

	@media (min-width: 1024px) {
		.skill-group :global(.group-plate--tessellation) {
			background-position: calc(50% - 1.5rem) center;
			background-repeat: no-repeat;
		}
	}

	.skill-group :global(.group-plate--mobius) {
		background-size: 135%;
	}

	.skill-group h3 {
		font-family: var(--display);
		font-weight: 300;
		font-size: 1.9rem;
		line-height: 1;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		color: var(--fg-strong);
		margin-bottom: 1rem;
	}

	.skill-list {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		row-gap: 0.45rem;
		column-gap: 0.65rem;
		padding-top: 0.95rem;
		border-top: 1px solid var(--border);
	}

	.skill-list li {
		display: inline-flex;
		align-items: baseline;
		gap: 0.65rem;
		font-family: var(--mono);
		font-size: 0.78rem;
		line-height: 1.5;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--fg);
	}

	.skill-list li + li::before {
		content: '\00B7';
		color: var(--accent-soft);
	}

	.posts,
	.links {
		list-style: none;
	}

	.posts a {
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
		gap: 3rem;
		align-items: center;
		text-decoration: none;
		color: inherit;
		padding: 2rem 1.5rem;
		margin: 0 -1.5rem;
	}

	@media (min-width: 1024px) {
		.posts .mirrored {
			grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
		}

		.posts .mirrored .post-body {
			order: -1;
		}
	}

	.posts h3 {
		font-family: var(--display);
		font-weight: 300;
		font-size: clamp(2rem, 4.5vw, 3rem);
		line-height: 1;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		color: var(--fg-strong);
		width: fit-content;
	}

	.subtitle {
		font-family: var(--display);
		font-style: italic;
		font-size: 1.25rem;
		color: var(--accent-strong);
		margin-top: 0.5rem;
	}

	.blurb {
		margin-top: 1.1rem;
		font-size: 1rem;
		line-height: 1.7;
		color: var(--fg-muted);
	}

	.more {
		display: inline-block;
		align-self: flex-start;
		margin-top: 1.4rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: calc(0.22em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--accent);
		border-bottom: 1px solid var(--accent-soft);
		padding-bottom: 0.3rem;
	}
	.posts a:hover .more,
	.posts a:focus-visible .more {
		color: var(--accent-strong);
		border-bottom-color: var(--accent-strong);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 2.5rem;
	}
	.links a {
		display: inline-flex;
		align-items: center;
		gap: 0.9rem;
		color: var(--fg);
		text-decoration: none;
		font-family: var(--mono);
		font-size: 1.4rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		border-bottom: 1px solid var(--border);
		padding-bottom: 0.4rem;
		transition:
			color 200ms ease,
			border-color 200ms ease;
	}
	.links a:hover,
	.links a:focus-visible {
		color: var(--accent-strong);
		border-bottom-color: var(--accent-strong);
	}

	.link-icon {
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
	}

	.ita-mark {
		display: block;
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
		border-radius: 2px;
	}
	.links a.ita {
		text-transform: none;
	}
	.ita-strong,
	.ita-muted {
		transition: color 200ms ease;
	}
	.ita-strong {
		color: var(--ita-strong);
	}
	.ita-muted {
		color: var(--ita-muted);
	}
	.ita:hover .ita-strong,
	.ita:focus-visible .ita-strong {
		color: var(--ita-muted);
	}
	.ita:hover .ita-muted,
	.ita:focus-visible .ita-muted {
		color: var(--ita-strong);
	}

	footer {
		padding-top: 4rem;
		overflow: hidden;
		container-type: inline-size;
	}

	.footer-links {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0;
		margin-block: -0.45rem;
	}

	.footer-group {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	.footer-group + .footer-group {
		padding-top: 1.75rem;
	}

	.footer-label {
		padding-block: 0.45rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: calc(0.24em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.middle {
		display: inline-block;
		padding-block: 0.45rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: calc(0.24em * var(--tracking-scale));
		text-transform: uppercase;
		text-decoration: none;
		color: var(--accent);
		transition: color 200ms ease;
	}

	:global(:root:is(:lang(zh), :lang(ja), :lang(ko))) .skill-group h3,
	:global(:root:is(:lang(zh), :lang(ja), :lang(ko))) .posts h3 {
		line-height: 1.24;
	}

	.middle:hover,
	.middle:focus-visible {
		color: var(--accent-strong);
	}

	:global(:root[data-theme='light']) .middle {
		color: var(--fg-strong);
	}

	:global(:root[data-theme='light']) .middle:hover,
	:global(:root[data-theme='light']) .middle:focus-visible {
		color: var(--fg);
	}

	.wordmark {
		--gutter: 0px;

		margin-top: 3rem;
		padding-inline: var(--gutter);
		font-family: var(--display);
		font-weight: 300;
		font-size: calc((100cqw - var(--gutter) * 2) / 8);
		line-height: 0.8;
		letter-spacing: 0.01em;
		text-transform: uppercase;
		white-space: nowrap;
		text-align: center;
		color: var(--accent-soft);
		user-select: none;
		pointer-events: none;
		margin-bottom: -0.067em;
	}

	@media (min-width: 1024px) {
		.hero {
			--hero-column: clamp(300px, 38svh, 400px);
			min-height: 520px;
		}

		.hero-split {
			justify-content: center;
			padding-bottom: max(150px, 25svh);
			background: var(--hero-right-scrim);
		}

		.hero-portrait-column {
			display: grid;
			grid-template-columns: repeat(2, var(--hero-column));
			gap: clamp(40px, 4vw, 64px);
			align-items: center;
			flex-basis: auto;
			width: auto;
			container-type: normal;
		}

		.hero-left-scrim,
		.hero-divider,
		.hero-copy-column {
			display: none;
		}

		.portrait-band {
			margin: 0;
			height: auto;
			aspect-ratio: 1;
			width: 100%;
		}

		.hero-content {
			container-type: inline-size;
			padding: 0;
		}

		.hero-title {
			font-size: 19cqw;
		}

		.hero-rule {
			margin: 8cqw 0 12cqw;
		}

		.scroll-cue {
			right: 50%;
			transform: translateX(50%);
			align-items: center;
			bottom: max(68px, 17svh);
		}
	}

	@media (max-width: 1023px) {
		.hero {
			height: auto;
			min-height: 100vh;
			min-height: 100svh;
		}

		.hero-split {
			min-height: 100vh;
			min-height: 100svh;
			flex-direction: column;
		}

		.hero-portrait-column {
			flex: 1 1 auto;
			width: 100%;
			justify-content: flex-end;
		}

		.hero-left-scrim {
			background: var(--hero-stack-scrim);
		}

		.portrait-band {
			flex: 0 0 auto;
			margin-right: var(--hero-gutter);
			height: auto;
			min-height: 0;
			aspect-ratio: 4 / 5;
			max-height: 42svh;
		}

		.hero-divider {
			display: none;
		}

		.hero-copy-column {
			display: none;
		}

		.hero-content {
			width: 100%;
			padding: 40px var(--hero-gutter) 92px;
		}

		.hero-eyebrow {
			margin-bottom: 28px;
		}

		.hero-title {
			font-size: min(17cqw, 88px);
		}

		.hero-rule {
			margin: 34px 0 22px;
		}

		.skill-groups {
			grid-template-columns: minmax(0, 1fr);
			gap: 3rem;
		}

		.posts a {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.75rem;
		}
	}

	@media (max-width: 700px) {
		.hero {
			--hero-gutter: 24px;
		}

		.wordmark {
			--gutter: 20px;
			padding-bottom: 10px;
		}

		.portrait-band {
			align-self: flex-start;
			width: calc((100% - var(--hero-gutter) * 2) / 2);
			margin-right: 0;
		}

		.hero-content {
			padding-top: 36px;
			padding-bottom: 108px;
		}

		.hero-eyebrow {
			font-size: 11.5px;
			letter-spacing: calc(0.2em * var(--tracking-scale));
		}

		.hero-rule {
			margin-top: 28px;
		}

		.hero-strapline {
			font-size: 26px;
		}

		.scroll-cue {
			display: none;
		}

		section {
			padding: 4.5rem 0;
		}

		.label {
			margin-bottom: 2.25rem;
		}

		.posts a {
			padding: 1.25rem;
			margin: 0 -1.25rem;
		}
	}

	@media (min-width: 701px) and (max-width: 1023px) {
		.portrait-band {
			max-height: 48svh;
			max-width: calc(48svh * 4 / 5);
		}
	}

	@media (max-width: 1023px) and (orientation: landscape) and (max-height: 600px) {
		.hero-split {
			flex-direction: row;
		}

		.hero-portrait-column {
			flex: 0 0 clamp(280px, 46vw, 420px);
			width: clamp(280px, 46vw, 420px);
			justify-content: center;
		}

		.hero-left-scrim {
			right: auto;
			width: clamp(280px, 46vw, 420px);
			background: var(--hero-left-scrim);
		}

		.portrait-band {
			align-self: stretch;
			width: auto;
			margin-right: 0;
			aspect-ratio: auto;
			max-height: none;
			height: 38svh;
		}

		.hero-copy-column {
			display: block;
		}

		.hero-content {
			padding-top: 24px;
			padding-bottom: 0;
		}

		.hero-eyebrow {
			margin-bottom: 16px;
		}

		.hero-title {
			font-size: min(17cqw, 56px);
		}

		.hero-rule {
			margin: 20px 0 14px;
		}

		.hero-strapline {
			font-size: 22px;
		}

		.scroll-cue {
			display: none;
		}
	}
</style>
