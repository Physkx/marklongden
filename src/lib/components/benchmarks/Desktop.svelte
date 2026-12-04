<script lang="ts">
	import { desktopReadiness } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import StageSection from './StageSection.svelte';
	import { optionalNum } from './format.js';
	import { labels } from './labels.js';

	const l = labels.desktop;
	const h = l.headers;
</script>

<StageSection id="desktop-readiness" copy={agentBrowsersCopy.stages.desktop} status={desktopReadiness.status}>
	<div class="card">
		<DataTable caption={l.table}>
			<thead>
				<tr>
					<th scope="col">{h.tool}</th>
					<th scope="col" class="num">{h.version}</th>
					<th scope="col">{h.status}</th>
					<th scope="col" class="num">{h.tree}</th>
					<th scope="col" class="num">{h.screenshot}</th>
				</tr>
			</thead>
			<tbody>
				{#each desktopReadiness.tools as row (row.id)}
					<tr>
						<th scope="row">{row.name}</th>
						<td class="num">{row.version ?? labels.values.notAvailable}</td>
						<td>{l.status[row.status]}</td>
						<td class="num">{optionalNum(row.treeS, 2)}</td>
						<td class="num">{optionalNum(row.screenshotS, 2)}</td>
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
</style>
