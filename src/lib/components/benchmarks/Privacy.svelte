<script lang="ts">
	import { security } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import Evidence from './Evidence.svelte';
	import Scorecard from './Scorecard.svelte';
	import StageSection from './StageSection.svelte';
	import { browserName } from './format.js';
	import { labels } from './labels.js';

	const l = labels.security;

	const launchTraffic = security.empiricalAudit
		.flatMap((row) =>
			row.launchHosts10s !== null && (row.launchHosts10s >= 10 || row.directBypassEndpoints > 0)
				? [{ ...row, hosts: row.launchHosts10s + row.directBypassEndpoints }]
				: []
		)
		.sort((a, b) => b.hosts - a.hosts);
</script>

<StageSection id="privacy" copy={agentBrowsersCopy.stages.privacy}>
	<dl class="warnings">
		<div>
			<dt>{l.headers.launchHosts}</dt>
			<dd>
				{#each launchTraffic as row (row.browser)}
					<span class="chip" translate="no">{browserName(row.browser)} {row.hosts}</span>
				{/each}
			</dd>
		</div>
	</dl>

	<Evidence id="privacy-scorecard" summary="Privacy scorecard">
		<Scorecard
			id="table-priv-score"
			caption={l.privacyScorecardTable}
			categories={security.privacyCategories}
			rows={security.privacyScorecard}
		/>
	</Evidence>
</StageSection>

<style>
	.warnings div {
		display: grid;
		gap: 0.4rem;
	}

	dt {
		font: 500 0.75rem/1.4 var(--mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.chip {
		padding: 0.1rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface-2);
		font: 0.75rem/1.5 var(--mono);
		font-variant-numeric: tabular-nums;
		color: var(--fg);
		white-space: nowrap;
	}
</style>
