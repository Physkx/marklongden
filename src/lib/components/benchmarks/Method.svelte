<script lang="ts">
	import { method } from '#lib/content/benchmarks/agent-browsers.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import DataTable from './DataTable.svelte';
	import { labels } from './labels.js';

	const copy = agentBrowsersCopy.method;
	const l = labels.method;
	const tasks = [...method.ordinaryTasks, ...method.extraCoreTasks, ...method.coverageTasks];
</script>

<section class="plain-section" id="method" aria-labelledby="method-heading">
	<h2 id="method-heading">{copy.heading}</h2>
	{#each copy.paragraphs as paragraph (paragraph)}
		<p>{paragraph}</p>
	{/each}
	<details class="card">
		<summary>{l.tasksTable}</summary>
		<DataTable caption={l.tasksTable}>
			<thead>
				<tr>
					<th scope="col">{l.headers.id}</th>
					<th scope="col">{l.headers.name}</th>
					<th scope="col" class="wide">{l.headers.description}</th>
				</tr>
			</thead>
			<tbody>
				{#each tasks as task (task.id)}
					<tr>
						<th scope="row">{task.id}</th>
						<td>{task.name}</td>
						<td>{task.description}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	</details>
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
		max-width: 46rem;
		margin-top: 1.25rem;
	}

	.card {
		margin-top: 2rem;
		padding: 0.9rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	summary {
		cursor: pointer;
		font-family: var(--mono);
		font-size: 0.78rem;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	details[open] summary {
		margin-bottom: 0.75rem;
	}
</style>
