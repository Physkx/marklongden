<script module lang="ts">
	export type FrontierPoint = { id: string; label: string; x: number; y: number; fill: string; details?: readonly string[] };
</script>

<script lang="ts">
	type Better = 'low' | 'high';

	type Props = {
		points: readonly FrontierPoint[];
		title: string;
		xLabel: string;
		yLabel: string;
		xBetter: Better;
		yBetter: Better;
		xLog?: boolean;
		yLog?: boolean;
		xDomain?: [number, number];
		yDomain?: [number, number];
		xTicks: readonly number[];
		yTicks: readonly number[];
		xFormat?: (value: number) => string;
		yFormat?: (value: number) => string;
		betterLabel: string;
		frontierLabel: string;
		fadedLabel: string;
		height?: number;
	};

	let {
		points,
		title,
		xLabel,
		yLabel,
		xBetter,
		yBetter,
		xLog = false,
		yLog = false,
		xDomain,
		yDomain,
		xTicks,
		yTicks,
		xFormat = String,
		yFormat = String,
		betterLabel,
		frontierLabel,
		fadedLabel,
		height = 440
	}: Props = $props();

	let width = $state(720);

	const PAD = { top: 30, right: 24, bottom: 48, left: 56 };
	const CHAR = 6.9;
	const LABEL_H = 15;
	const R = 6.5;

	const span = (values: number[], log: boolean): [number, number] => {
		const lo = Math.min(...values);
		const hi = Math.max(...values);
		if (log) return [lo / 1.6, hi * 1.6];
		const pad = (hi - lo) * 0.08 || 1;
		return [lo - pad, hi + pad];
	};

	const xd = $derived(xDomain ?? span(points.map((p) => p.x), xLog));
	const yd = $derived(yDomain ?? span(points.map((p) => p.y), yLog));
	const plotW = $derived(Math.max(140, width - PAD.left - PAD.right));
	const plotH = $derived(height - PAD.top - PAD.bottom);

	const t = (value: number, [lo, hi]: [number, number], log: boolean): number =>
		log ? (Math.log(value) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) : (value - lo) / (hi - lo);

	const sx = (x: number): number => PAD.left + t(x, xd, xLog) * plotW;
	const sy = (y: number): number => PAD.top + (yBetter === 'low' ? t(y, yd, yLog) : 1 - t(y, yd, yLog)) * plotH;

	const good = (p: FrontierPoint) => ({ gx: xBetter === 'low' ? -p.x : p.x, gy: yBetter === 'low' ? -p.y : p.y });

	const frontierIds = $derived.by(() => {
		const ids = new Set<string>();
		for (const p of points) {
			const a = good(p);
			const beaten = points.some((q) => {
				if (q === p) return false;
				const b = good(q);
				return b.gx >= a.gx && b.gy >= a.gy && (b.gx > a.gx || b.gy > a.gy);
			});
			if (!beaten) ids.add(p.id);
		}
		return ids;
	});

	const stairs = $derived.by(() => {
		const steps = points.filter((p) => frontierIds.has(p.id)).sort((a, b) => sx(a.x) - sx(b.x));
		const corners: [number, number][] = [];
		steps.forEach((next, i) => {
			if (i > 0) {
				const prev = steps[i - 1];
				const worseX = good(prev).gx < good(next).gx ? prev.x : next.x;
				const worseY = good(prev).gy < good(next).gy ? prev.y : next.y;
				corners.push([sx(worseX), sy(worseY)]);
			}
			corners.push([sx(next.x), sy(next.y)]);
		});
		return corners;
	});

	const frontierPath = $derived(stairs.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(''));

	type Box = { x: number; y: number; w: number; h: number };
	const overlaps = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
	const crossesStairs = (box: Box): boolean =>
		stairs.some(([x1, y1], i) => {
			if (i === 0) return false;
			const [x0, y0] = stairs[i - 1];
			return overlaps(box, { x: Math.min(x0, x1) - 1, y: Math.min(y0, y1) - 1, w: Math.abs(x1 - x0) + 2, h: Math.abs(y1 - y0) + 2 });
		});

	const labelled = $derived.by(() => {
		const dots: Box[] = points.map((p) => ({ x: sx(p.x) - R, y: sy(p.y) - R, w: R * 2, h: R * 2 }));
		const placedBoxes: Box[] = [];
		const order = [...points].sort((a, b) => Number(frontierIds.has(b.id)) - Number(frontierIds.has(a.id)));
		const result = new Map<string, { lx: number; ly: number; anchor: 'start' | 'end'; leader: boolean }>();
		const compact = yLog && width < 530;
		const slowest = Math.max(...points.map((p) => p.y));
		for (const p of order) {
			if (compact && !frontierIds.has(p.id) && p.y !== slowest) continue;
			const cx = sx(p.x);
			const cy = sy(p.y);
			const w = p.label.length * CHAR + 6;
			const candidates: [number, number, boolean][] = [
				[R + 5, 0, false],
				[-(R + 5) - w, 0, false],
				[R + 2, -LABEL_H + 1, false],
				[R + 2, LABEL_H - 1, false],
				[-(R + 2) - w, -LABEL_H + 1, false],
				[-(R + 2) - w, LABEL_H - 1, false]
			];
			for (const dy of [26, -26, 40, -40, 54, -54, 70, -70]) {
				candidates.push([18, dy, true], [-18 - w, dy, true]);
			}
			if (compact) {
				const left = Math.max(PAD.left + 4, Math.min(cx - w / 2, width - PAD.right - w));
				for (const dy of [-26, 26, 44, 72, 100, 128, 156, 184]) candidates.push([left - cx, dy, true]);
			}
			let chosen: [number, number, boolean] | undefined;
			for (const [dx, dy, leader] of candidates) {
				const box: Box = { x: cx + dx, y: cy + dy - LABEL_H / 2, w, h: LABEL_H };
				const inside = box.x >= PAD.left - 40 && box.x + box.w <= width - 2 && box.y >= 2 && box.y + box.h <= PAD.top + plotH;
				if (!inside || (yLog && (box.x < PAD.left || box.y < PAD.top))) continue;
				if (placedBoxes.some((other) => overlaps(box, other))) continue;
				if (crossesStairs(box)) continue;
				if (dots.some((dot, index) => points[index] !== p && overlaps(box, dot))) continue;
				placedBoxes.push(box);
				chosen = [dx, dy, leader];
				break;
			}
			if (yLog && !chosen) continue;
			const [dx, dy, leader] = chosen ?? [R + 5, 0, false];
			result.set(p.id, { lx: dx >= 0 ? cx + dx : cx + dx + w, ly: cy + dy, anchor: dx >= 0 ? 'start' : 'end', leader });
		}
		return result;
	});

	const betterX = $derived(xBetter === 'low' ? PAD.left + 4 : PAD.left + plotW - 4);
	const betterAnchor = $derived(xBetter === 'low' ? 'start' : 'end');
	const betterArrow = $derived(xBetter === 'low' ? '\u2196' : '\u2197');
</script>

<div class="frontier" bind:clientWidth={width}>
	<svg viewBox="0 0 {width} {height}" {height} role="img" aria-label={title}>
		<rect class="plot" x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
		{#each xTicks as tick (tick)}
			<line class="grid" x1={sx(tick)} x2={sx(tick)} y1={PAD.top} y2={PAD.top + plotH} />
			<text class="tick notranslate" x={sx(tick)} y={PAD.top + plotH + 16} text-anchor="middle">{xFormat(tick)}</text>
		{/each}
		{#each yTicks as tick (tick)}
			<line class="grid" x1={PAD.left} x2={PAD.left + plotW} y1={sy(tick)} y2={sy(tick)} />
			<text class="tick notranslate" x={PAD.left - 8} y={sy(tick)} text-anchor="end" dominant-baseline="central">{yFormat(tick)}</text>
		{/each}
		<text class="axis-label" x={PAD.left + plotW / 2} y={height - 8} text-anchor="middle">{xLabel}</text>
		<text class="axis-label" transform="translate(14 {PAD.top + plotH / 2}) rotate(-90)" text-anchor="middle">{yLabel}</text>
		<text class="better" x={betterX} y={PAD.top - 10} text-anchor={betterAnchor}>{betterArrow} {betterLabel}</text>
		<path class="frontier-line" d={frontierPath} />
		{#each points as p (p.id)}
			{@const spot = labelled.get(p.id)}
			{@const onFrontier = frontierIds.has(p.id)}
			<g class={['point', !onFrontier && 'is-faded']}>
				<title>{[`${p.label}`, ...(p.details ?? [])].join('\n')}</title>
				{#if spot?.leader}
					<polyline
						class="leader"
						style:stroke={p.fill}
						points="{sx(p.x)},{sy(p.y)} {spot.anchor === 'start' ? spot.lx - 6 : spot.lx + 6},{spot.ly} {spot.lx},{spot.ly}"
					/>
				{/if}
				{#if onFrontier}
					<circle class="halo" cx={sx(p.x)} cy={sy(p.y)} r={R + 4} />
				{/if}
				<circle class="dot" cx={sx(p.x)} cy={sy(p.y)} r={R} fill={p.fill} />
				{#if spot}
					<text class="point-label notranslate" x={spot.lx} y={spot.ly} text-anchor={spot.anchor} dominant-baseline="central">{p.label}</text>
				{/if}
			</g>
		{/each}
	</svg>
	<ul class="key" aria-hidden="true">
		<li><span class="key-line"></span>{frontierLabel}</li>
		<li class="key-faded">{fadedLabel}</li>
	</ul>
</div>

<style>
	.frontier {
		width: 100%;
		font-family: var(--mono);
	}

	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}

	.plot {
		fill: color-mix(in oklab, var(--surface) 70%, var(--bg));
		stroke: var(--chart-axis);
	}

	.grid {
		stroke: var(--chart-grid);
		stroke-dasharray: 2 4;
	}

	.tick {
		fill: var(--fg-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}

	.axis-label {
		fill: var(--fg-muted);
		font-size: 11px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.better {
		fill: var(--accent);
		font-size: 11px;
		font-weight: 500;
	}

	.frontier-line {
		fill: none;
		stroke: var(--fg-strong);
		stroke-width: 2;
		stroke-linejoin: round;
	}

	.leader {
		fill: none;
		stroke-width: 1.25;
		opacity: 0.75;
	}

	.halo {
		fill: none;
		stroke: var(--fg-strong);
		stroke-width: 1.25;
		stroke-dasharray: 2 2.5;
	}

	.dot {
		stroke: var(--surface);
		stroke-width: 2;
	}

	.point-label {
		fill: var(--fg-strong);
		font-size: 11.5px;
		font-weight: 500;
	}

	.is-faded .dot {
		opacity: 0.5;
	}

	.is-faded .point-label {
		fill: var(--fg-muted);
		font-weight: 400;
	}

	.point:hover .dot {
		opacity: 1;
	}

	.point:hover .point-label {
		fill: var(--accent-strong);
	}

	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.25rem;
		margin-top: 0.6rem;
		padding: 0;
		list-style: none;
		font-size: 0.72rem;
		color: var(--fg-muted);
	}

	.key li {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.key-line {
		width: 1.4rem;
		border-top: 2px solid var(--fg-strong);
	}
</style>
