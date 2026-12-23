<script lang="ts">
	import { method } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import PlainSection from './PlainSection.svelte';
	import { coverageTasks, scriptedTasks } from './format.js';
	import { labels } from './labels.js';

	const copy = agentBrowsersCopy.method;
	const l = labels.method;
	const tasks = [
		...scriptedTasks.map((task) => ({ ...task, group: l.groups.core })),
		...coverageTasks.map((task) => ({ ...task, group: l.groups.coverage })),
		...method.signedInTasks.map((task) => ({ ...task, group: l.groups.signedIn })),
		...method.additionTasks.map((task) => ({ ...task, group: l.groups.additions }))
	];
	const facts = [
		{ term: 'Machine', detail: 'Mac mini, Apple M6, 32 GB RAM, macOS' },
		{ term: 'Dates', detail: '30 November to 13 December 2026' },
		{ term: 'Profiles', detail: 'Isolated, shipped defaults, one browser at a time' },
		{ term: 'Core tasks', detail: '1 warm-up + 5 measured runs' },
		{ term: 'Feature checks', detail: '1 warm-up + 3 measured runs' },
		{ term: 'Strict scoring', detail: 'Browser defaults' },
		{ term: 'Capability scoring', detail: 'Location pre-approved, downloaded PDFs read' }
	];
</script>

<PlainSection id="method" heading={copy.heading}>
	<dl class="facts">
		{#each facts as fact (fact.term)}
			<div>
				<dt>{fact.term}</dt>
				<dd>{fact.detail}</dd>
			</div>
		{/each}
	</dl>

	<Evidence id="method-protocol" summary="Run protocol and exceptions">
		{#each copy.paragraphs as paragraph (paragraph)}
			<p>{paragraph}</p>
		{/each}
	</Evidence>

	<Evidence id="method-tasks" summary="{l.tasksTable} ({tasks.length})">
		<DataTable caption={l.tasksTable}>
			<thead>
				<tr>
					<th scope="col">{l.headers.name}</th>
					<th scope="col">{l.headers.group}</th>
					<th scope="col" class="wide">{l.headers.description}</th>
				</tr>
			</thead>
			<tbody>
				{#each tasks as task (task.id)}
					<tr>
						<th scope="row">{task.name}</th>
						<td>{task.group}</td>
						<td>{task.description}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</Evidence>
</PlainSection>

<style>
	.facts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.6rem 1.25rem;
	}

	.facts div {
		display: grid;
		gap: 0.15rem;
		padding-top: 0.55rem;
		border-top: 1px solid var(--border);
	}

	dt {
		font: 500 0.72rem/1.4 var(--mono);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	dd {
		color: var(--fg-strong);
	}
</style>
