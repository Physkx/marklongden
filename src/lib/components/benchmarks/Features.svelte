<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import {
		executionLocations,
		featureCategories,
		pricingTiers,
		solutions,
		type ExecutionLocationId,
		type FeatureCategoryId,
		type PricingTierId,
		type Solution
	} from '#lib/content/benchmarks/agent-browsers-features.js';
	import { taskText } from './format.js';
	import { labels } from './labels.js';
	import { compareParsedValues, parseSortValue, type SortDirection } from './table-sort.js';

	const l = labels.features;
	const h = l.headers;
	const columns = ['name', 'pricingCost', 'location', 'testedStatus'] as const;
	type Column = (typeof columns)[number];

	const details = [
		'summary', 'tradeoff', 'interfaces', 'fastLatency', 'tokenDiet', 'botVerification',
		'captchaHandling', 'secretInjection', 'remoteAccess', 'takeoverMobile', 'fileIsolation'
	] as const;

	const markUnmeasured = (solution: Solution, value: string): string =>
		solution.testedStatus === 'Measured' || value.endsWith('*') ? value : `${value}*`;

	const catalogue = solutions.map((solution) => {
		const location = executionLocations.find((item) => item.id === solution.location)!;
		const pricing = pricingTiers.find((item) => item.id === solution.pricingTier)!;
		const category = featureCategories.find((item) => item.id === solution.category)!;
		const cells = {
			name: solution.name,
			pricingCost: markUnmeasured(solution, solution.pricingCost),
			location: markUnmeasured(solution, location.shortName),
			testedStatus: solution.testedStatus
		};
		const fields = details.map((key) => ({
			key,
			value: markUnmeasured(solution, key === 'interfaces' ? solution.interfaces.join(' / ') : taskText(solution[key]))
		}));
		const search = [
			...Object.values(cells), ...fields.map((field) => field.value),
			location.name, pricing.name, pricing.shortName, category.name
		].join(' ').toLowerCase();

		return { solution, cells, fields, search };
	});

	let query = $state('');
	let pricing = $state<PricingTierId | 'all'>('all');
	let location = $state<ExecutionLocationId | 'all'>('all');
	let category = $state<FeatureCategoryId | 'all'>('all');
	let sort = $state<{ key: Column; direction: SortDirection }>();
	const expanded = new SvelteSet<string>();

	const terms = $derived(query.trim().toLowerCase().split(/\s+/));
	const searched = $derived(catalogue.filter((row) => terms.every((term) => row.search.includes(term))));
	const matchesPricing = (s: Solution) => pricing === 'all' || s.pricingTier === pricing;
	const matchesLocation = (s: Solution) => location === 'all' || s.location === location;
	const matchesCategory = (s: Solution) => category === 'all' || s.category === category;

	const pricingPool = $derived(searched.filter(({ solution: s }) => matchesLocation(s) && matchesCategory(s)));
	const locationPool = $derived(searched.filter(({ solution: s }) => matchesPricing(s) && matchesCategory(s)));
	const categoryPool = $derived(searched.filter(({ solution: s }) => matchesPricing(s) && matchesLocation(s)));
	const categories = $derived([
		{ id: 'all' as const, name: l.all, count: categoryPool.length },
		...featureCategories.map(({ id, name }) => ({
			id, name, count: categoryPool.filter(({ solution }) => solution.category === id).length
		}))
	]);

	const visible = $derived.by(() => {
		const rows = categoryPool.filter(({ solution }) => matchesCategory(solution));
		if (!sort) return rows;
		const { key, direction } = sort;
		return rows.sort((a, b) =>
			compareParsedValues(parseSortValue(a.cells[key], false), parseSortValue(b.cells[key], false), direction)
		);
	});

	const hasActiveFilter = $derived(query !== '' || pricing !== 'all' || location !== 'all' || category !== 'all');

	function resetAll() {
		query = '';
		pricing = 'all';
		location = 'all';
		category = 'all';
		sort = undefined;
	}

	function sortBy(key: Column) {
		const descending = sort?.key === key && sort.direction === 'ascending';
		sort = { key, direction: descending ? 'descending' : 'ascending' };
	}

	function toggle(id: string) {
		if (expanded.has(id)) expanded.delete(id);
		else expanded.add(id);
	}
</script>

<section class="features" id="features" aria-labelledby="features-heading">
	<div class="features-header">
		<h2 id="features-heading">{l.heading}</h2>
		<div class="filter-status">
			<span class="match-count" role="status">{visible.length} / {solutions.length} {l.showingCount}</span>
			{#if hasActiveFilter}
				<button type="button" class="reset-btn" onclick={resetAll}>{l.resetFilters}</button>
			{/if}
		</div>
	</div>

	<div class="filter-panel">
		<label class="search">
			{l.search}
			<input type="search" bind:value={query} oninput={() => (sort = undefined)} />
		</label>
		<label>
			{l.pricingFilterLabel}
			<select bind:value={pricing} onchange={() => (sort = undefined)}>
				<option value="all">{l.all} ({pricingPool.length})</option>
				{#each pricingTiers as tier (tier.id)}
					{@const count = pricingPool.filter(({ solution }) => solution.pricingTier === tier.id).length}
					<option value={tier.id} title={tier.name}>{tier.shortName} ({count})</option>
				{/each}
			</select>
		</label>
		<label>
			{l.locationFilterLabel}
			<select bind:value={location} onchange={() => (sort = undefined)}>
				<option value="all">{l.all} ({locationPool.length})</option>
				{#each executionLocations as place (place.id)}
					{@const count = locationPool.filter(({ solution }) => solution.location === place.id).length}
					<option value={place.id} title={place.name}>{place.shortName} ({count})</option>
				{/each}
			</select>
		</label>

		<div class="filters" role="group" aria-label={l.categoryFilterLabel}>
			{#each categories as option (option.id)}
				<button
					type="button"
					aria-pressed={category === option.id}
					onclick={() => {
						category = option.id;
						sort = undefined;
					}}
				>
					{option.name} <span>({option.count})</span>
				</button>
			{/each}
		</div>
	</div>

	{#if !visible.length}
		<p class="empty-state">{l.emptyState}</p>
	{:else}
		<table aria-labelledby="features-heading">
			<thead>
				<tr>
					{#each columns as key (key)}
						<th scope="col" class={key} aria-sort={sort?.key === key ? sort.direction : undefined}>
							<button type="button" class="sort-trigger" onclick={() => sortBy(key)}>
								{h[key]}
								<svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="currentColor" aria-hidden="true">
									<path d="M1 5l4-4 4 4" />
									<path d="M1 9l4 4 4-4" />
								</svg>
							</button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each visible as { solution, cells, fields } (solution.id)}
					{@const open = expanded.has(solution.id)}
					<tr class={['solution', open && 'open']}>
						<th scope="row">
							<button
								type="button"
								class="disclosure"
								aria-expanded={open}
								aria-controls={open ? `solution-${solution.id}` : undefined}
								onclick={() => toggle(solution.id)}
							>
								<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
									<path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
								</svg>
								<span translate="no">{cells.name}</span>
							</button>
							<span class="compact">{cells.location} · {cells.pricingCost}</span>
						</th>
						<td class="pricingCost">{cells.pricingCost}</td>
						<td class="location">{cells.location}</td>
						<td class="testedStatus">{cells.testedStatus}</td>
					</tr>
					{#if open}
						<tr class="solution-details" id="solution-{solution.id}">
							<td colspan={columns.length}>
								<dl>
									{#each fields as { key, value } (key)}
										<div class={key}>
											<dt>{h[key]}</dt>
											<dd>{value}</dd>
										</div>
									{/each}
								</dl>
							</td>
						</tr>
					{/if}
				{/each}
			</tbody>
		</table>
	{/if}

	<p class="footnote">{l.footnote}</p>
</section>

<style>
	.features {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		padding-top: 2.5rem;
		scroll-margin-top: 1rem;
	}

	.features-header,
	.filter-status,
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
	}

	.features-header {
		justify-content: space-between;
	}

	.filter-status,
	label,
	.sort-trigger,
	.testedStatus,
	dt {
		font: 0.76rem/1.45 var(--mono);
		color: var(--fg-muted);
	}

	button {
		color: inherit;
		font: inherit;
		background: none;
		border: 0;
		cursor: pointer;
		text-align: left;
	}

	button:hover,
	button:focus-visible,
	.reset-btn,
	[aria-sort] .sort-trigger,
	[aria-expanded='true'] {
		color: var(--accent-strong);
	}

	.reset-btn {
		min-height: 2rem;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.filter-panel {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		gap: 0.9rem;
	}

	label {
		display: grid;
		align-content: end;
		gap: 0.35rem;
		min-width: 0;
	}

	input,
	select {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: 2.65rem;
		padding-inline: 0.7rem;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		font: 1.05rem var(--serif);
		background: var(--surface);
		color: var(--fg-strong);
	}

	.filters {
		grid-column: 1 / -1;
		gap: 0.35rem;
	}

	.filters button {
		min-height: 2.2rem;
		padding: 0.3rem 0.65rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		line-height: 1.25;
		font-size: 0.96rem;
	}

	.filters button span {
		font: 0.73rem var(--mono);
		color: var(--fg-muted);
	}

	.filters button:hover {
		border-color: var(--border-strong);
	}

	.filters button[aria-pressed='true'] {
		background: var(--surface);
		border-color: var(--accent);
		color: var(--accent-strong);
	}

	table {
		table-layout: fixed;
		border-collapse: collapse;
		width: 100%;
		font-size: 1rem;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}

	th,
	td {
		font-weight: 400;
		text-align: left;
		border-bottom: 1px solid var(--border);
		padding: 0.45rem 0.75rem 0.45rem 0;
	}

	thead th {
		padding-block: 0;
		border-bottom-color: var(--border-strong);
	}

	.name {
		width: 32%;
	}

	.pricingCost {
		width: 34%;
	}

	.testedStatus {
		width: 16%;
	}

	.sort-trigger,
	.disclosure {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		min-height: 2.6rem;
	}

	svg {
		flex: none;
	}

	[aria-sort='ascending'] path:last-child,
	[aria-sort='descending'] path:first-child {
		visibility: hidden;
	}

	tbody th {
		color: var(--fg-strong);
		padding-block: 0;
	}

	.disclosure {
		font-weight: 600;
		font-size: 1.08rem;
	}

	.disclosure svg {
		color: var(--accent);
	}

	.open svg {
		transform: rotate(90deg);
	}

	.open,
	.solution-details {
		background: var(--surface);
	}

	.solution-details td {
		padding: 1rem clamp(0.75rem, 2cqi, 1.5rem) 1.25rem;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem 1.5rem;
	}

	.summary,
	.tradeoff {
		grid-column: 1 / -1;
		max-width: 75ch;
	}

	dt {
		margin-bottom: 0.2rem;
	}

	.compact {
		display: none;
	}

	.empty-state,
	.footnote {
		font-size: 0.95rem;
		line-height: 1.5;
		color: var(--fg-muted);
	}

	@container (max-width: 46rem) {
		.filter-panel {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.65rem;
		}

		.search {
			grid-column: 1 / -1;
		}

		.pricingCost,
		.location {
			display: none;
		}

		.name {
			width: auto;
		}

		.testedStatus {
			width: 6rem;
			padding-right: 0;
			vertical-align: top;
			padding-top: 0.75rem;
		}

		thead .testedStatus {
			padding-top: 0;
		}

		.compact {
			display: block;
			padding: 0 0 0.6rem 1.5rem;
			font-size: 0.94rem;
			color: var(--fg-muted);
		}

		dl {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.9rem;
		}
	}

	@container (max-width: 27rem) {
		.filters button {
			padding-inline: 0.5rem;
			font-size: 0.92rem;
		}

		select {
			padding-inline: 0.3rem;
		}

		dl {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.75rem;
		}
	}
</style>
