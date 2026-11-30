<script lang="ts">
	import { onMount } from 'svelte';
	import { lifeGarden, type GardenController, type GardenStats } from '#lib/attachments/life-garden.svelte.js';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import { PACKETS, type PacketName } from '#lib/life.js';
	import { gameOfLifeSeo } from '#lib/seo.js';

	let generation = $state(0);
	let population = $state(0);
	let running = $state(true);
	let zoom = $state<number | null>(null);
	let tempo = $state(8);
	let idle = $state(false);
	let drawerOpen = $state(false);
	let hintVisible = $state(true);
	let coarsePointer = $state(false);
	let chromeFocused = false;
	let controller: GardenController | null = null;
	let seedButton: HTMLButtonElement | null = null;
	let idleTimer = 0;

	const packets = Object.entries(PACKETS) as [PacketName, (typeof PACKETS)[PacketName]][];

	const onStats = (stats: GardenStats) => {
		generation = stats.generation;
		population = stats.population;
		running = stats.running;
		zoom = stats.zoom ?? null;
	};

	const armIdle = () => {
		idle = false;
		clearTimeout(idleTimer);
		if (coarsePointer || drawerOpen || chromeFocused) return;
		idleTimer = window.setTimeout(() => {
			idle = true;
		}, 3000);
	};

	const dismissHint = () => {
		if (hintVisible) hintVisible = false;
	};

	const onKeydown = (event: KeyboardEvent) => {
		armIdle();
		if (event.code === 'Space' && event.target === document.body) {
			event.preventDefault();
			controller?.toggle();
		}
		if (event.key === 'Escape') closeDrawer();
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
		) {
			return;
		}
		if (event.key === '+' || event.key === '=') {
			event.preventDefault();
			controller?.zoomBy(1.2);
		} else if (event.key === '-') {
			event.preventDefault();
			controller?.zoomBy(1 / 1.2);
		}
	};

	const closeDrawer = () => {
		if (!drawerOpen) return;
		drawerOpen = false;
		seedButton?.focus();
		armIdle();
	};

	const toggleDrawer = () => {
		drawerOpen = !drawerOpen;
		if (!drawerOpen) seedButton?.focus();
		armIdle();
	};

	const sowPacket = (name: PacketName) => {
		controller?.sow(name);
		closeDrawer();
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

<SeoHead seo={gameOfLifeSeo} />

<main class={['life-page', idle && 'idle']}>
	<div
		class="bed"
		aria-hidden="true"
		onpointerdown={dismissHint}
		onwheel={dismissHint}
		{@attach lifeGarden({
			seed: { packet: 'acorn' },
			onStats,
			bind: (next) => (controller = next)
		})}
	></div>
	<header class="strip" onfocusin={onChromeFocusIn} onfocusout={onChromeFocusOut}>
		<div class="lead">
			<h1>Game of Life</h1>
			<dl class="counters" aria-live="off">
				<div>
					<dt>Generation</dt>
					<dd>{generation}</dd>
				</div>
				<div>
					<dt>{zoom != null ? 'World pop' : 'Population'}</dt>
					<dd>{population}</dd>
				</div>
				{#if zoom != null}
					<div>
						<dt>Zoom</dt>
						<dd>{zoom.toFixed(1)}x</dd>
					</div>
				{/if}
			</dl>
		</div>
		<div class="tools">
			<label class="speed">
				Speed
				<input
					type="range"
					min="2"
					max="20"
					step="1"
					bind:value={
						() => tempo,
						(next) => {
							tempo = next;
							controller?.setTempo(next);
						}
					}
					aria-label="Generations per second"
				/>
				<span>{tempo} /s</span>
			</label>
			<div class="row">
				<button type="button" onclick={() => controller?.reset()}>Reset</button>
				<button type="button" onclick={() => controller?.toggle()}>{running ? 'Pause' : 'Play'}</button>
				<div class="drawer-anchor">
					<button
						type="button"
						bind:this={seedButton}
						aria-expanded={drawerOpen}
						aria-controls="seed-drawer"
						onclick={toggleDrawer}
					>
						Seed
					</button>
					<div class={['drawer', drawerOpen && 'open']} id="seed-drawer" inert={!drawerOpen}>
						<div class="seeds">
							{#each packets as [name, packet] (name)}
								<button type="button" onclick={() => sowPacket(name)}>{packet.title}</button>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</header>
	<p class={['hint', !hintVisible && 'is-hidden']}>
		{coarsePointer ? 'Tap or drag to draw' : 'Drag to draw · Scroll to zoom · Space to pause'}
	</p>
</main>

<style>
	.life-page {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: var(--bg);
		color: var(--fg);
	}

	.bed {
		position: absolute;
		inset: 0;
		overflow: hidden;
		cursor: crosshair;
		touch-action: none;
	}

	.strip {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		gap: 1.25rem;
		padding: 0.6rem clamp(16px, 3vw, 40px);
		background: var(--bg);
		border-bottom: 1px solid var(--border);
		opacity: 1;
		transition: opacity 160ms var(--ease-out);
	}

	.life-page.idle .strip {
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
		font-size: 0.72rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.counters dd {
		margin: 0;
		font-family: var(--display);
		font-size: 1.35rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
		color: var(--fg-strong);
	}

	.tools {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 1.25rem;
	}

	.speed {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		gap: 10px;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.speed input[type='range'] {
		appearance: none;
		width: 140px;
		height: 24px;
		background: transparent;
		outline: none;
	}

	.speed input[type='range']::-webkit-slider-runnable-track {
		height: 2px;
		background: var(--accent-soft);
		border-radius: 1px;
	}

	.speed input[type='range']::-moz-range-track {
		height: 2px;
		background: var(--accent-soft);
		border-radius: 1px;
	}

	.speed input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--accent);
		cursor: pointer;
		margin-top: -6px;
	}

	.speed input[type='range']::-moz-range-thumb {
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
		gap: 8px;
		align-items: center;
	}

	.strip button {
		background: transparent;
		color: var(--accent);
		border: 1px solid var(--accent);
		border-radius: 999px;
		padding: 0.5rem 0.9rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			border-color 200ms ease,
			color 200ms ease;
	}

	.hint {
		position: fixed;
		left: 50%;
		bottom: 20px;
		z-index: 2;
		transform: translateX(-50%);
		margin: 0;
		padding: 0.45rem 0.9rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: color-mix(in srgb, var(--surface) 88%, transparent);
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		white-space: nowrap;
		color: var(--fg-muted);
		pointer-events: none;
		opacity: 0.92;
		transition: opacity 400ms var(--ease-out);
	}

	.hint.is-hidden,
	.life-page.idle .hint {
		opacity: 0;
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
		top: calc(100% + 8px);
		right: 0;
		left: auto;
		width: min(320px, calc(100vw - 32px));
		padding: 14px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 4px;
		transform: scale(0.96) translateY(-4px);
		transform-origin: top right;
		opacity: 0;
		pointer-events: none;
		transition:
			transform 140ms var(--ease-out),
			opacity 140ms var(--ease-out);
	}

	.drawer.open {
		transform: none;
		opacity: 1;
		pointer-events: auto;
		transition-duration: 200ms;
	}

	.seeds {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}

	.seeds button {
		text-align: left;
		border-radius: 4px;
		padding: 10px 12px;
		font-family: var(--serif);
		font-size: 0.95rem;
		font-weight: 400;
		letter-spacing: 0;
		text-transform: none;
	}

	@media (max-width: 900px) {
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
		}
	}

	@media (max-width: 640px) {
		.lead,
		.tools {
			flex-wrap: wrap;
		}

		.counters {
			display: none;
		}

		.speed input[type='range'] {
			width: 100px;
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
			padding: 0.65rem 1rem;
		}
	}
</style>
