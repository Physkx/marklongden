<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import ContractionField, {
		type ContractionController,
		type ContractionStats
	} from '#lib/components/ContractionField.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import {
		CONTRACTION_MODES,
		DEFAULT_COHESION,
		MAX_COHESION,
		MIN_COHESION,
		type ContractionModeId
	} from '#lib/contraction/wasm.js';
	import { contractionSeo } from '#lib/seo.js';
	import bloodSource from '../../../blood/contraction/contraction.blood?raw';

	function extractSnippet(source: string): string {
		const start = source.indexOf('fn move_contraction(');
		if (start === -1) return source.slice(0, 600);
		const end = source.indexOf('\n@export("contraction_step")', start);
		return (end === -1 ? source.slice(start, start + 600) : source.slice(start, end)).trim();
	}

	const snippet = extractSnippet(bloodSource);
	const countFormat = new Intl.NumberFormat('en-NZ');

	let particles = $state(2048);
	let grains = $state(10240);
	let running = $state(true);
	let backend = $state<'webgpu' | 'webgl2' | null>(null);
	let mode = $state<ContractionModeId>('contraction');
	let cohesion = $state(DEFAULT_COHESION);
	let error = $state<string | null>(null);
	let idle = $state(false);
	let drawerOpen = $state(false);
	let hintVisible = $state(true);
	let coarsePointer = $state(false);
	let chromeFocused = false;
	let controller: ContractionController | null = null;
	let bloodButton: HTMLButtonElement | null = null;
	let idleTimer = 0;

	const onStats = (stats: ContractionStats) => {
		particles = stats.particles;
		grains = stats.grains;
		running = stats.running;
		backend = stats.backend;
		mode = stats.mode;
		error = stats.error;
	};

	const armIdle = () => {
		idle = false;
		clearTimeout(idleTimer);
		if (coarsePointer || drawerOpen || chromeFocused) return;
		idleTimer = window.setTimeout(() => {
			idle = true;
		}, 3600);
	};

	const dismissHint = () => {
		if (hintVisible) hintVisible = false;
	};

	const closeDrawer = () => {
		if (!drawerOpen) return;
		drawerOpen = false;
		bloodButton?.focus();
		armIdle();
	};

	const toggleDrawer = () => {
		drawerOpen = !drawerOpen;
		if (!drawerOpen) bloodButton?.focus();
		armIdle();
	};

	const selectMode = (next: ContractionModeId) => {
		mode = next;
		controller?.setMode(next);
		dismissHint();
		armIdle();
	};

	const onKeydown = (event: KeyboardEvent) => {
		armIdle();
		if (event.key === 'Escape') {
			closeDrawer();
			return;
		}
		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
		) {
			return;
		}
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.code === 'Space' && event.target === document.body) {
			event.preventDefault();
			controller?.toggle();
		} else if (event.key === '1') {
			selectMode('contraction');
		} else if (event.key === '2') {
			selectMode('crossing');
		} else if (event.key === '3') {
			selectMode('spiral');
		} else if (event.key === 'c' || event.key === 'C') {
			controller?.collapse();
			dismissHint();
		} else if (event.key === 'r' || event.key === 'R') {
			controller?.reset();
			dismissHint();
		}
	};

	const onChromeFocusIn = () => {
		chromeFocused = true;
		armIdle();
	};

	const onChromeFocusOut = (event: FocusEvent) => {
		const next = event.relatedTarget;
		if (next instanceof Node && (event.currentTarget as HTMLElement).contains(next)) return;
		chromeFocused = false;
		armIdle();
	};

	onMount(() => {
		coarsePointer = window.matchMedia('(pointer: coarse) and (hover: none)').matches;
		armIdle();
		return () => clearTimeout(idleTimer);
	});
</script>

<svelte:window onpointermove={armIdle} onpointerdown={armIdle} onkeydown={onKeydown} />

<SeoHead seo={contractionSeo} />

<main class={['contraction-page', idle && 'idle']}>
	<ContractionField
		{mode}
		{cohesion}
		{onStats}
		onController={(next) => (controller = next)}
		onInteract={dismissHint}
	/>

	<header class="strip" onfocusin={onChromeFocusIn} onfocusout={onChromeFocusOut}>
		<div class="lead">
			<h1>The Contraction</h1>
			<dl class="counters" aria-live="off">
				<div>
					<dt>Particles</dt>
					<dd translate="no">{countFormat.format(particles)}</dd>
				</div>
				<div>
					<dt>Grains</dt>
					<dd translate="no">{countFormat.format(grains)}</dd>
				</div>
				{#if backend}
					<div>
						<dt>Engine</dt>
						<dd class="engine" translate="no">Blood · {backend === 'webgpu' ? 'WebGPU' : 'WebGL2'}</dd>
					</div>
				{/if}
			</dl>
		</div>

		<div class="tools">
			<div class="modes" role="group" aria-label="Attractor">
				{#each CONTRACTION_MODES as entry (entry.id)}
					<button
						type="button"
						class={['mode-btn', mode === entry.id && 'active']}
						aria-pressed={mode === entry.id}
						onclick={() => selectMode(entry.id)}
					>
						{entry.label}
					</button>
				{/each}
			</div>

			<label class="dial">
				Cohesion
				<input
					type="range"
					min={MIN_COHESION}
					max={MAX_COHESION}
					step="0.05"
					bind:value={
						() => cohesion,
						(next) => {
							cohesion = next;
							controller?.setCohesion(next);
						}
					}
					aria-label="Fluid cohesion"
				/>
				<span translate="no">{cohesion.toFixed(2)}</span>
			</label>

			<div class="row">
				<button type="button" onclick={() => { controller?.collapse(); dismissHint(); }}>Collapse</button>
				<button type="button" onclick={() => { controller?.reset(); dismissHint(); }}>Reset</button>
				<button type="button" onclick={() => controller?.toggle()}>{running ? 'Pause' : 'Play'}</button>
				<div class="drawer-anchor">
					<button
						type="button"
						bind:this={bloodButton}
						aria-expanded={drawerOpen}
						aria-controls="blood-drawer"
						onclick={toggleDrawer}
					>
						Blood
					</button>
					<div class={['drawer', drawerOpen && 'open']} id="blood-drawer" inert={!drawerOpen}>
						<div class="drawer-head">
							<span class="drawer-label" translate="no">blood/contraction/contraction.blood</span>
							<span class="drawer-meta" translate="no">wasm32 · SIMD128</span>
						</div>
						<pre class="code" translate="no"><code>{snippet}</code></pre>
						<div class="drawer-foot">
							<a href={resolve('/blog/programmers-of-the-universe') + '#s16'}>Read Section XVI</a>
							<a href="https://blood-lang.org/" target="_blank" rel="noopener noreferrer" translate="no">blood-lang.org</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	</header>

	{#if error}
		<p class="status-error" role="status">{error}</p>
	{:else}
		<p class={['hint', !hintVisible && 'is-hidden']}>
			{coarsePointer
				? 'Drag to stir \u00b7 Tap to splash \u00b7 Hold to pull'
				: 'Stir \u00b7 Click to splash \u00b7 Hold to pull \u00b7 Double-click to collapse'}
		</p>
	{/if}
</main>

<style>
	.contraction-page {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: var(--bg);
		color: var(--fg);
	}

	.strip {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		gap: 1.15rem;
		padding: 0.6rem clamp(16px, 3vw, 40px);
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		border-bottom: 1px solid var(--border);
		opacity: 1;
		transition: opacity 160ms var(--ease-out);
	}

	.contraction-page.idle .strip {
		opacity: 0;
		pointer-events: none;
		transition-duration: 600ms;
	}

	.lead {
		display: contents;
	}

	h1 {
		margin: 0;
		flex-shrink: 0;
		font-family: var(--display);
		font-weight: 400;
		font-size: 1.5rem;
		line-height: 1.1;
		white-space: nowrap;
		color: var(--fg-strong);
	}

	.counters {
		display: flex;
		gap: 1.1rem;
		margin: 0 0 0 auto;
		text-align: right;
	}

	.counters dt {
		margin: 0;
		font-family: var(--mono);
		font-size: 0.7rem;
		letter-spacing: calc(0.2em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--accent);
	}

	.counters dd {
		margin: 0;
		font-family: var(--display);
		font-size: 1.3rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
		color: var(--fg-strong);
	}

	.counters dd.engine {
		font-family: var(--mono);
		font-size: 0.76rem;
		line-height: 1.65;
		white-space: nowrap;
		color: var(--fg);
	}

	.tools {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 1rem;
	}

	.modes {
		display: inline-flex;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		padding: 2px;
		gap: 2px;
	}

	.strip .mode-btn {
		border: 0;
		padding: 0.36rem 0.72rem;
		color: var(--fg-muted);
	}

	.strip .mode-btn.active {
		background: var(--accent);
		color: var(--bg);
	}

	.strip .mode-btn:hover:not(.active),
	.strip .mode-btn:focus-visible:not(.active) {
		color: var(--fg-strong);
	}

	.dial {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		gap: 8px;
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: calc(0.2em * var(--tracking-scale));
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.dial span {
		min-width: 2.6rem;
		text-align: right;
		font-variant-numeric: tabular-nums;
		color: var(--fg);
	}

	.dial input[type='range'] {
		appearance: none;
		width: 112px;
		height: 24px;
		background: transparent;
		outline: none;
	}

	.dial input[type='range']::-webkit-slider-runnable-track {
		height: 2px;
		background: var(--accent-soft);
		border-radius: 1px;
	}

	.dial input[type='range']::-moz-range-track {
		height: 2px;
		background: var(--accent-soft);
		border-radius: 1px;
	}

	.dial input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--accent);
		cursor: pointer;
		margin-top: -6px;
	}

	.dial input[type='range']::-moz-range-thumb {
		width: 14px;
		height: 14px;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
		cursor: pointer;
	}

	.row {
		display: flex;
		flex-shrink: 0;
		gap: 7px;
		align-items: center;
	}

	.strip button {
		background: transparent;
		color: var(--accent);
		border: 1px solid var(--accent);
		border-radius: 999px;
		padding: 0.45rem 0.85rem;
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: calc(0.2em * var(--tracking-scale));
		text-transform: uppercase;
		cursor: pointer;
		transition:
			border-color 200ms ease,
			color 200ms ease,
			background-color 200ms ease;
	}

	.strip button:hover,
	.strip button:focus-visible {
		border-color: var(--accent-strong);
		color: var(--accent-strong);
	}

	.drawer-anchor {
		position: relative;
	}

	.drawer {
		position: absolute;
		top: calc(100% + 10px);
		right: 0;
		width: min(510px, calc(100vw - 32px));
		padding: 14px 16px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		transform: scale(0.96) translateY(-4px);
		transform-origin: top right;
		opacity: 0;
		pointer-events: none;
		transition:
			transform 160ms var(--ease-out),
			opacity 160ms var(--ease-out);
	}

	.drawer.open {
		transform: none;
		opacity: 1;
		pointer-events: auto;
		transition-duration: 220ms;
	}

	.drawer-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 10px;
		border-bottom: 1px solid var(--border);
		font-family: var(--mono);
		font-size: 0.72rem;
	}

	.drawer-label {
		color: var(--accent);
		letter-spacing: 0.04em;
	}

	.drawer-meta {
		color: var(--fg-muted);
		text-transform: uppercase;
		letter-spacing: calc(0.14em * var(--tracking-scale));
	}

	.code {
		margin: 12px 0;
		padding: 10px 12px;
		overflow-x: auto;
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 2px;
		font-family: var(--mono);
		font-size: 0.76rem;
		line-height: 1.55;
		color: var(--fg-strong);
	}

	.drawer-foot {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding-top: 8px;
		border-top: 1px solid var(--border);
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: calc(0.16em * var(--tracking-scale));
		text-transform: uppercase;
	}

	.drawer-foot a {
		color: var(--accent);
		text-decoration: none;
		border-bottom: 1px solid var(--accent-soft);
		padding-bottom: 2px;
	}

	.drawer-foot a:hover,
	.drawer-foot a:focus-visible {
		color: var(--accent-strong);
		border-bottom-color: var(--accent-strong);
	}

	.hint,
	.status-error {
		position: fixed;
		left: 50%;
		bottom: 76px;
		z-index: 2;
		transform: translateX(-50%);
		max-width: calc(100vw - 2rem);
		margin: 0;
		padding: 0.45rem 0.9rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: color-mix(in srgb, var(--surface) 88%, transparent);
		font-family: var(--mono);
		font-size: 0.74rem;
		letter-spacing: calc(0.14em * var(--tracking-scale));
		text-align: center;
		text-transform: uppercase;
		color: var(--fg-muted);
		pointer-events: none;
		opacity: 0.92;
		transition: opacity 400ms var(--ease-out);
	}

	.status-error {
		color: var(--fg-strong);
		border-color: var(--accent);
	}

	.hint.is-hidden,
	.contraction-page.idle .hint {
		opacity: 0;
	}

	@media (max-width: 1180px) {
		.strip {
			flex-wrap: wrap;
		}

		.lead {
			display: flex;
			flex: 1 1 100%;
			align-items: center;
			gap: 1.25rem;
			min-width: 0;
		}

		.tools {
			flex-basis: 100%;
			flex-wrap: wrap;
		}
	}

	@media (max-width: 640px) {
		.counters {
			display: none;
		}

		.hint {
			border-radius: 10px;
			padding: 0.5rem 0.85rem;
			font-size: 0.68rem;
			line-height: 1.5;
		}

		.dial input[type='range'] {
			width: 84px;
		}

		.drawer-anchor {
			position: static;
		}

		.drawer {
			left: 16px;
			right: 16px;
			width: auto;
			transform-origin: top center;
		}

		.row > button,
		.drawer-anchor > button {
			padding: 0.55rem 0.8rem;
		}
	}
</style>
