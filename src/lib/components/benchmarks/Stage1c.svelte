<script lang="ts">
	import { stage1c, type BotValueStatus, type Stage1cRow } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import HBarChart from './HBarChart.svelte';
	import StageSection from './StageSection.svelte';
	import { browserFill, browserName, num, type ChartRow } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage1c;
	const h = l.headers;
	const v = labels.values;

	const statusText: Record<BotValueStatus, string> = {
		'site-unavailable': v.siteUnavailable,
		'not-found': v.notFound
	};

	const verdictText: Record<Stage1cRow['effFingerprint'] | Stage1cRow['effTrackingAds'] | Stage1cRow['effSummary'], string> = {
		blocked: v.blocked,
		allowed: v.allowed,
		randomized: v.randomized,
		unique: v.unique,
		'nearly-unique': v.nearlyUnique,
		strong: v.strong,
		no: v.no
	};

	const isStatus = (value: unknown): value is BotValueStatus => value === 'site-unavailable' || value === 'not-found';

	const show = (value: number | string, digits = 0): string => {
		if (isStatus(value)) return statusText[value];
		return typeof value === 'number' ? num(value, digits) : value;
	};

	const adRows: ChartRow[] = stage1c.rows
		.flatMap((row) => (typeof row.adBlockScorePct === 'number' ? [{ row, score: row.adBlockScorePct }] : []))
		.sort((a, b) => b.score - a.score)
		.map(({ row, score }) => ({
			id: row.browser,
			label: browserName(row.browser),
			value: score,
			display: `${num(score, 1)}${labels.units.percent}`,
			fill: browserFill(row.browser),
			details: [`${h.effSummary}: ${verdictText[row.effSummary]}`]
		}));
</script>

{#snippet table()}
	<DataTable caption={l.botTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col" class="num">{h.recaptcha}</th>
				<th scope="col" class="num">{h.sannysoft}</th>
				<th scope="col">{h.browserScan}</th>
				<th scope="col" class="num">{h.creepLikeHeadless}</th>
				<th scope="col" class="num">{h.creepHeadless}</th>
				<th scope="col" class="num">{h.creepStealth}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage1c.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td class="num">{show(row.recaptchaV3Score, 1)}</td>
					<td class="num">{row.sannysoftFailed}</td>
					<td>{show(row.browserScanVerdict)}</td>
					<td class="num">{row.creepLikeHeadlessPct}</td>
					<td class="num">{row.creepHeadlessPct}</td>
					<td class="num">{row.creepStealthPct}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.trackingTable}>
		<thead>
			<tr>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.webrtcLocal}</th>
				<th scope="col">{h.webrtcPublic}</th>
				<th scope="col" class="num">{h.adBlock}</th>
				<th scope="col">{h.effTrackingAds}</th>
				<th scope="col">{h.effInvisible}</th>
				<th scope="col">{h.effFingerprint}</th>
				<th scope="col">{h.effSummary}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage1c.rows as row (row.browser)}
				<tr style:--row={browserFill(row.browser)}>
					<th scope="row">{browserName(row.browser)}</th>
					<td>{row.webrtcLocalIpKinds === 'none' ? v.none : row.webrtcLocalIpKinds}</td>
					<td>{row.webrtcPublicCandidate ? v.yes : v.no}</td>
					<td class="num">{show(row.adBlockScorePct, 1)}</td>
					<td>{verdictText[row.effTrackingAds]}</td>
					<td>{verdictText[row.effInvisibleTrackers]}</td>
					<td>{verdictText[row.effFingerprint]}</td>
					<td>{verdictText[row.effSummary]}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-1c" copy={agentBrowsersCopy.stages.stage1c} status={stage1c.status}>
	<ChartFigure id="chart-s1c-adblock" title={l.adBlockChart} {table}>
		<HBarChart rows={adRows} domain={[0, 100]} axisLabel={l.adBlockAxis} title={l.adBlockChart} ticks={5} />
	</ChartFigure>
</StageSection>
