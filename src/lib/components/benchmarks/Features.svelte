<script lang="ts">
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
	import DataTable from './DataTable.svelte';
	import { taskText } from './format.js';
	import { labels } from './labels.js';

	type PricingFilter = PricingTierId | 'all';
	type LocationFilter = ExecutionLocationId | 'all';
	type CategoryFilter = FeatureCategoryId | 'all';

	const l = labels.features;
	const h = l.headers;
	const locationShortNames = new Map<ExecutionLocationId, string>(
		executionLocations.map((loc) => [loc.id, loc.shortName])
	);

	let activePricing = $state<PricingFilter>('all');
	let activeLocation = $state<LocationFilter>('all');
	let activeCategory = $state<CategoryFilter>('all');

	const matchesFilter = (
		solution: Solution,
		pricing: PricingFilter,
		location: LocationFilter,
		category: CategoryFilter
	): boolean =>
		(pricing === 'all' || solution.pricingTier === pricing) &&
		(location === 'all' || solution.location === location) &&
		(category === 'all' || solution.category === category);

	const visible = $derived(
		solutions.filter((solution) =>
			matchesFilter(solution, activePricing, activeLocation, activeCategory)
		)
	);

	const pricingOptions = $derived([
		{
			id: 'all' as const,
			name: l.all,
			count: solutions.filter((s) => matchesFilter(s, 'all', activeLocation, activeCategory)).length
		},
		...pricingTiers.map((tier) => ({
			id: tier.id,
			name: tier.name,
			count: solutions.filter((s) => matchesFilter(s, tier.id, activeLocation, activeCategory)).length
		}))
	]);

	const locationOptions = $derived([
		{
			id: 'all' as const,
			name: l.all,
			count: solutions.filter((s) => matchesFilter(s, activePricing, 'all', activeCategory)).length
		},
		...executionLocations.map((loc) => ({
			id: loc.id,
			name: loc.name,
			count: solutions.filter((s) => matchesFilter(s, activePricing, loc.id, activeCategory)).length
		}))
	]);

	const categoryOptions = $derived([
		{
			id: 'all' as const,
			name: l.all,
			count: solutions.filter((s) => matchesFilter(s, activePricing, activeLocation, 'all')).length
		},
		...featureCategories.map((cat) => ({
			id: cat.id,
			name: cat.name,
			count: solutions.filter((s) => matchesFilter(s, activePricing, activeLocation, cat.id)).length
		}))
	]);

	const hasActiveFilter = $derived(
		activePricing !== 'all' || activeLocation !== 'all' || activeCategory !== 'all'
	);

	function resetAll() {
		activePricing = 'all';
		activeLocation = 'all';
		activeCategory = 'all';
	}

	const interfacesOf = (solution: Solution): string => solution.interfaces.join(' / ');

	const markUnmeasured = (solution: Solution, value: string): string =>
		solution.testedStatus === 'Measured' || value.endsWith('*') ? value : `${value}*`;
</script>

<section class="features" id="features" aria-labelledby="features-heading">
	<div class="features-header">
		<h2 id="features-heading">{l.heading}</h2>
		<div class="filter-status">
			<span class="match-count">{visible.length} / {solutions.length} {l.showingCount}</span>
			{#if hasActiveFilter}
				<button type="button" class="reset-btn" onclick={resetAll}>{l.resetFilters}</button>
			{/if}
		</div>
	</div>

	<div class="filter-panel">
		<div class="filter-row">
			<span class="filter-label" id="filter-pricing-label">{l.pricingFilterLabel}</span>
			<div class="filters" role="group" aria-labelledby="filter-pricing-label">
				{#each pricingOptions as opt (opt.id)}
					<button
						type="button"
						class="pill"
						aria-pressed={activePricing === opt.id}
						onclick={() => (activePricing = opt.id)}
						>{opt.name} <span class="count">({opt.count})</span></button
					>
				{/each}
			</div>
		</div>

		<div class="filter-row">
			<span class="filter-label" id="filter-location-label">{l.locationFilterLabel}</span>
			<div class="filters" role="group" aria-labelledby="filter-location-label">
				{#each locationOptions as opt (opt.id)}
					<button
						type="button"
						class="pill"
						aria-pressed={activeLocation === opt.id}
						onclick={() => (activeLocation = opt.id)}
						>{opt.name} <span class="count">({opt.count})</span></button
					>
				{/each}
			</div>
		</div>

		<div class="filter-row">
			<span class="filter-label" id="filter-category-label">{l.categoryFilterLabel}</span>
			<div class="filters" role="group" aria-labelledby="filter-category-label">
				{#each categoryOptions as opt (opt.id)}
					<button
						type="button"
						class="pill"
						aria-pressed={activeCategory === opt.id}
						onclick={() => (activeCategory = opt.id)}
						>{opt.name} <span class="count">({opt.count})</span></button
					>
				{/each}
			</div>
		</div>
	</div>

	{#if visible.length === 0}
		<p class="empty-state">{l.emptyState}</p>
	{:else}
		<DataTable caption={l.pricingSpeedTable}>
			<thead>
				<tr>
					<th scope="col">{h.name}</th>
					<th scope="col">{h.pricingCost}</th>
					<th scope="col">{h.location}</th>
					<th scope="col">{h.interfaces}</th>
					<th scope="col">{h.fastLatency}</th>
					<th scope="col">{h.tokenDiet}</th>
				</tr>
			</thead>
			<tbody>
				{#each visible as solution (solution.id)}
					<tr style:--row={solution.color}>
						<th scope="row">{solution.name}</th>
						<td>{markUnmeasured(solution, solution.pricingCost)}</td>
						<td>{markUnmeasured(solution, locationShortNames.get(solution.location) ?? '')}</td>
						<td class="mono-cell">{markUnmeasured(solution, interfacesOf(solution))}</td>
						<td class="mono-cell">{markUnmeasured(solution, taskText(solution.fastLatency))}</td>
						<td class="mono-cell">{markUnmeasured(solution, solution.tokenDiet)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>

		<DataTable caption={l.capabilitiesTable}>
			<thead>
				<tr>
					<th scope="col">{h.name}</th>
					<th scope="col">{h.botVerification}</th>
					<th scope="col">{h.captchaHandling}</th>
					<th scope="col">{h.secretInjection}</th>
					<th scope="col">{h.remoteAccess}</th>
					<th scope="col">{h.takeoverMobile}</th>
					<th scope="col">{h.fileIsolation}</th>
				</tr>
			</thead>
			<tbody>
				{#each visible as solution (solution.id)}
					<tr style:--row={solution.color}>
						<th scope="row">{solution.name}</th>
						<td>{markUnmeasured(solution, taskText(solution.botVerification))}</td>
						<td>{markUnmeasured(solution, solution.captchaHandling)}</td>
						<td>{markUnmeasured(solution, solution.secretInjection)}</td>
						<td>{markUnmeasured(solution, solution.remoteAccess)}</td>
						<td>{markUnmeasured(solution, solution.takeoverMobile)}</td>
						<td>{markUnmeasured(solution, taskText(solution.fileIsolation))}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>

		<DataTable caption={l.notesTable}>
			<thead>
				<tr>
					<th scope="col">{h.name}</th>
					<th scope="col">{h.testedStatus}</th>
					<th scope="col" class="prose-col">{h.summary}</th>
					<th scope="col" class="prose-col">{h.tradeoff}</th>
				</tr>
			</thead>
			<tbody>
				{#each visible as solution (solution.id)}
					<tr style:--row={solution.color}>
						<th scope="row">{solution.name}</th>
						<td class="mono-cell">{solution.testedStatus}</td>
						<td>{markUnmeasured(solution, taskText(solution.summary))}</td>
						<td>{markUnmeasured(solution, taskText(solution.tradeoff))}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
	{/if}

	<p class="footnote">{l.footnote}</p>
</section>

<style>
	.features {
		display: grid;
		gap: 1.5rem;
		padding-top: 4.5rem;
		scroll-margin-top: 1rem;
	}

	.features-header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.filter-status {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.match-count {
		font-family: var(--mono);
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}

	.reset-btn {
		padding: 0.25rem 0.65rem;
		border: 1px solid var(--accent);
		border-radius: 999px;
		background: none;
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		color: var(--accent-strong);
		cursor: pointer;
	}

	.reset-btn:hover {
		background: var(--surface-2);
	}

	.reset-btn:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	.filter-panel {
		display: grid;
		gap: 0.85rem;
		padding: 1rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}

	.filter-row {
		display: grid;
		gap: 0.45rem;
	}

	.filter-label {
		font-family: var(--mono);
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.pill {
		padding: 0.3rem 0.72rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: none;
		font-family: var(--mono);
		font-size: 0.73rem;
		letter-spacing: 0.02em;
		color: var(--fg-muted);
		text-align: left;
		cursor: pointer;
		transition:
			color 160ms ease,
			border-color 160ms ease;
	}

	.pill:hover {
		color: var(--fg-strong);
		border-color: var(--border-strong);
	}

	.pill:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	.pill[aria-pressed='true'] {
		border-color: var(--accent);
		color: var(--accent-strong);
		background: var(--surface-2);
	}

	.count {
		font-variant-numeric: tabular-nums;
	}

	.empty-state {
		padding: 1.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		color: var(--fg-muted);
	}

	.features :global(table) {
		font-size: 0.81rem;
	}

	.features :global(thead th) {
		min-width: 0;
	}

	.features :global(thead th.prose-col) {
		min-width: 14rem;
	}

	.features :global(th),
	.features :global(td) {
		padding-right: 0.6rem;
	}

	.features :global(tr > :last-child) {
		padding-right: 0;
	}

	.mono-cell {
		font-family: var(--mono);
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
	}

	.footnote {
		font-size: 0.92rem;
		line-height: 1.55;
		color: var(--fg-muted);
	}

	@media (max-width: 520px) {
		.features :global(tbody th) {
			white-space: normal;
			max-width: 8.5rem;
		}
	}
</style>
