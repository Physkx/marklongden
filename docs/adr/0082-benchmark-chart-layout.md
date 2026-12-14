# Benchmark chart layout

Single-metric rankings place a label above each bar and print the value at its end. Multi-metric comparisons align exact values in columns and use inline bars for the selected measure. `RankedBars.svelte` renders these rows as an HTML list instead of an axis chart, and shows a rank column only when its caller passes `ranked`, because only the caller knows that rows are sorted best first. Related cards sit side by side in an `auto-fit` grid so a reader can compare them across one row.

Where one chart answers a question better than several, the report combines them. `FrontierPlot.svelte` plots two measures against each other, draws the best-trade-off staircase, fades beaten points, and places labels with leader lines away from dots and the staircase. It compares security and privacy on the Security & Privacy tab. The Drivers tab also uses a pass grid for which drivers ran on which browsers, a ranked table with inline bars for every local route, and a head-to-head chart for the two desktop tools.

## Considered options

- A dot strip of every browser and driver time: rejected after review because overlapping dots were hard to read. The Drivers tab ranks drivers by their median across browsers and lists per-browser times in each row's hover detail and the data tables.
- A dumbbell of BrowserSkill CLI against MCP: rejected because the gaps are a few tenths of a second and the dots overlapped. Paired rows put both times on the same scale and show the median of paired differences directly.

## Details

- The core consists of Wikipedia, login, dropdown, headline and TodoMVC. Keep stable task IDs across runs. Count Cloudflare separately except in the six-task Stage 4 core. The feature grid has 13 checks and the DOM grid has three.
- Historical comparisons use only retained observations. For scripted comparisons, sum the five per-task medians. For model runs with complete task timings, sum each run before taking the median. Count misses even if timing is unavailable. Keep first-try, in-order and eventual results distinct. Never project quota-skipped passes or prorate whole-run timings, memory, tokens or costs.
- Each `StageSection` shows one takeaway (the copy's optional `takeaway`, else its first finding) above its data, or below it when `dataFirst` is set. The Memory and Scripting tabs set it so their tier list and charts lead and prose sits at the bottom of each section. Tier cards keep one fixed width on every board, including Models, whose cards show rates but no score. The remaining findings and caveats sit in a closed `<details>` below; the stage question renders only when a caller passes `showQuestion`. The Markdown mirror keeps every finding and caveat.
- `ChartFigure` takes named `disclosures` (label, snippet, optional id) alongside the `table` snippet, and visible `notes`. A disclosure id is a hash target; the layout opens its `<details>` on hash navigation.
- Tier lists show each product in a separate card with its logo, name and note. Cards within a tier run best first by the list's own scores, never alphabetically. The data table below each list includes metrics and rationale. The Summary leads with the overall tier list, followed by a single Recommendations section of workload cards. Cards keep their evidence in native disclosures and use local product logos, including the [Jina Reader icon](https://jina.ai/icons/favicon-128x128.png).
- Visible prose stays short and plain. Full detail, version strings, holds and footnote reasons live in the "Show data table" dropdowns under each chart, where verbosity is acceptable.
- The repeated macOS-only chart footnote is dropped from the charts in scope, because the page hero already says the results are macOS only.
- Colours come from the existing driver, browser and chart tokens, and type stays on the existing mono and serif faces. Winner emphasis uses `--accent` against `--chart-muted`.
- A row can carry an `inner` value drawn as a solid bar over a translucent outer bar. Sign-in time uses it: solid is warm (saved session), translucent is cold (full login), and a row with a failed warm restore shows only the translucent cold bar.
- The model tables preserve the original cohorts and tool-output adjudications. Compare like-for-like tasks within each route. Skipped and unmeasured runs stay outside denominators.
- Memory keeps browser order and the bar scale stable while switching between four startup measures. Retain independent startup, sign-in and desktop readings. For Stage 4, exclude warm-ups, filter the individual task rows and report sampled peaks only when the browser was observed. Legacy peak links lead to this workload.
- Drivers pairs CLI and MCP timings by browser. Report startup and teardown separately from task execution.
- Scripting keeps the browser selector beside the task breakdown and all browser totals in the sortable summary. This avoids repeating the results in a second table with 18 browser columns.
- Data filters one solution catalogue. Each solution keeps its price, location and evidence visible, with capabilities and trade-offs in a disclosure tied to the solution ID. Selecting a scored matrix cell reveals its timing and token counts. The unscored observations share one browser and driver list with a choice of measurements.
