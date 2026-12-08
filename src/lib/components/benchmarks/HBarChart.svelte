<script lang="ts">
	import { Axis, Chart, Grid, Layer, Tooltip } from 'layerchart';
	import type { ChartRow } from './format.js';

	type Props = {
		rows: readonly ChartRow[];
		domain?: [number, number];
		axisLabel: string;
		axisNote?: string;
		title: string;
		mark?: 'bar' | 'dot';
		ticks?: number;
		tickFormat?: (value: number) => string;
	};

	let { rows, domain: domainProp, axisLabel, axisNote, title, mark = 'bar', ticks = 4, tickFormat }: Props = $props();

	const niceCeiling = (value: number): number => {
		const half = 10 ** Math.floor(Math.log10(value)) / 2;
		return Math.ceil(value / half) * half;
	};

	const domain = $derived<[number, number]>(domainProp ?? [0, niceCeiling(Math.max(...rows.map((row) => row.value)))]);

	const ROW = 44;
	const LABEL_SPACE = 20;
	const BAR = 14;
	const AXIS_BAND = 42;
	const CHAR = 7.4;
	const LABEL_CHAR = 7.2;
	const NOTE_CHAR = 6.6;
	const NOTE_GAP = 12;

	const valueSpace = $derived(Math.ceil(Math.max(...rows.map((row) => row.display.length)) * CHAR) + 14);
	const height = $derived(rows.length * ROW + AXIS_BAND + 4);
	const data = $derived([...rows]);

	const format = (value: number) => (tickFormat ? tickFormat(value) : String(value));

	function barPath(x0: number, x1: number, y: number, h: number, roundStart: boolean): string {
		const width = Math.max(0, x1 - x0);
		const r = Math.min(4, h / 2, width / (roundStart ? 2 : 1));
		if (!roundStart) {
			return `M${x0},${y}H${x1 - r}Q${x1},${y} ${x1},${y + r}V${y + h - r}Q${x1},${y + h} ${x1 - r},${y + h}H${x0}Z`;
		}
		return `M${x0 + r},${y}H${x1 - r}Q${x1},${y} ${x1},${y + r}V${y + h - r}Q${x1},${y + h} ${x1 - r},${y + h}H${x0 + r}Q${x0},${y + h} ${x0},${y + h - r}V${y + r}Q${x0},${y} ${x0 + r},${y}Z`;
	}
</script>

<div class="hbar" style:height="{height}px" role="img" aria-label={title}>
	<Chart
		{data}
		x="value"
		y="id"
		yDomain={rows.map((row) => row.id)}
		xDomain={domain}
		valueAxis="x"
		bandPadding={0}
		padding={{ top: 4, right: valueSpace, bottom: AXIS_BAND, left: 0 }}
		tooltipContext={{ mode: 'band' }}
	>
		{#snippet children({ context })}
			{@const notesCollide = rows.some(
				(row) => row.note && row.label.length * LABEL_CHAR + row.note.length * NOTE_CHAR + NOTE_GAP > context.width
			)}
			{@const noteX = notesCollide ? context.width + valueSpace : context.width}
			<Layer type="svg">
				<Grid x={{ class: 'hbar-grid' }} xTicks={ticks} />
				<Axis
					placement="bottom"
					{ticks}
					{format}
					label={axisLabel}
					labelPlacement="start"
					rule={{ class: 'hbar-rule' }}
					tickLength={0}
					classes={{ tickLabel: 'hbar-tick', label: 'hbar-axis-label' }}
					labelProps={{ dy: -6 }}
				/>
				{#if axisNote}
					<text
						class="hbar-axis-note"
						x={context.width + valueSpace}
						y={context.height + AXIS_BAND - 6}
						text-anchor="end">{axisNote}</text
					>
				{/if}
				{#each rows as row (row.id)}
					{@const y0 = context.yScale(row.id) ?? 0}
					{@const barY = y0 + LABEL_SPACE}
					{@const x0 = context.xScale(row.start ?? domain[0])}
					{@const x1 = context.xScale(row.value)}
					{@const active = context.tooltip.data?.id === row.id}
					<g class={['hbar-row', active && 'is-active']}>
						<text class="hbar-label" x={0} y={y0 + 13}>{row.label}</text>
						{#if row.note}
							<text class="hbar-note" x={noteX} y={y0 + 13} text-anchor="end">{row.note}</text>
						{/if}
						{#if mark === 'dot'}
							<line class="hbar-track" x1={0} x2={context.width} y1={barY + BAR / 2} y2={barY + BAR / 2} />
							<circle class="hbar-dot" cx={x1} cy={barY + BAR / 2} r={6} fill={row.fill} />
						{:else}
							<path class="hbar-bar" d={barPath(x0, x1, barY, BAR, row.start !== undefined)} fill={row.fill} />
						{/if}
						<text class="hbar-value" x={x1 + (mark === 'dot' ? 12 : 6)} y={barY + BAR / 2} dominant-baseline="central"
							>{row.display}</text
						>
					</g>
				{/each}
			</Layer>
			<Tooltip.Root variant="none" classes={{ root: 'hbar-tooltip-root' }}>
				{#snippet children({ data: hovered })}
					{@const row = hovered as ChartRow}
					<div class="hbar-tooltip">
						<div class="hbar-tooltip-value">{row.display}</div>
						<div class="hbar-tooltip-label">{row.label}</div>
						{#each row.details ?? [] as detail (detail)}
							<div class="hbar-tooltip-detail">{detail}</div>
						{/each}
					</div>
				{/snippet}
			</Tooltip.Root>
		{/snippet}
	</Chart>
</div>

<style>
	.hbar {
		position: relative;
		width: 100%;
		font-family: var(--mono);
		--color-surface-content: var(--fg);
		--color-surface-100: var(--surface);
	}

	.hbar :global(.hbar-grid) {
		stroke: var(--chart-grid);
		stroke-width: 1;
	}

	.hbar :global(.hbar-rule) {
		stroke: var(--chart-axis);
		stroke-width: 1;
	}

	.hbar :global(.hbar-tick),
	.hbar :global(.hbar-axis-label) {
		fill: var(--fg-muted);
		stroke: none;
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}

	.hbar-axis-note {
		fill: var(--fg-muted);
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.hbar-label {
		fill: var(--fg);
		font-size: 12px;
	}

	.hbar-note {
		fill: var(--fg-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}

	.hbar-value {
		fill: var(--fg);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}

	.hbar-track {
		stroke: var(--chart-grid);
		stroke-width: 1;
	}

	.hbar-dot {
		stroke: var(--surface);
		stroke-width: 2;
	}

	.hbar-row.is-active .hbar-bar,
	.hbar-row.is-active .hbar-dot {
		filter: brightness(1.15);
	}

	.hbar-row.is-active .hbar-label {
		fill: var(--fg-strong);
	}

	.hbar :global(.hbar-tooltip-root) {
		pointer-events: none;
	}

	.hbar-tooltip {
		padding: 0.45rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface-2);
		color: var(--fg);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 1.45;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
		max-width: 18rem;
	}

	.hbar-tooltip-value {
		color: var(--fg-strong);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}

	.hbar-tooltip-label,
	.hbar-tooltip-detail {
		color: var(--fg-muted);
	}
</style>
