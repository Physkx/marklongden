<script lang="ts">
	import {
		browsers,
		stage0,
		stage1,
		stage2b,
		stage4,
		type BrowserId,
		type Fraction,
		type Stage1Overview,
		type Stage2bBrowserRow
	} from '#lib/content/benchmarks/agent-browsers.js';
	import { stage3b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import { accent, browserFill, browserName, driverFill, fraction, muted, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.summary;
	const h = l.headers;
	const na = labels.values.notAvailable;
	const combined = stage2b.browserTables.find((table) => table.id === 'combined') ?? stage2b.browserTables[0];
	const stage4Names = new Map<string, string>(stage4.browsers.map((browser) => [browser.id, browser.name]));
	const driverNames = new Map<string, string>(stage4.drivers.map((driver) => [driver.id, driver.name]));
	const nameOf = (id: string): string => stage4Names.get(id) ?? browserName(id as BrowserId);

	const better = (current: Fraction | undefined, next: Fraction): Fraction =>
		current && current.passed >= next.passed ? current : next;

	const passResult = (id: BrowserId): { rank: number; result?: Fraction; source?: string } => {
		const model = combined.rows.find((row) => row.browser === id);
		if (model) return { rank: 0, result: model.strict, source: l.groups.model };
		const scripted = stage1.overview.find((row) => row.browser === id);
		if (scripted) return { rank: 1, result: scripted.scored, source: l.groups.scripted };
		const pairs = stage4.scored.filter((pair) => pair.browser === id);
		if (pairs.length) return { rank: 1, result: pairs.map((pair) => pair.strict).reduce(better), source: l.groups.sameMachine };
		const driverRuns = stage3b.rows.filter((row) => row.browser === id);
		if (driverRuns.length) return { rank: 1, result: driverRuns.map((row) => row.passed).reduce(better), source: l.groups.drivers };
		return { rank: 2 };
	};

	const passRows: ChartRow[] = browsers
		.map((browser) => {
			const { rank, result, source } = passResult(browser.id);
			return { browser, rank, result, source, pct: result ? (result.passed / result.total) * 100 : 0 };
		})
		.sort((a, b) => a.rank - b.rank || b.pct - a.pct || a.browser.name.localeCompare(b.browser.name))
		.map(({ browser, rank, result, source, pct }) => ({
			id: browser.id,
			label: rank === 1 ? `${browser.name} ${l.preliminary}` : browser.name,
			value: pct,
			display: result ? `${num(pct, 1)}${labels.units.percent}` : l.notTested,
			fill: result ? browserFill(browser.id) : 'transparent',
			details: source ? [source] : undefined
		}));

	const routeRows: ChartRow[] = [...stage2b.routes]
		.sort((a, b) => a.medianWallS - b.medianWallS)
		.map((route) => ({
			id: route.route,
			label: route.route,
			value: route.medianWallS,
			display: `${num(route.medianWallS, 1)} ${labels.units.seconds}`,
			fill: route.strictPct === 100 ? accent : muted,
			details: [route.modelName]
		}));

	const routeLegend = [
		{ label: labels.legend.allPassed, fill: accent },
		{ label: labels.legend.someMissed, fill: muted }
	];

	const scriptedRows: ChartRow[] = [...stage1.overview]
		.sort((a, b) => a.sumOfTaskMediansS - b.sumOfTaskMediansS)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.sumOfTaskMediansS,
			display: `${num(row.sumOfTaskMediansS, 1)} ${labels.units.seconds}`,
			fill: browserFill(row.browser)
		}));

	const idleRows: ChartRow[] = [...stage0.rows]
		.sort((a, b) => a.idleRssMedianMiB - b.idleRssMedianMiB)
		.map((row) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: row.idleRssMedianMiB,
			display: `${num(row.idleRssMedianMiB)} ${labels.units.mib}`,
			fill: browserFill(row.browser)
		}));

	const fastestPairs = new Map<string, (typeof stage4.scored)[number]>();
	for (const pair of stage4.scored) {
		const best = fastestPairs.get(pair.browser);
		if (!best || pair.medianTaskS < best.medianTaskS) fastestPairs.set(pair.browser, pair);
	}

	const fastestRows: ChartRow[] = [...fastestPairs.values()]
		.sort((a, b) => a.medianTaskS - b.medianTaskS)
		.map((pair) => ({
			id: pair.browser,
			label: nameOf(pair.browser),
			value: pair.medianTaskS,
			display: `${num(pair.medianTaskS, 2)} ${labels.units.seconds}`,
			note: driverNames.get(pair.driver),
			fill: driverFill(pair.driver)
		}));

	const fastestLegend = [...new Set([...fastestPairs.values()].map((pair) => pair.driver))].map((driver) => ({
		label: driverNames.get(driver) ?? driver,
		fill: driverFill(driver)
	}));

	type TableRow = {
		id: string;
		name: string;
		idle?: number;
		scripted?: Stage1Overview;
		model?: Stage2bBrowserRow;
		bestStrict?: Fraction;
		bestCapability?: Fraction;
		fastest?: number;
		coldStart?: number;
	};

	const tableRows: TableRow[] = (() => {
		const rows = new Map<string, TableRow>();
		const row = (id: string): TableRow => {
			let entry = rows.get(id);
			if (!entry) {
				entry = { id, name: nameOf(id) };
				rows.set(id, entry);
			}
			return entry;
		};
		for (const entry of stage0.rows) row(entry.browser).idle = entry.idleRssMedianMiB;
		for (const entry of stage1.overview) row(entry.browser).scripted = entry;
		for (const entry of combined.rows) row(entry.browser).model = entry;
		for (const pair of stage4.scored) {
			const entry = row(pair.browser);
			entry.bestStrict = better(entry.bestStrict, pair.strict);
			entry.bestCapability = better(entry.bestCapability, pair.capability);
			entry.fastest = Math.min(entry.fastest ?? Infinity, pair.medianTaskS);
		}
		for (const entry of stage4.coldStart) row(entry.browser).coldStart = entry.readyMedianMs;
		const modelOrder = combined.rows.map((entry) => entry.browser as string);
		return [...rows.values()].sort((a, b) => {
			const ai = modelOrder.indexOf(a.id);
			const bi = modelOrder.indexOf(b.id);
			if (ai !== -1 || bi !== -1) return (ai === -1 ? Infinity : ai) - (bi === -1 ? Infinity : bi);
			return a.name.localeCompare(b.name);
		});
	})();

	const show = (value: number | undefined, digits = 0): string => (value === undefined ? na : num(value, digits));
</script>

<div class="summary">
	<section class="verdict" aria-labelledby="summary-verdict">
		<h2 class="verdict-title" id="summary-verdict">{l.verdict}</h2>
		<ul>
			{#each agentBrowsersCopy.summary.verdict as line (line.label)}
				<li><a href="#panel-{line.tab}">{line.label}</a> {line.text}</li>
			{/each}
		</ul>
	</section>

	<div class="charts">
		<ChartFigure id="chart-summary-pass" title={l.passChart}>
			<HBarChart rows={passRows} domain={[0, 100]} axisLabel={l.passAxis} title={l.passChart} ticks={5} />
		</ChartFigure>

		<div class="chart-grid">
			<ChartFigure id="chart-summary-routes" title={l.routesChart} legend={routeLegend}>
				<HBarChart rows={routeRows} axisLabel={l.routesAxis} title={l.routesChart} />
			</ChartFigure>
			<ChartFigure id="chart-summary-scripted" title={l.scriptedChart}>
				<HBarChart rows={scriptedRows} domain={[0, 20]} axisLabel={l.scriptedAxis} title={l.scriptedChart} />
			</ChartFigure>
			<ChartFigure id="chart-summary-idle" title={l.idleChart}>
				<HBarChart rows={idleRows} domain={[0, 3000]} axisLabel={l.idleAxis} title={l.idleChart} ticks={3} tickFormat={(v) => num(v)} />
			</ChartFigure>
			<ChartFigure id="chart-summary-fastest" title={l.fastestChart} legend={fastestLegend}>
				<HBarChart rows={fastestRows} domain={[0, 7]} axisLabel={l.fastestAxis} title={l.fastestChart} />
			</ChartFigure>
		</div>
	</div>

	<DataTable caption={l.table}>
		<colgroup span="1"></colgroup>
		<colgroup span="1"></colgroup>
		<colgroup span="3"></colgroup>
		<colgroup span="3"></colgroup>
		<colgroup span="4"></colgroup>
		<thead>
			<tr>
				<th scope="col" rowspan="2">{h.browser}</th>
				<th scope="colgroup" class="group">{l.groups.setup}</th>
				<th scope="colgroup" colspan="3" class="group">{l.groups.scripted}</th>
				<th scope="colgroup" colspan="3" class="group">{l.groups.model}</th>
				<th scope="colgroup" colspan="4" class="group">{l.groups.sameMachine}</th>
			</tr>
			<tr>
				<th scope="col" class="num">{h.idleRam}</th>
				<th scope="col" class="num">{h.scriptedPass}</th>
				<th scope="col" class="num">{h.scriptedTime}</th>
				<th scope="col" class="num">{h.scriptedTokens}</th>
				<th scope="col" class="num">{h.modelStrict}</th>
				<th scope="col" class="num">{h.modelWall}</th>
				<th scope="col" class="num">{h.modelPeak}</th>
				<th scope="col" class="num">{h.bestStrict}</th>
				<th scope="col" class="num">{h.bestCapability}</th>
				<th scope="col" class="num">{h.fastestTask}</th>
				<th scope="col" class="num">{h.coldStart}</th>
			</tr>
		</thead>
		<tbody>
			{#each tableRows as row (row.id)}
				<tr style:--row={browserFill(row.id)}>
					<th scope="row">{row.name}</th>
					<td class="num">{show(row.idle)}</td>
					<td class="num">{row.scripted ? fraction(row.scripted.scored) : na}</td>
					<td class="num">{show(row.scripted?.sumOfTaskMediansS, 1)}</td>
					<td class="num">{show(row.scripted?.tokensPerBattery)}</td>
					<td class="num">{row.model ? fraction(row.model.strict) : na}</td>
					<td class="num">{show(row.model?.medianWallS, 1)}</td>
					<td class="num">{show(row.model?.medianPeakRssMiB)}</td>
					<td class="num">{row.bestStrict ? fraction(row.bestStrict) : na}</td>
					<td class="num">{row.bestCapability ? fraction(row.bestCapability) : na}</td>
					<td class="num">{show(row.fastest, 2)}</td>
					<td class="num">{show(row.coldStart)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
</div>

<style>
	.summary {
		display: grid;
		gap: 2.5rem;
	}

	.verdict {
		max-width: 34rem;
	}

	.summary .verdict h2.verdict-title {
		margin-bottom: 0.5rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.verdict ul {
		display: grid;
		gap: 0.65rem;
		padding-left: 1.1rem;
	}

	.verdict li::marker {
		color: var(--accent);
	}

	.verdict a {
		color: var(--fg-strong);
		font-weight: 500;
	}

	.charts {
		display: grid;
		gap: 1rem;
	}

	.chart-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
		gap: 1rem;
	}

	.summary :global(table) {
		font-size: 0.8rem;
	}

	.summary :global(th),
	.summary :global(td) {
		min-width: 0;
		padding-right: 0.5rem;
	}

	.summary :global(tr > :last-child) {
		padding-right: 0;
	}

	.group {
		text-align: center;
		border-bottom: 1px solid var(--accent);
		color: var(--accent);
	}
</style>
