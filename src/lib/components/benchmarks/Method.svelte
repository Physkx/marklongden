<script lang="ts">
	import { method } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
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
</script>

<section class="plain-section" id="method" aria-labelledby="method-heading">
	<h2 id="method-heading">{copy.heading}</h2>
	{#each copy.paragraphs as paragraph (paragraph)}
		<p>{paragraph}</p>
	{/each}
	<div class="card">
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
	</div>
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
