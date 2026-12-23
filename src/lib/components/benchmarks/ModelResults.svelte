<script lang="ts">
	import type { Fraction, HarnessId } from '#lib/content/benchmarks/agent-browsers.js';
	import { fraction, num } from './format.js';
	import { labels } from './labels.js';

	type Result = { readonly strict: Fraction; readonly medianTaskSumS: number | null; readonly route: string; readonly harness: HarnessId };
	let { rows }: { rows: readonly Result[] } = $props();

	const l = labels.stage2b;
	const maxTime = $derived(Math.max(200, ...rows.map((row) => row.medianTaskSumS ?? 0)));
</script>

<table aria-label={l.setupBoard}>
	<thead>
		<tr>
			<th scope="col">{l.setupHeader}</th>
			<th scope="col">{l.inOrder}</th>
			<th scope="col">{l.time}</th>
		</tr>
	</thead>
	<tbody>
		{#each rows as row (row.route)}
			{@const pct = 100 * row.strict.passed / row.strict.total}
			<tr>
				<th scope="row">
					<span class="name">
						<img src="/logos/{row.harness}.webp" alt="" width="23" height="23" />
						{row.route}
					</span>
				</th>
				<td>
					{num(pct, pct === 100 ? 0 : 1)}%
					<small>{fraction(row.strict)}</small>
				</td>
				<td>
					{#if row.medianTaskSumS !== null}
						<div class="meter">
							<span class="track" aria-hidden="true"><span style:width={`${row.medianTaskSumS / maxTime * 100}%`}></span></span>
							<span class="time">{num(row.medianTaskSumS, 1)} s</span>
						</div>
					{:else}
						{labels.values.notAvailable}
					{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	thead th:first-child { width: 36%; }
	thead th:nth-child(2) { width: 26%; }

	small {
		display: inline-block;
		width: 8ch;
		margin-left: 0.7rem;
		font-size: 0.75rem;
		font-weight: 400;
		color: var(--fg-muted);
	}

	.time { min-width: 7ch; }

	@container (max-width: 720px) {
		small {
			display: block;
			margin-left: auto;
			font-size: 0.68rem;
		}

		thead th:first-child { width: 40%; }
		img { display: none; }
	}

	@container (max-width: 285px) {
		img { display: none; }
	}
</style>
