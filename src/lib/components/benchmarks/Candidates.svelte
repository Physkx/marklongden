<script lang="ts">
	import { candidates, stage0 } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import PlainSection from './PlainSection.svelte';
	import { taskText, browserColour, browserName } from './format.js';
	import { labels } from './labels.js';

	const copy = agentBrowsersCopy.candidates;
	const h = labels.candidates.headers;
	const exceptions = new Set(candidates.map((row) => row.browser));
	const measured = [...stage0.rows].sort((a, b) => browserName(a.browser).localeCompare(browserName(b.browser)));
</script>

<PlainSection id="candidates" heading={copy.heading}>
	<ul class="browsers">
		{#each measured as row (row.browser)}
			<li style:--row={browserColour[row.browser]}>
				<span class="name" translate="no">{browserName(row.browser)}{exceptions.has(row.browser) ? '*' : ''}</span>
				<span class="version" translate="no">{row.version}</span>
			</li>
		{/each}
	</ul>

	<Evidence id="candidates-exceptions" summary="Setup exceptions* ({candidates.length})">
		<DataTable caption="Setup exceptions">
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col" class="num">{h.version}</th>
					<th scope="col" class="wide">{h.reason}</th>
				</tr>
			</thead>
			<tbody>
				{#each candidates as row (row.browser)}
					<tr style:--row={browserColour[row.browser]}>
						<th scope="row" translate="no">{browserName(row.browser)}</th>
						<td class="num">{row.version ?? labels.values.notAvailable}</td>
						<td>{taskText(row.reason)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p>{copy.body}</p>
	</Evidence>
</PlainSection>

<style>
	.browsers {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
		gap: 0.5rem;
		padding: 0;
		list-style: none;
	}

	.browsers li {
		display: grid;
		gap: 0.1rem;
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--border);
		border-left: 3px solid var(--row, var(--border-strong));
		border-radius: 4px;
		background: var(--surface);
	}

	.name {
		color: var(--fg-strong);
	}

	.version {
		font: 0.72rem/1.4 var(--mono);
		font-variant-numeric: tabular-nums;
		color: var(--fg-muted);
	}
</style>
