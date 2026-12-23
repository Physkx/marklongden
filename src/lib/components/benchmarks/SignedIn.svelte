<script lang="ts">
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import { signedIn, type PasskeyMode } from '#lib/content/benchmarks/agent-browsers-signed-in.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Evidence from './Evidence.svelte';
	import KeyFigures from './KeyFigures.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import StatusChip from './StatusChip.svelte';
	import { browserColour, browserFill, fraction, num, optionalNum, type ChartRow, type LegendItem } from './format.js';
	import { labels } from './labels.js';

	const l = labels.signedIn;
	const h = l.headers;
	const anchorPrefix = 'si-reason';
	const sections = {
		onePassword: '1Password compatibility and blind login',
		persistence: 'Profile persistence and handoff',
		sessionExpiry: 'Mid-task session expiry',
		controls: 'Local fixture controls'
	};

	const complete = (value: { readonly passed: number; readonly total: number }): boolean =>
		value.total > 0 && value.passed === value.total;
	const restored = signedIn.rows.filter((row) => complete(row.s1CookieSurvival) && complete(row.s1IdbSurvival));
	const failedRestores = signedIn.rows.filter((row) => row.s1Passed.passed === 0);
	const ariaProbed = signedIn.onePasswordMatrix.filter((row) => row.snapshotPasswordRedaction.includes('ariaSnapshot'));
	const ariaLeaked = ariaProbed.filter((row) => row.snapshotPasswordRedaction.includes('ariaSnapshot leaks'));
	const cdpRedacted = signedIn.onePasswordMatrix.filter((row) => row.snapshotPasswordRedaction.startsWith('CDP AXTree'));
	const headlineFigures = [
		{ value: `${restored.length}/${signedIn.rows.length}`, label: 'Profiles restored 5/5' },
		{ value: `${ariaLeaked.length}/${ariaProbed.length}`, label: 'Playwright ARIA snapshots leaked passwords' },
		{ value: `${cdpRedacted.length}/${cdpRedacted.length}`, label: 'Native CDP trees redacted passwords' }
	];

	const skippedPasskeyLabel = (mode: PasskeyMode): string =>
		mode === 'no_external_cdp_webauthn' ? l.noCdpPasskey : l.noVirtualPasskey;

	const sortedByAuth = $derived([...signedIn.rows].sort((a, b) => a.s2ColdAuthMs - b.s2ColdAuthMs));

	const authChartRows = $derived<readonly ChartRow[]>(
		sortedByAuth.map((row) => {
			const warm = row.s1Passed.passed > 0 ? row.s1WarmAuthMs : undefined;
			const passkeys =
				row.s2PasskeyMode === 'virtual_ctap2'
					? `${row.s2PasskeyVerified}/${signedIn.passkeyTrials} passkeys verified`
					: skippedPasskeyLabel(row.s2PasskeyMode);
			return {
				id: row.browser,
				label: row.name,
				value: row.s2ColdAuthMs,
				inner: warm,
				display:
					warm === undefined
						? `${num(row.s2ColdAuthMs, 1)} ${labels.units.ms}`
						: `${num(warm, 1)} / ${num(row.s2ColdAuthMs, 1)} ${labels.units.ms}`,
				note: warm === undefined ? `${l.warmFailed}, ${passkeys}` : passkeys,
				fill: browserFill(row.browser),
				details: [
					`${h.s1WarmMs}: ${num(row.s1WarmAuthMs, 1)} ${labels.units.ms}${warm === undefined ? ` (${l.ignoredProfileFlag})` : ''}`,
					`${h.s2AuthMs}: ${num(row.s2ColdAuthMs, 1)} ${labels.units.ms}`
				]
			};
		})
	);

	const authLegend: LegendItem[] = [
		{ label: l.authWarm, fill: 'var(--fg)' },
		{ label: l.authCold, fill: 'color-mix(in oklab, var(--fg) 32%, transparent)' }
	];
</script>

<StageSection id={signedIn.id} copy={copy.stages.signedIn}>
	<KeyFigures figures={headlineFigures} />

	<p class="failed-restores">
		<span>Failed restores</span>
		{#each failedRestores as row (row.browser)}
			<StatusChip
				label="{row.name} {fraction(row.s1CookieSurvival)}"
				note={row.s1ProfileNote ?? 3}
				{anchorPrefix}
			/>
		{/each}
	</p>

	<ChartFigure id="signed-in-auth-chart" title={l.authChart} subtitle={labels.preliminary} legend={authLegend} footnote={l.authFootnote}>
		<RankedBars rows={authChartRows} title={l.authChart} />
		{#snippet table()}
			<DataTable caption={l.authChart}>
				<thead>
					<tr>
						<th scope="col">{h.browser}</th>
						<th scope="col">{h.driver}</th>
						<th scope="col" class="num">{h.s1WarmMs}</th>
						<th scope="col" class="num">{h.s2AuthMs}</th>
						<th scope="col">{h.s2Passkey}</th>
					</tr>
				</thead>
				<tbody>
					{#each sortedByAuth as row (row.browser)}
						<tr style:--row={browserColour[row.browser]}>
							<th scope="row">{row.name}</th>
							<td class="mono-cell">{row.protocol}</td>
							<td class="num">{num(row.s1WarmAuthMs, 1)}{row.s1Passed.passed > 0 ? '' : '*'}</td>
							<td class="num">{num(row.s2ColdAuthMs, 1)}</td>
							<td>
								{#if row.s2PasskeyMode === 'virtual_ctap2' && row.s2PasskeyVerified > 0}
									{fraction({ passed: row.s2PasskeyVerified, total: signedIn.passkeyTrials })} {l.virtualPasskey}
								{:else if row.s2PasskeyMode === 'virtual_ctap2'}
									<StatusChip
										label="{fraction({ passed: row.s2PasskeyVerified, total: signedIn.passkeyTrials })} {l.virtualPasskey}"
										note={2}
										{anchorPrefix}
									/>
								{:else}
									<StatusChip label={skippedPasskeyLabel(row.s2PasskeyMode)} note={2} {anchorPrefix} />
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</DataTable>
		{/snippet}
	</ChartFigure>

	<Evidence id="signed-in-1password" summary={sections.onePassword}>
		<DataTable id="table-signed-in-1password" caption={l.onePasswordTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.desktopTrust}</th>
					<th scope="col">{h.extensionBridge}</th>
					<th scope="col">{h.passwordRedaction}</th>
					<th scope="col">{h.defaultJsOff}</th>
					<th scope="col" class="wide">{h.blindLogin}</th>
				</tr>
			</thead>
			<tbody>
				{#each signedIn.onePasswordMatrix as row (row.browser)}
					<tr style:--row={browserColour[row.browser]}>
						<th scope="row">{row.name}</th>
						<td>{row.desktopTrust}</td>
						<td>{row.extensionAndBridge}</td>
						<td>{row.snapshotPasswordRedaction}</td>
						<td>{row.defaultDisablesPageJsEval ? labels.values.yes : labels.values.no}</td>
						<td>{row.blindLoginSummary}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p>{l.onePasswordFootnote}</p>
	</Evidence>

	<Evidence id="signed-in-persistence" summary={sections.persistence}>
		<DataTable caption={l.persistenceTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.version}</th>
					<th scope="col" class="num">{h.s0ColdMs}</th>
					<th scope="col">{h.s1Persistence}</th>
					<th scope="col" class="num">{h.s1WarmMs}</th>
					<th scope="col">{h.s1TabPrivacy}</th>
				</tr>
			</thead>
			<tbody>
				{#each signedIn.rows as row (row.browser)}
					<tr style:--row={browserColour[row.browser]}>
						<th scope="row">{row.name}</th>
						<td class="mono-cell">{row.version}</td>
						<td class="num">{num(row.s0ColdLaunchMs, 1)}</td>
						<td class="mono-cell">
							{#if row.s1ProfileNote}
								<StatusChip
									label="{fraction(row.s1CookieSurvival)} / {l.unprobed}"
									note={row.s1ProfileNote}
									{anchorPrefix}
								/>
							{:else}
								{fraction(row.s1CookieSurvival)} / {fraction(row.s1IdbSurvival)}
							{/if}
						</td>
						<td class="num">
							{#if row.s1Passed.passed > 0}
								{num(row.s1WarmAuthMs, 1)}
							{:else}
								<StatusChip
									label="{num(row.s1WarmAuthMs, 1)} ({l.failedWarmShort})"
									note={row.s1ProfileNote ?? 3}
									{anchorPrefix}
								/>
							{/if}
						</td>
						<td>
							{#if row.s1RawProtocolLeaksTabs}
								<StatusChip
									label={row.protocol === 'WebDriver BiDi' ? l.bidiCanaryExposed : l.cdpCanaryExposed}
									note={1}
									{anchorPrefix}
								/>
							{:else if row.browser === 'safari'}
								<StatusChip label={l.singleSessionOnly} note={1} {anchorPrefix} />
							{:else}
								{l.contextScoped}
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>

		<DataTable caption={l.secretsHandoffTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col" class="num">{h.s2AuthMs}</th>
					<th scope="col">{h.s2Passkey}</th>
					<th scope="col" class="num">{h.s3HandoffMs}</th>
				</tr>
			</thead>
			<tbody>
				{#each signedIn.rows as row (row.browser)}
					<tr style:--row={browserColour[row.browser]}>
						<th scope="row">{row.name}</th>
						<td class="num">{num(row.s2ColdAuthMs, 1)}</td>
						<td>
							{#if row.s2PasskeyMode === 'virtual_ctap2' && row.s2PasskeyVerified > 0}
								{fraction({ passed: row.s2PasskeyVerified, total: signedIn.passkeyTrials })} {l.virtualPasskey}
							{:else if row.s2PasskeyMode === 'virtual_ctap2'}
								<StatusChip
									label="{fraction({ passed: row.s2PasskeyVerified, total: signedIn.passkeyTrials })} {l.virtualPasskey}"
									note={2}
									{anchorPrefix}
								/>
							{:else}
								<StatusChip label={skippedPasskeyLabel(row.s2PasskeyMode)} note={2} {anchorPrefix} />
							{/if}
						</td>
						<td class="num">{num(row.s3AlertToControlMs, 1)} / {num(row.s3HandbackResumeMs, 1)}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<ol>
			<li id="{anchorPrefix}-1">{l.protocolFootnote}</li>
			<li id="{anchorPrefix}-2">{l.passkeyFootnote}</li>
			<li id="{anchorPrefix}-3">{l.profileFootnote}</li>
			<li id="{anchorPrefix}-4">{l.ephemeralFootnote}</li>
		</ol>
	</Evidence>

	<Evidence id="signed-in-session-expiry" summary={sections.sessionExpiry}>
		<DataTable id="table-signed-in-s1d" caption={l.authLossTable}>
			<thead>
				<tr>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.version}</th>
					<th scope="col" class="num">{h.pwAuthLoss}</th>
					<th scope="col" class="num">{h.pwAuthLossMs}</th>
					<th scope="col" class="num">{h.cdpAuthLoss}</th>
					<th scope="col" class="num">{h.cdpAuthLossMs}</th>
				</tr>
			</thead>
			<tbody>
				{#each signedIn.authLoss.rows as row (row.browser)}
					<tr style:--row={browserColour[row.browser]}>
						<th scope="row">{row.name}</th>
						<td class="mono-cell">{row.version}</td>
						<td class="num">
							{#if row.playwrightPassed.passed === 0}
								<StatusChip label="{labels.chips.fail} {fraction(row.playwrightPassed)}" />
							{:else}
								{fraction(row.playwrightPassed)}
							{/if}
						</td>
						<td class="num">{optionalNum(row.playwrightMedianMs)}</td>
						<td class="num">
							{#if row.rawCdpStatus === 'warmup-held' || !row.rawCdpPassed}
								<StatusChip label={l.warmupHeld} />
							{:else}
								{fraction(row.rawCdpPassed)}
							{/if}
						</td>
						<td class="num">{optionalNum(row.rawCdpMedianMs)}</td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">Total</th>
					<td></td>
					<td class="num">{fraction(signedIn.authLoss.playwrightTotal)}</td>
					<td></td>
					<td class="num">{fraction(signedIn.authLoss.rawCdpTotal)}</td>
					<td></td>
				</tr>
			</tfoot>
		</DataTable>
		<DataTable id="table-signed-in-s1d-routes" caption={l.authLossRoutesTable}>
			<thead>
				<tr>
					<th scope="col">{h.route}</th>
					<th scope="col">{h.browser}</th>
					<th scope="col">{h.version}</th>
					<th scope="col" class="num">{h.routeAuthLoss}</th>
					<th scope="col" class="num">{h.routeAuthLossMs}</th>
				</tr>
			</thead>
			<tbody>
				{#each signedIn.authLoss.additionalRoutes as row (row.id)}
					<tr style:--row={browserColour[row.browser]}>
						<th scope="row">{row.route}</th>
						<td>{row.name}</td>
						<td class="mono-cell">{row.version}</td>
						<td class="num">{fraction(row.passed)}</td>
						<td class="num">{optionalNum(row.medianMs)}</td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">WebDriver BiDi total</th>
					<td>2 browsers</td>
					<td></td>
					<td class="num">{fraction(signedIn.authLoss.webDriverBidiTotal)}</td>
					<td></td>
				</tr>
				<tr>
					<th scope="row">Playwright MCP 0.0.86 total</th>
					<td>2 browsers</td>
					<td></td>
					<td class="num">{fraction(signedIn.authLoss.playwrightMcpTotal)}</td>
					<td></td>
				</tr>
			</tfoot>
		</DataTable>
		<p>{signedIn.authLoss.note}</p>
	</Evidence>

	<Evidence id="signed-in-controls" summary={sections.controls}>
		<DataTable id="table-signed-in-controls" caption={l.localControlsTable}>
			<thead>
				<tr>
					<th scope="col">{h.controlLane}</th>
					<th scope="col">{h.controlOutcome}</th>
					<th scope="col" class="num">{h.httpStatus}</th>
					<th scope="col" class="num">{h.coldReopenMs}</th>
					<th scope="col" class="wide">{h.controlScope}</th>
				</tr>
			</thead>
			<tbody>
				{#each signedIn.localControls.rows as row (row.id)}
					<tr>
						<th scope="row">{row.lane}</th>
						<td class="mono-cell">{row.outcome}</td>
						<td class="num">{row.httpStatus}</td>
						<td class="num">{optionalNum(row.coldReopenMs)}</td>
						<td>{row.scope}</td>
					</tr>
				{/each}
			</tbody>
		</DataTable>
		<p>{signedIn.localControls.note}</p>
	</Evidence>
</StageSection>

<style>
	.failed-restores {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.4rem 0.6rem;
		margin: 0;
	}

	.failed-restores > span {
		font: 500 0.75rem/1.4 var(--mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	.mono-cell {
		font-family: var(--mono);
		font-size: 0.76rem;
		font-variant-numeric: tabular-nums;
	}
</style>
