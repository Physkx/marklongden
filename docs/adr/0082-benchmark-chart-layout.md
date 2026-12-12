# Benchmark chart layout

The benchmark report's visible charts use a leaderboard layout: each chart is a card whose title and unit subtitle share one line, and each row puts the label above a pill-shaped bar with the value printed at the bar's end. `RankedBars.svelte` renders these rows as an HTML list instead of an axis chart, and shows a rank column only when its caller passes `ranked`, because only the caller knows that rows are sorted best first. Related cards sit side by side in an `auto-fit` grid so a reader can compare them across one row.

Where one chart answers a question better than several, the report combines them. `FrontierPlot.svelte` plots two measures against each other, draws the best-trade-off staircase, fades beaten points, and places labels with leader lines away from dots and the staircase. It carries Speed vs output size on the Drivers tab and Security vs privacy on the Security & Privacy tab. The Drivers tab also uses a pass grid for which drivers ran on which browsers, a ranked table with inline bars for every local route, and a head-to-head chart for the two desktop tools.

## Considered options

- Restyling `HBarChart.svelte` in place: rejected because the Data tab uses it and was out of scope for this pass, so it keeps the axis layout.
- A dot strip of every browser and driver time: rejected after review because overlapping dots were hard to read. The Drivers tab ranks drivers by their median across browsers and lists per-browser times in each row's hover detail and the data tables.
- A dumbbell of BrowserSkill CLI against MCP: rejected because the gaps are a few tenths of a second and the dots overlapped. Separate CLI and MCP cards with a shared domain read better.

## Details

- The opening figures use the same measurements as the full results. Drivers shows each driver's fastest measured series with a token estimate on logarithmic axes. Security shows supported scores on linear axes. The browser comparisons show the six lowest idle readings with both measurements, or the six fastest cold sign-ins with a successful restore.
- The Models and Cloud figures pair elapsed time with pass counts. The Models opening figure shows the measured Opus / Antigravity count alongside a labelled projection that assumes all quota-skipped tasks pass on the first try. The full results and totals use only measured passes. The cloud estimate is USD per 100 runs. Scripting shows passes by task. Data keeps unscored browser and driver combinations distinct from zero passes.
- Tier lists show each product in a separate card with its logo, name and note. The data table below each list includes metrics and rationale. The six workload picks keep their evidence in native disclosures and use local product logos, including the [Jina Reader icon](https://jina.ai/icons/favicon-128x128.png).
- Visible prose stays short and plain. Full detail, version strings, holds and footnote reasons live in the "Show data table" dropdowns under each chart, where verbosity is acceptable.
- The repeated macOS-only chart footnote is dropped from the charts in scope, because the page hero already says the results are macOS only.
- Colours come from the existing driver, browser and chart tokens, and type stays on the existing mono and serif faces. Winner emphasis uses `--accent` against `--chart-muted`.
- A row can carry an `inner` value drawn as a solid bar over a translucent outer bar. Sign-in time uses it: solid is warm (saved session), translucent is cold (full login), and a row with a failed warm restore shows only the translucent cold bar.
- `Board.svelte` is the leaderboard table for results that span several groups of runs: optional column groups, inline bars, a tinted best cell per column, and "Not run" where a group did not cover a row. The Models tab uses it to merge per-browser cards with the Terra chart, the two model-setup time charts, and the driver pass-rate and driver-by-model charts with the per-model totals.
