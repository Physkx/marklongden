<script lang="ts">
	import type { Figure } from './opening-figure.js';
	import MethodDiagram from './MethodDiagram.svelte';
	import OpeningMatrix from './OpeningMatrix.svelte';
	import OpeningPlot from './OpeningPlot.svelte';
	import { labels } from './labels.js';

	let { figure }: { figure: Figure } = $props();
</script>

<figure class="opening">
	<figcaption>
		<span>{figure.title}</span>
		<a href="#{figure.anchor}">
			{figure.id === 'controls' ? 'Method' : labels.opening.details}
			<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4">
				<path d="M8 2v12m-5-5 5 5 5-5" />
			</svg>
		</a>
	</figcaption>
	{#if figure.kind === 'matrix'}
		<OpeningMatrix {figure} />
	{:else if figure.kind === 'plot'}
		<OpeningPlot {figure} />
	{:else if figure.kind === 'method'}
		<MethodDiagram {figure} />
	{:else if figure.kind === 'pair'}
		{@const max = Math.max(...figure.rows.flatMap((row) => [row.a, row.b]))}
		{@const digits = figure.id === 'memory' ? 0 : 1}
		<table class="pairs">
			<thead>
				<tr>
					<th scope="col">Browser</th>
					<th scope="col">{figure.unit}</th>
					<th scope="col" class="first">{figure.first}</th>
					<th scope="col" class="second">{figure.second}</th>
				</tr>
			</thead>
			<tbody>
				{#each figure.rows as row (row.browser)}
					<tr>
						<th scope="row">
							<span class="product">
								<img src="/logos/{row.browser}.webp" alt="" width="23" height="23" />
								{row.name}
							</span>
						</th>
						<td>
							<div class="range" aria-hidden="true" style:--a="{row.a * 100 / max}%" style:--b="{row.b * 100 / max}%"></div>
						</td>
						<td>{row.a.toFixed(digits)}</td>
						<td class="second">{row.b.toFixed(digits)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		{@const cloud = figure.id === 'cloud-apis'}
		{@const max = Math.max(...figure.rows.map((row) => row.seconds))}
		<table class={['times', { cloud }]}>
			<thead>
				<tr>
					<th scope="col">{cloud ? 'Route' : 'Model / agent'}</th>
					<th scope="col">{cloud ? 'Time' : 'Median'}</th>
					<th scope="col">{cloud ? 'Passes' : 'First try'}</th>
					{#if cloud}<th scope="col">USD/100</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each figure.rows as row (row.name)}
					{@const projected = 'projected' in row ? row.projected : null}
					<tr>
						<th scope="row">
							<span>
								{row.name}
								{#if projected}<small>{row.passed} tested</small>{/if}
							</span>
							<span class="bar" style:--width="{row.seconds * 100 / max}%" aria-hidden="true"></span>
						</th>
						<td>{row.seconds.toFixed(1)} s</td>
						<td class="second">
							{projected ?? row.passed}
							{#if projected}<small>Projected</small>{/if}
						</td>
						{#if 'price' in row}<td>{row.price}</td>{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</figure>

<style>
	.opening {
		width: 100%;
		min-width: 0;
		container-type: inline-size;
	}

	figcaption {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		align-items: center;
		margin-bottom: 0.8rem;
		padding-bottom: 0.65rem;
		border-bottom: 1px solid var(--accent-soft);
		font: 600 clamp(1.35rem, 5cqi, 1.75rem)/1.1 var(--display);
		color: var(--fg-strong);
	}

	figcaption a {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		min-height: 2rem;
		color: var(--accent);
		font: 500 0.76rem/1.2 var(--mono);
		text-decoration: none;
	}

	figcaption a:hover {
		text-decoration: underline;
		text-underline-offset: 0.25rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		color: var(--fg);
		font: 0.79rem/1.2 var(--mono);
		text-align: right;
		white-space: nowrap;
	}

	th {
		font-weight: 400;
	}

	thead th {
		font-size: 0.72rem;
		color: var(--fg-muted);
		padding-bottom: 0.35rem;
	}

	th:first-child {
		text-align: left;
		white-space: normal;
	}

	tbody th {
		color: var(--fg-strong);
		font: 1.06rem/1.1 var(--serif);
	}

	td, th:not(:first-child) {
		padding-left: 0.9rem;
	}

	tbody tr {
		border-bottom: 1px solid var(--border);
	}

	.pairs tbody tr {
		height: 2.65rem;
	}

	.product {
		display: flex;
		gap: 0.65rem;
		align-items: center;
	}

	.product img {
		border-radius: 5px;
	}

	.pairs tr > :nth-child(2) {
		width: 100%;
		text-align: left;
	}

	.pairs th:first-child {
		white-space: nowrap;
	}

	.range {
		position: relative;
		height: 2px;
		margin-inline: 5px;
		background: linear-gradient(to right, var(--border) min(var(--a), var(--b)), var(--accent-soft) 0 max(var(--a), var(--b)), var(--border) 0);
	}

	.range::before, .range::after, .first::before, th.second::before {
		display: inline-block;
		content: '';
		width: 0.62rem;
		height: 0.62rem;
		border-radius: 50%;
		background: var(--accent);
	}

	.range::before, .range::after {
		position: absolute;
		left: var(--b);
		top: 50%;
		transform: translate(-50%, -50%);
	}

	.first::before, th.second::before {
		margin-right: 0.32rem;
	}

	.range::before, .first::before {
		left: var(--a);
		border: 2px solid var(--fg);
		background: var(--bg);
	}

	.second {
		color: var(--accent-strong);
	}

	.times tbody th {
		width: 100%;
		padding-block: 0.38rem;
		display: grid;
		align-items: center;
		grid-template-columns: 10rem 1fr;
		gap: 0.5rem;
	}

	.times small {
		display: block;
		margin-top: 0.15rem;
		font: 0.72rem/1.25 var(--mono);
		color: var(--fg-muted);
	}

	.bar {
		display: block;
		height: 0.4rem;
		background: linear-gradient(to right, var(--accent) var(--width), var(--border) 0);
	}

	.cloud tbody th {
		padding-block: 0.65rem;
		grid-template-columns: 1fr;
	}

	@container (width < 29rem) {
		.times tbody th {
			grid-template-columns: 1fr;
			gap: 0.28rem;
		}

		table, thead th {
			font-size: 0.69rem;
		}

		tbody th {
			font-size: 0.97rem;
		}

		td, th:not(:first-child) {
			padding-left: 0.5rem;
		}

		.product {
			gap: 0.35rem;
		}
	}

	@container (width < 20rem) {
		.product img {
			display: none;
		}
	}
</style>
