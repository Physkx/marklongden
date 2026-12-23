<script lang="ts" generics="Id extends string">
	import type { RubricCategory, RubricRow, ScoreCell } from '#lib/content/benchmarks/agent-browsers.js';
	import DataTable from './DataTable.svelte';
	import { browserFill, browserName } from './format.js';
	import { labels } from './labels.js';

	type Props = {
		id: string;
		caption: string;
		categories: readonly RubricCategory<Id>[];
		rows: readonly RubricRow<Id>[];
	};

	let { id, caption, categories, rows }: Props = $props();

	const h = labels.security.headers;

	const cell = (score: ScoreCell): string => (score === 'n/a' ? labels.values.notAvailable : String(score.verified));
	const totalText = (row: RubricRow<Id>): string =>
		row.supportedMin === null
			? labels.values.notAvailable
			: row.supportedMin === row.supportedMax
				? String(row.supportedMin)
				: `${row.supportedMin}-${row.supportedMax}`;
</script>

<DataTable {id} {caption}>
	<thead>
		<tr>
			<th scope="col">{h.browser}</th>
			{#each categories as category (category.id)}
				<th scope="col" class="num" title={category.checks}>{category.name} ({category.weight})</th>
			{/each}
			<th scope="col" class="num">{h.score}</th>
		</tr>
	</thead>
	<tbody>
		{#each rows as row (row.browser)}
			<tr style:--row={browserFill(row.browser)}>
				<th scope="row" translate="no">{browserName(row.browser)}</th>
				{#each categories as category (category.id)}
					<td class="num">{cell(row.cells[category.id])}</td>
				{/each}
				<td class="num">{totalText(row)}</td>
			</tr>
		{/each}
	</tbody>
</DataTable>
