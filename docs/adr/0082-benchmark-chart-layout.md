# Benchmark chart layout

Single-metric rankings place a label above each bar and print the value at its end. Multi-metric comparisons align exact values in columns and use inline bars for the selected measure. `RankedBars.svelte` renders these rows as an HTML list instead of an axis chart, and shows a rank column only when its caller passes `ranked`, because only the caller knows that rows are sorted best first. Related cards sit side by side in an `auto-fit` grid so a reader can compare them across one row.

Where one chart answers a question better than several, the report combines them. `FrontierPlot.svelte` plots two measures against each other, draws the best-trade-off staircase, fades beaten points, and places labels with leader lines away from dots and the staircase. It carries Speed vs output size on the Drivers tab and Security vs privacy on the Security & Privacy tab. The Drivers tab also uses a pass grid for which drivers ran on which browsers, a ranked table with inline bars for every local route, and a head-to-head chart for the two desktop tools.

## Considered options

- Restyling `HBarChart.svelte` in place: rejected because the Data tab uses it and was out of scope for this pass, so it keeps the axis layout.
- A dot strip of every browser and driver time: rejected after review because overlapping dots were hard to read. The Drivers tab ranks drivers by their median across browsers and lists per-browser times in each row's hover detail and the data tables.
- A dumbbell of BrowserSkill CLI against MCP: rejected because the gaps are a few tenths of a second and the dots overlapped. Paired rows put both times on the same scale and show the median of paired differences directly.

## Details

- The opening figures use the same measurements as the full results. Drivers shows each driver's fastest measured series with a token estimate on logarithmic axes. Security shows supported scores on linear axes. The browser comparisons show the six lowest idle readings with both measurements, or the six fastest cold sign-ins with a successful restore.
- The Models and Cloud figures pair elapsed time with pass counts. The Models opening figure shows the measured Opus / Antigravity count alongside a labelled projection that assumes all quota-skipped tasks pass on the first try. The full results and totals use only measured passes. The cloud estimate is USD per 100 runs. Scripting shows passes by task. Data keeps unscored browser and driver combinations distinct from zero passes.
- Tier lists show each product in a separate card with its logo, name and note. The data table below each list includes metrics and rationale. The six workload picks keep their evidence in native disclosures and use local product logos, including the [Jina Reader icon](https://jina.ai/icons/favicon-128x128.png).
- Visible prose stays short and plain. Full detail, version strings, holds and footnote reasons live in the "Show data table" dropdowns under each chart, where verbosity is acceptable.
- The repeated macOS-only chart footnote is dropped from the charts in scope, because the page hero already says the results are macOS only.
- Colours come from the existing driver, browser and chart tokens, and type stays on the existing mono and serif faces. Winner emphasis uses `--accent` against `--chart-muted`.
- A row can carry an `inner` value drawn as a solid bar over a translucent outer bar. Sign-in time uses it: solid is warm (saved session), translucent is cold (full login), and a row with a failed warm restore shows only the translucent cold bar.
- Models shows the two-host and same-Mac CLI cohorts in one three-column table. Each group retains its own setup count, repeats, pass denominator and timing. Terra overlaps the same-Mac cohort. MCP counts in-order passes. Each has its own view. The setup comparison pairs shared routes only. The later Hydrogen runs remain separate from the three-model driver totals.
- Memory keeps browser order and the bar scale stable while switching between four startup measures. Sorting is explicit. Workload tables sit under Browser, Model and Driver. Each model dataset supplies both its peak chart and its exact table.
- Drivers sorts the four timing measures in one table. CLI and MCP times share a browser row. The opening and expanded same-Mac plots share the fastest measured routes and logarithmic scales. Each local row expands to its build, task medians and teardown. Reply size uses only pairs with full passes. Legacy chart links select the corresponding metric.
- Scripting uses the heatmap for the full matrix. A shared selection connects the keyboard-accessible browser columns to the exact task breakdown. The sortable summary keeps all browser totals available.
- Data filters one solution catalogue. Each solution keeps its price, location and evidence visible, with capabilities and trade-offs in a disclosure tied to the solution ID. Selecting a scored matrix cell reveals its timing and token counts. The unscored observations share one browser and driver list with a choice of measurements.
