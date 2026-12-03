<script lang="ts">
	import {
		stage4,
		type Stage4BrowserId,
		type Stage4Diagnostic,
		type Stage4DriverId,
		type Stage4EffFingerprint,
		type Stage4EffSummary
	} from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { browserFill, fraction, num, optionalNum } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage4;
	const h = l.headers;
	const v = labels.values;

	const browserNames = new Map(stage4.browsers.map((browser) => [browser.id, browser.name]));
	const driverNames = new Map(stage4.drivers.map((driver) => [driver.id, driver.name]));
	const browserName = (id: Stage4BrowserId): string => browserNames.get(id) ?? id;
	const driverName = (id: Stage4DriverId): string => driverNames.get(id) ?? id;

	const effText: Record<Stage4EffSummary | Stage4EffFingerprint, string> = {
		strong: v.strong,
		some: v.some,
		no: v.no,
		randomized: v.randomized,
		unique: v.unique,
		'nearly-unique': v.nearlyUnique
	};

	const verdictText: Record<Stage4Diagnostic['browserScanVerdict'], string> = { robot: v.robot };

	const scoredColumns = 8;
</script>

<StageSection id="stage-4" copy={agentBrowsersCopy.stages.stage4} status={stage4.status}>
	<div class="card">
		<DataTable caption={l.scoredTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.core}</th>
					<th scope="col" class="num">{h.strict}</th>
					<th scope="col" class="num">{h.capability}</th>
					<th scope="col" class="num">{h.medianTask}</th>
					<th scope="col" class="num">{h.p90Task}</th>
					<th scope="col" class="num">{h.outputTokens}</th>
					<th scope="col" class="num">{h.toolTokens}</th>
					<th scope="col" class="num">{h.combinedRss}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage4.scored as row (`${row.browser}-${row.driver}`)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="driver">{driverName(row.driver)}</td>
						<td class="num">{fraction(row.core)}</td>
						<td class="num">{fraction(row.strict)}</td>
						<td class="num">{fraction(row.capability)}</td>
						<td class="num">{num(row.medianTaskS, 2)}</td>
						<td class="num">{num(row.p90TaskS, 2)}</td>
						<td class="num">{num(row.medianOutputTokens)}</td>
						<td class="num">{optionalNum(row.toolDefinitionTokens)}</td>
						<td class="num">{num(row.medianCombinedRssMiB)}</td>
					</tr>
				{/each}
				{#each stage4.held as row (`${row.browser}-${row.driver}`)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="driver">{driverName(row.driver)}</td>
						<td colspan={scoredColumns}><StatusChip label={labels.chips.held} reason={row.reason} /></td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>

	<div class="card">
		<DataTable caption={l.coldStartTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.build}</th>
					<th scope="col" class="num">{h.readyMedian}</th>
					<th scope="col" class="num">{h.readyP90}</th>
					<th scope="col" class="num">{h.idleRss}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage4.coldStart as row (row.browser)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td>{row.build}</td>
						<td class="num">{num(row.readyMedianMs)}</td>
						<td class="num">{num(row.readyP90Ms)}</td>
						<td class="num">{num(row.medianIdleRssMiB, 1)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>

	<div class="card">
		<DataTable caption={l.botChecksTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.driver}</th>
					<th scope="col" class="num">{h.recaptcha}</th>
					<th scope="col" class="num">{h.sannysoft}</th>
					<th scope="col">{h.browserScan}</th>
					<th scope="col" class="num">{h.creepLikeHeadless}</th>
					<th scope="col" class="num">{h.creepHeadless}</th>
					<th scope="col" class="num">{h.creepStealth}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage4.diagnostics as row (`${row.browser}-${row.driver}`)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="driver">{driverName(row.driver)}</td>
						<td class="num">{num(row.recaptchaV3Score, 1)}</td>
						<td class="num">{row.sannysoftFailed}/{row.sannysoftWarned}</td>
						<td>{verdictText[row.browserScanVerdict]}</td>
						<td class="num">{row.creepLikeHeadlessPct}</td>
						<td class="num">{row.creepHeadlessPct}</td>
						<td class="num">{row.creepStealthPct}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>

	<div class="card">
		<DataTable caption={l.trackingChecksTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.driver}</th>
					<th scope="col">{h.webrtcPublic}</th>
					<th scope="col" class="num">{h.adBlock}</th>
					<th scope="col">{h.effSummary}</th>
					<th scope="col">{h.effFingerprint}</th>
				</tr>
			</thead>
			<tbody>
				{#each stage4.diagnostics as row (`${row.browser}-${row.driver}`)}
					<tr style:--row={browserFill(row.browser)}>
						<th scope="row">{browserName(row.browser)}</th>
						<td class="driver">{driverName(row.driver)}</td>
						<td>{row.webrtcPublicExposed ? v.yes : v.no}</td>
						<td class="num">{row.adBlock === 'not-found' ? v.notFound : `${row.adBlock.blocked}/${row.adBlock.total}`}</td>
						<td>{row.eff === 'not-found' ? v.notFound : effText[row.eff.summary]}</td>
						<td>{row.eff === 'not-found' ? v.notFound : effText[row.eff.fingerprint]}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>
</StageSection>

<style>
	.card {
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.driver {
		white-space: nowrap;
	}
</style>
