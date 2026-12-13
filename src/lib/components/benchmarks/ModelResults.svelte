<script lang="ts">
	import type { BrowserId, Fraction, HarnessId } from '#lib/content/benchmarks/agent-browsers.js';
	import { browserName, fraction, num } from './format.js';
	import { labels } from './labels.js';

	type Timed = { readonly strict: Fraction; readonly medianTaskSumS: number | null };
	type Result = (Timed & { readonly browser: BrowserId }) | (Timed & { readonly route: string; readonly harness: HarnessId });
	let { rows, setups = false }: {
		rows: readonly Result[];
		setups?: boolean;
	} = $props();

	const l = labels.stage2b;
	const name = (row: Result) => 'browser' in row ? browserName(row.browser) : row.route;
	const maxTime = $derived(Math.max(setups ? 200 : 100, ...rows.map((row) => row.medianTaskSumS ?? 0)));
</script>

<table class={{ setups }} aria-label={setups ? l.setupBoard : l.browserBoard}>
	<thead>
		<tr>
			<th scope="col">{setups ? l.setupHeader : l.headers.browser}</th>
			<th scope="col">{l.inOrder}</th>
			<th scope="col">{l.time}</th>
		</tr>
	</thead>
	<tbody>
		{#each rows as row (name(row))}
			{@const pct = 100 * row.strict.passed / row.strict.total}
			<tr>
				<th scope="row">
					<span class="name">
						<img src="/logos/{'browser' in row ? row.browser : row.harness}.webp" alt="" width="23" height="23" />
						{name(row)}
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
	thead th:first-child { width: 27%; }
	thead th:nth-child(2) { width: 26%; }
	.setups thead th:first-child { width: 36%; }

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

		thead th:first-child { width: 35%; }
		.setups thead th:first-child { width: 40%; }
		.setups img { display: none; }
		img { width: 18px; height: 18px; }
	}

	@container (max-width: 285px) {
		img { display: none; }
	}
</style>
