<script lang="ts">
	import { candidates } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import { taskText, browserColour, browserName } from './format.js';
	import { labels } from './labels.js';

	const copy = agentBrowsersCopy.candidates;
	const h = labels.candidates.headers;
</script>

<section class="plain-section" id="candidates" aria-labelledby="candidates-heading">
	<h2 id="candidates-heading">{copy.heading}</h2>
	<div class="card">
		<DataTable caption={copy.heading}>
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
						<th scope="row">{browserName(row.browser)}*</th>
						<td class="num">{row.version ?? labels.values.notAvailable}</td>
						<td>{taskText(row.reason)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</div>
	<p>{copy.body}</p>
</section>

<style>
	.plain-section {
		padding-top: 4.5rem;
		scroll-margin-top: 1rem;
	}

	h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
		font-family: var(--display);
		font-weight: 500;
		font-size: clamp(1.7rem, 4vw, 2.35rem);
		line-height: 1.12;
		color: var(--fg-strong);
		text-wrap: balance;
	}

	p {
		margin-top: 1.25rem;
	}

	.card {
		margin-top: 2rem;
		padding: 1.1rem 1.1rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}
</style>
