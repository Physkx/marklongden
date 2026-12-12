<script lang="ts">
	import type { Figure } from './opening-figure.js';

	let { figure }: { figure: Extract<Figure, { kind: 'plot' }> } = $props();
	let selected = $state<string>();
	const active = $derived(figure.points.find(({ id }) => id === (selected ?? figure.focus)) ?? figure.points[0]);

	function percent(value: number, ticks: readonly number[]) {
		const scale = figure.id === 'drivers' ? Math.log10 : (n: number) => n;
		const start = scale(ticks[0]);
		return 100 * (scale(value) - start) / (scale(ticks[ticks.length - 1]) - start);
	}
</script>

<div class="axes">
	<span>{figure.yLabel}</span>
	<span>{figure.id === 'drivers' ? 'Log scales' : 'Scores out of 100'}</span>
</div>
<div class="plot">
	{#each figure.yTicks as tick (tick)}
		<span class="horizontal" style:top="{percent(tick, figure.yTicks)}%"><span>{tick}</span></span>
	{/each}
	{#each figure.xTicks as tick (tick)}
		<span class="vertical" style:left="{percent(tick, figure.xTicks)}%"><span>{tick >= 1000 ? tick / 1000 + 'k' : tick}</span></span>
	{/each}
	<span
		class="guides"
		style:width="{percent(active.x, figure.xTicks)}%"
		style:top="{percent(active.y, figure.yTicks)}%"
	></span>
	{#each figure.points as point (point.id)}
		<button
			tabindex="-1"
			aria-label={point.name}
			title="{point.name} / {point.value}"
			class={{ active: active.id === point.id }}
			style:left="{percent(point.x, figure.xTicks)}%"
			style:top="{percent(point.y, figure.yTicks)}%"
			onclick={() => selected = point.id}
		>
			{#if figure.id === 'security' && (point.id === 'brave' || point.id === 'helium')}
				<img src="/logos/{point.id}.webp" alt="" width="24" height="24" />
			{/if}
		</button>
	{/each}
</div>
<div class="axis">{figure.xLabel}</div>
<div class="readout">
	<select aria-label={figure.id === 'drivers' ? 'Driver' : 'Browser'} value={active.id} onchange={(event) => selected = event.currentTarget.value}>
		{#each figure.points as point (point.id)}
			<option value={point.id}>{point.name}</option>
		{/each}
	</select>
	<output>{active.value}</output>
</div>

<style>
	.axes, .axis, .plot, output {
		font: 0.72rem/1.2 var(--mono);
		color: var(--fg-muted);
	}

	.axes, .readout {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
	}

	.plot {
		position: relative;
		height: 11rem;
		margin: 1rem 1rem 1.9rem 2rem;
	}

	.horizontal, .vertical {
		position: absolute;
	}

	.horizontal {
		left: 0;
		width: 100%;
		border-top: 1px dashed var(--border-strong);
	}

	.horizontal span {
		position: absolute;
		right: calc(100% + 0.5rem);
		transform: translateY(-50%);
	}

	.vertical {
		top: 0;
		height: 100%;
		border-left: 1px dashed var(--border-strong);
	}

	.vertical span {
		position: absolute;
		top: calc(100% + 0.5rem);
		transform: translateX(-50%);
	}

	.guides {
		position: absolute;
		left: 0;
		bottom: 0;
		border-top: 1px solid var(--accent-soft);
		border-right: 1px solid var(--accent-soft);
	}

	button {
		position: absolute;
		width: 1.5rem;
		height: 1.5rem;
		display: grid;
		place-items: center;
		transform: translate(-50%, -50%);
		background: transparent;
		border: none;
		cursor: pointer;
	}

	button img {
		position: absolute;
		left: calc(100% + 2px);
		width: clamp(18px, 6cqi, 24px);
		height: auto;
	}

	button::before {
		content: '';
		width: 0.7rem;
		height: 0.7rem;
		border: 1px solid var(--bg);
		border-radius: 50%;
		background: var(--fg-muted);
	}

	button:hover::before, .active::before {
		background: var(--accent-strong);
		outline: 1px solid var(--accent);
		outline-offset: 3px;
	}

	.active {
		z-index: 1;
	}

	.active::before {
		width: 0.9rem;
		height: 0.9rem;
		box-shadow: 0 0 0 3px var(--bg);
	}

	.axis {
		text-align: center;
		padding-left: 1rem;
	}

	.readout {
		margin-top: 0.7rem;
		border-top: 1px solid var(--border);
		padding-top: 0.65rem;
	}

	select {
		min-width: 0;
		max-width: 100%;
		color: var(--fg-strong);
		font: 600 1.1rem/1.2 var(--serif);
		background: var(--bg);
		border: none;
		cursor: pointer;
		padding-block: 0.2rem;
	}

	output {
		flex: none;
		color: var(--accent-strong);
		font-size: 0.79rem;
	}

	@container (width < 28rem) {
		.readout {
			align-items: flex-start;
			flex-direction: column;
			gap: 0.12rem;
		}
	}
</style>
