<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { settledFootprints, stage0 } from '#lib/content/benchmarks/agent-browsers.js';
	import { signedIn } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
	import Comparison from './Comparison.svelte';
	import { browserName, optionalNum } from './format.js';
	import { labels } from './labels.js';

	const choices = [
		{ id: 'idle', label: '60 s idle' },
		{ id: 'signIn', label: 'Sign-in idle', anchor: 'chart-signed-in-idle-rss' },
		{ id: 'rss', label: '10 s RSS', anchor: 'chart-settled-rss' },
		{ id: 'footprint', label: '10 s footprint', anchor: 'chart-settled-footprint' }
	] as const;
	type Metric = (typeof choices)[number]['id'];
	type Column = Metric | 'name';

	const rows = stage0.rows.map((row) => {
		const settled = settledFootprints.rows.find((item) => item.browser === row.browser);
		return {
			id: row.browser,
			name: browserName(row.browser),
			idle: row.idleRssMedianMiB,
			signIn: signedIn.rows.find((item) => item.browser === row.browser)?.s0IdleRssMiB ?? null,
			rss: settled?.settledRssMiB ?? null,
			footprint: settled?.settledPhysFootprintMiB ?? null
		};
	});
	const scale = Math.max(...rows.flatMap((row) => choices.map(({ id }) => row[id] ?? 0)));
	let metric = $state<Metric>('idle');
	let column = $state<Column>('idle');
	let ascending = $state(true);
	const sorted = $derived([...rows].sort((a, b) => {
		const left = a[column];
		const right = b[column];
		if (left === null || right === null) return Number(left === null) - Number(right === null);
		const order = typeof left === 'number' && typeof right === 'number' ? left - right : a.name.localeCompare(b.name);
		return ascending ? order : -order;
	}));

	function sort(key: Column) {
		ascending = key !== column || !ascending;
		column = key;
	}

	function selectHash() {
		const hash = location.hash.slice(1);
		const choice = choices.find((option) => 'anchor' in option && option.anchor === hash);
		if (choice) metric = choice.id;
		else if (hash === 'chart-s0-idle-rss' || hash === 'chart-summary-idle') metric = 'idle';
	}

	afterNavigate(selectHash);
</script>

<svelte:window onhashchange={selectHash} />

{#snippet header(key: Column, text: string)}
	<th scope="col" aria-sort={key === column ? (ascending ? 'ascending' : 'descending') : 'none'}>
		<button type="button" onclick={() => sort(key)}>
			{text} <span aria-hidden="true">{key === column ? (ascending ? '↑' : '↓') : '↕'}</span>
		</button>
	</th>
{/snippet}

<Comparison label={labels.memory.idleHeading} {choices} bind:active={metric}>
	<table aria-label={choices.find(({ id }) => id === metric)?.label}>
		<thead>
			<tr>
				{@render header('name', labels.memory.headers.browser)}
				{@render header(metric, metric === 'footprint' ? 'Footprint (MB)' : 'RSS (MB)')}
			</tr>
		</thead>
		<tbody>
			{#each sorted as row (row.id)}
				{@const value = row[metric]}
				<tr>
					<th scope="row">
						<span class="name">
							{#if row.id === 'comet'}
								<span class="initial" aria-hidden="true">C</span>
							{:else}
								<img src="/logos/{row.id}.webp" alt="" width="20" height="20" />
							{/if}
							{row.name}
						</span>
					</th>
					<td>
						<div class="meter">
							<span class="track" aria-hidden="true"><span style:width={`${(value ?? 0) / scale * 100}%`}></span></span>
							<span class="value">{optionalNum(value, metric === 'idle' ? 0 : 1)} {value === null ? '' : labels.units.mib}</span>
						</div>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	{#if metric === 'footprint'}
		<p>{labels.memory.footprintFootnote}</p>
	{/if}
</Comparison>

<style>
	thead th:first-child { width: 30%; }
	table thead th { padding-block: 0; }
	table tbody th, table tbody td { padding-block: 0.6rem; }
	button {
		min-height: 44px;
		padding: 0;
		color: inherit;
		font: inherit;
		background: none;
		border: none;
		cursor: pointer;
	}

	button span, button:hover, button:focus-visible { color: var(--accent-strong); }
	.initial { width: 20px; text-align: center; color: var(--fg-muted); }
	.value { min-width: 11ch; }
	p { margin-top: 0.8rem; font-size: 0.75rem; color: var(--fg-muted); }
	@container (max-width: 540px) {
		thead th:first-child { width: 48%; }
	}
</style>
