<script lang="ts">
	import { stage2b, type Stage2bBrowserRow, type Stage2bFollowUpRoute, type Stage2bRoute } from '#lib/content/benchmarks/agent-browsers.js';
	import { browserName, fraction, num } from './format.js';
	import { labels } from './labels.js';

	type Result = Stage2bBrowserRow | Stage2bRoute | Stage2bFollowUpRoute;
	let { groups, setups = false, compare = false, mcp = false }: {
		groups: readonly { label: string; rows: readonly Result[] }[];
		setups?: boolean;
		compare?: boolean;
		mcp?: boolean;
	} = $props();

	const l = labels.stage2b;
	const name = (row: Result) => 'browser' in row ? browserName(row.browser) : row.route;
	const byRoute = new Map(stage2b.followUp.craBraveRoutes.map((row) => [row.route, row]));
	const maxTime = $derived(Math.max(setups ? 300 : 150, ...groups.flatMap((group) => group.rows.map((row) => row.medianWallS))));
</script>

{#snippet paired(row: Result)}
	<td>
		{num(row.medianWallS, 1)} s
		<small>{fraction(row.strict)}</small>
	</td>
{/snippet}

<table class={{ setups }} aria-label={setups ? l.setupBoard : l.browserBoard}>
	<thead>
		<tr>
			<th scope="col">{setups ? l.setupHeader : l.headers.browser}</th>
			{#if compare}
				<th scope="col">{l.mainGroup}</th>
				<th scope="col">{l.followUpGroup}</th>
			{:else}
				<th scope="col">{mcp ? l.inOrder : l.firstTry}</th>
				<th scope="col">{l.time}</th>
			{/if}
		</tr>
	</thead>
	{#each groups as group (group.label)}
		<tbody>
			<tr><th scope="rowgroup" colspan="3">{group.label}</th></tr>
			{#each group.rows as row (name(row))}
				{@const match = byRoute.get(name(row))}
				<tr>
					<th scope="row">
						<span class="name">
							<img src="/logos/{'browser' in row ? row.browser : row.harness}.webp" alt="" width="23" height="23" />
							{name(row)}
						</span>
					</th>
					{#if compare && match}
						{@render paired(row)}
						{@render paired(match)}
					{:else}
						<td>
							{num(row.strictPct, row.strictPct === 100 ? 0 : 1)}%
							<small>{fraction(row.strict)}</small>
						</td>
						<td>
							<div class="meter">
								<span class="track" aria-hidden="true"><span style:width={`${row.medianWallS / maxTime * 100}%`}></span></span>
								<span class="time">{num(row.medianWallS, 1)} s</span>
							</div>
						</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	{/each}
</table>

<style>
	thead th:first-child { width: 27%; }
	thead th:nth-child(2) { width: 26%; }
	.setups thead th:first-child { width: 36%; }

	th[scope='rowgroup'] {
		color: var(--accent-strong);
		font-size: 0.69rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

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
		th[scope='rowgroup'] { letter-spacing: 0; }
		img { width: 18px; height: 18px; }
	}

	@container (max-width: 285px) {
		img { display: none; }
	}
</style>
