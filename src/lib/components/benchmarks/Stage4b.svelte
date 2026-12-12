<script lang="ts">
	import type { Fraction, OrdinaryTaskId } from '#lib/content/benchmarks/agent-browsers.js';
	import { stage4b } from '#lib/content/benchmarks/agent-browsers-same-mac.js';
	import { agentBrowsersCopy } from '#lib/content/benchmarks/agent-browsers-copy.js';
	import ChartFigure from './ChartFigure.svelte';
	import DataTable from './DataTable.svelte';
	import Board, { type BoardCell, type BoardColumn, type BoardRow } from './Board.svelte';
	import RankedBars from './RankedBars.svelte';
	import StageSection from './StageSection.svelte';
	import { taskText, accent, driverFill, fraction, muted, num, optionalNum, taskName, type ChartRow, type LegendItem } from './format.js';
	import { labels } from './labels.js';

	const l = labels.stage4b;
	const h = l.headers;
	const na = labels.values.notAvailable;
	const taskIds: OrdinaryTaskId[] = ['T0', 'T1', 'T2a', 'T2b', 'T2c', 'T3', 'T4'];
	const allPassed = ({ passed, total }: Fraction): boolean => passed === total;
	const fillFor = (passed: Fraction): string => (allPassed(passed) ? accent : muted);
	const seconds = (value: number): string => `${num(value, 1)} ${labels.units.seconds}`;
	const pct = ({ passed, total }: Fraction): number => (passed / total) * 100;
	const optionalFraction = (value: Fraction | null): string => (value ? fraction(value) : na);

	const drivers = new Map(stage4b.drivers.map((row) => [row.id, row]));
	const models = new Map(stage4b.models.map((row) => [row.id, row]));

	const modelIds = stage4b.models.filter((row) => row.strict !== null).map((row) => row.id);
	const gridColumns: BoardColumn[] = [
		{ id: 'all-strict', label: l.firstTry, group: l.allModels, better: 'high' },
		{ id: 'all-time', label: l.wholeRun, group: l.allModels, better: 'low', bar: true },
		...modelIds.map((id): BoardColumn => ({ id, label: models.get(id)?.model ?? id, group: id === 'hydrogen' ? 'Follow-up' : l.byModel, better: 'low' }))
	];
	const strictCell = (value: Fraction): BoardCell => ({
		value: pct(value),
		display: `${num(pct(value), 1)}${labels.units.percent}`,
		sub: fraction(value)
	});
	const gridRows: BoardRow[] = [...stage4b.drivers]
		.sort((a, b) => pct(b.strict) - pct(a.strict) || pct(b.withRetry) - pct(a.withRetry))
		.map((row) => ({
			id: row.id,
			label: row.driverName,
			sub: row.browser,
			swatch: driverFill(row.driver),
			fill: driverFill(row.driver),
			cells: {
				'all-strict': strictCell(row.strict),
				'all-time': { value: row.medianWholeRunS, display: num(row.medianWholeRunS, 1) },
				...Object.fromEntries(
					modelIds.map((model) => {
						const cell = stage4b.cells.find((item) => item.row === row.id && item.model === model);
						return [model, cell ? { value: cell.medianWholeRunS, display: num(cell.medianWholeRunS, 1), sub: `${fraction(cell.strict)} ${labels.values.strict}` } : null];
					})
				)
			}
		}));
	const gridFooter: BoardRow = {
		id: 'all',
		label: l.allDrivers,
		cells: {
			'all-strict': { display: '' },
			'all-time': { display: '' },
			...Object.fromEntries(
				modelIds.map((id) => {
					const model = models.get(id);
					return [
						id,
						model?.medianWholeRunS != null && model.strict
							? { display: num(model.medianWholeRunS, 1), sub: `${fraction(model.strict)} ${labels.values.strict}` }
							: null
					];
				})
			)
		}
	};

	const skyvernRows = [...stage4b.skyvern.rows].sort((a, b) => a.medianEndToEndS - b.medianEndToEndS);

	const skyvernChart: ChartRow[] = skyvernRows.map((row) => ({
		id: row.id,
		label: row.model,
		value: row.medianEndToEndS,
		display: seconds(row.medianEndToEndS),
		note: row.where,
		fill: fillFor(row.passed),
		details: [`${h.passed}: ${fraction(row.passed)}`]
	}));

	const skyvernLegend = [
		{ label: labels.legend.allPassed, fill: accent, shown: skyvernRows.some((row) => allPassed(row.passed)) },
		{ label: labels.legend.someMissed, fill: muted, shown: skyvernRows.some((row) => !allPassed(row.passed)) }
	]
		.filter((item) => item.shown)
		.map(({ label, fill }) => ({ label, fill }));
</script>

{#snippet driverTables()}
	<DataTable caption={l.driverTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				<th scope="col">{h.browser}</th>
				<th scope="col">{h.harness}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.wholeRun}</th>
				<th scope="col" class="num">{h.taskTotal}</th>
				<th scope="col" class="num">{h.start}</th>
				<th scope="col" class="num">{h.teardown}</th>
				<th scope="col" class="num">{h.driverTokens}</th>
				<th scope="col" class="num">{h.toolTokens}</th>
				<th scope="col" class="num">{h.cleanTeardowns}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage4b.drivers as row (row.id)}
				<tr style:--row={driverFill(row.driver)}>
					<th scope="row">{row.driverName} {row.driverVersion}</th>
					<td>{row.browser} {row.browserVersion}</td>
					<td>{stage4b.harnesses[row.harness]}</td>
					<td class="num">{fraction(row.strict)}</td>
					<td class="num">{fraction(row.withRetry)}</td>
					<td class="num">{num(row.medianWholeRunS, 3)}</td>
					<td class="num">{num(row.medianTaskTotalS, 3)}</td>
					<td class="num">{optionalNum(row.medianStartMs)}</td>
					<td class="num">{num(row.medianTeardownS, 3)}</td>
					<td class="num">{num(row.driverTokens)}</td>
					<td class="num">{optionalNum(row.toolTokens)}</td>
					<td class="num">{fraction(row.cleanTeardowns)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<DataTable caption={l.taskTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				{#each taskIds as task (task)}
					<th scope="col" class="num">{taskName(task)}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each stage4b.drivers as row (row.id)}
				<tr style:--row={driverFill(row.driver)}>
					<th scope="row">{row.driverName}</th>
					{#each taskIds as task (task)}
						<td class="num">{row.taskPasses[task].strict} / {row.taskPasses[task].withRetry}{row.id === 'B' && task === 'T3' ? '*2' : ''}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</DataTable>
	<p class="footnote">{l.webkitFootnote}</p>
{/snippet}

{#snippet cellTable()}
	<DataTable caption={l.cellTable}>
		<thead>
			<tr>
				<th scope="col">{h.driver}</th>
				<th scope="col">{h.model}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.wholeRun}</th>
				<th scope="col" class="num">{h.teardownHolds}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage4b.cells as cell (`${cell.row}-${cell.model}`)}
				{@const driver = drivers.get(cell.row)}
				<tr style:--row={driverFill(driver?.driver ?? '')}>
					<th scope="row">{driver?.driverName}</th>
					<td>{models.get(cell.model)?.model}</td>
					<td class="num">{fraction(cell.strict)}</td>
					<td class="num">{fraction(cell.withRetry)}</td>
					<td class="num">{num(cell.medianWholeRunS, 3)}</td>
					<td class="num">{cell.teardownHolds}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet skyvernTable()}
	<DataTable caption={l.skyvernTable}>
		<thead>
			<tr>
				<th scope="col">{h.model}</th>
				<th scope="col">{h.where}</th>
				<th scope="col">{h.effort}</th>
				<th scope="col" class="num">{h.runs}</th>
				<th scope="col" class="num">{h.passed}</th>
				<th scope="col" class="num">{h.endToEnd}</th>
				<th scope="col" class="num">{h.taskSeries}</th>
				<th scope="col" class="num">{h.calls}</th>
				<th scope="col" class="num">{h.outputTokens}</th>
			</tr>
		</thead>
		<tbody>
			{#each skyvernRows as row (row.id)}
				<tr>
					<th scope="row">{row.model}</th>
					<td>{row.where}</td>
					<td>{row.effort ?? na}</td>
					<td class="num">{fraction(row.runs)}</td>
					<td class="num">{fraction(row.passed)}</td>
					<td class="num">{num(row.medianEndToEndS, 3)}</td>
					<td class="num">{num(row.medianTaskSeriesS, 3)}</td>
					<td class="num">{optionalNum(row.modelCalls)}</td>
					<td class="num">{optionalNum(row.outputTokens)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

{#snippet gridTables()}
	{@render driverTables()}
	{@render cellTable()}
	<DataTable caption={l.modelTable}>
		<thead>
			<tr>
				<th scope="col">{h.model}</th>
				<th scope="col">{h.harnessApp}</th>
				<th scope="col" class="num">{h.runs}</th>
				<th scope="col" class="num">{h.strict}</th>
				<th scope="col" class="num">{h.withRetry}</th>
				<th scope="col" class="num">{h.wholeRun}</th>
				<th scope="col" class="num">{h.taskTotal}</th>
				<th scope="col" class="num">{h.cleanTeardowns}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage4b.models as row (row.id)}
				<tr>
					<th scope="row">{row.model}</th>
					<td>{row.app}</td>
					<td class="num">{fraction(row.runs)}</td>
					<td class="num">{row.strict ? fraction(row.strict) : `${l.held}1`}</td>
					<td class="num">{optionalFraction(row.withRetry)}</td>
					<td class="num">{optionalNum(row.medianWholeRunS, 3)}</td>
					<td class="num">{optionalNum(row.medianTaskTotalS, 3)}</td>
					<td class="num">{optionalFraction(row.cleanTeardowns)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>

	<DataTable caption={l.holdTable}>
		<thead>
			<tr>
				<th scope="col">{h.hold}</th>
				<th scope="col" class="num">{h.slots}</th>
				<th scope="col" class="wide">{h.holdWhere}</th>
				<th scope="col" class="wide">{h.outcome}</th>
			</tr>
		</thead>
		<tbody>
			{#each stage4b.holds as row (row.id)}
				<tr>
					<th scope="row">{row.label}</th>
					<td class="num">{row.runs}</td>
					<td>{row.where}</td>
					<td>{taskText(row.outcome)}</td>
				</tr>
			{/each}
		</tbody>
	</DataTable>
{/snippet}

<StageSection id="stage-4b" copy={agentBrowsersCopy.stages.stage4b}>
	<ChartFigure id="chart-s4b-pass" title={l.gridChart} subtitle={l.gridSubtitle} table={gridTables} tableLabel={labels.tablesToggle}>
		<Board caption={l.gridChart} rowHeader={h.driver} columns={gridColumns} rows={gridRows} footer={gridFooter} />
		<p class="footnote">{l.hydrogenFootnote.replace(/^\*1 /, '')}</p>
	</ChartFigure>

	<ChartFigure id="chart-s4b-skyvern" title={l.skyvernChart} subtitle={l.skyvernAxis} legend={skyvernLegend} table={skyvernTable}>
		<RankedBars rows={skyvernChart} title={l.skyvernChart} />
	</ChartFigure>
</StageSection>

<style>
	.footnote {
		margin: 0.25rem 0 0.6rem;
		font-size: 0.88rem;
		color: var(--fg-muted);
	}
</style>
