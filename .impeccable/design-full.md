---
name: marklongden.com
description: Essays, dithered artwork, experiments and benchmarks by Mark Longden, set in brass on black.
colors:
  night-black: "#000000"
  page-black: "#0c0c0c"
  raised-black: "#111111"
  hairline-black: "#1e1c1c"
  dock-black: "#0c0c0d"
  dock-raised: "#131314"
  dock-hover: "#17140e"
  dock-line: "#24211b"
  tier-black: "#040404"
  tier-card: "#111111"
  tier-hover: "#1a1614"
  tier-line: "#1e1c1c"
  vellum: "#f6f0e4"
  parchment: "#ded5c4"
  dust: "#948a7a"
  colophon-brass: "#c9a86a"
  polished-brass: "#e8cf9a"
  tarnished-brass: "#96763f"
  umber-shadow: "#503f24"
  pale-gilt: "#f0dcab"
  chart-brass: "#b8913f"
  chart-stone-dark: "#6b665f"
  paper: "#f4f3f1"
  sheet-white: "#ffffff"
  paper-raised: "#faf9f8"
  paper-hairline: "#dedbd6"
  paper-rule: "#b9b4ac"
  dock-paper-raised: "#fbf8f7"
  dock-paper-hover: "#f9f1ef"
  dock-paper-line: "#ebe0dd"
  ink: "#1a1a1e"
  ink-body: "#2f2f35"
  ink-muted: "#6d6862"
  oxblood: "#7d2e2e"
  deep-oxblood: "#5c1f1f"
  faded-oxblood: "#925454"
  rose-paper: "#e2cfcb"
  dusty-rose: "#bd8a85"
  brick-oxblood: "#944a46"
  chart-oxblood: "#9b3d3d"
  chart-stone: "#a8a29a"
typography:
  display:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "100px"
    fontWeight: 300
    lineHeight: 0.9
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "0.045em"
    fontFeature: "smcp"
  title:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "2.05rem"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "EB Garamond, Georgia, Times New Roman, serif"
    fontSize: "1.16rem"
    fontWeight: 400
    lineHeight: 1.78
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.22em"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  square: "0px"
  hairline: "2px"
  soft: "4px"
  card: "6px"
  panel: "16px"
  pill: "999px"
components:
  dock-bar:
    backgroundColor: "{colors.dock-black}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.square}"
    padding: "4px"
  card:
    backgroundColor: "{colors.page-black}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.card}"
    padding: "1.1rem"
  chart-figure:
    backgroundColor: "{colors.tier-black}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.square}"
    padding: "1.1rem 1.1rem 0.9rem"
  status-chip:
    backgroundColor: "{colors.raised-black}"
    textColor: "{colors.dust}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.05rem 0.45rem"
  essay-sheet:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink-body}"
    typography: "{typography.body}"
    padding: "5rem 3.25rem 4.5rem"
    width: "64rem"
  reading-spine:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.panel}"
    width: "320px"
  tab:
    textColor: "{colors.dust}"
    typography: "{typography.body}"
  tab-selected:
    textColor: "{colors.vellum}"
---

# Design System: marklongden.com

## Overview

**Creative North Star: "Ordered Chaos"**

Precise, nocturnal, emergent. The structure is strict: Garamond set with care, hairline rules, a square-cornered ledger dock, tables with tabular figures. Inside that order the work itself is allowed to run wild: dithered plates, native WebGPU flow and liquid heightfields, Game of Life gardens and live simulations that never settle. The frame holds still so the chaos inside it reads as deliberate.

The site lives at night by default. Black ground, near-black surfaces and brass ink carry every route except the essays, which open as ink on paper because long reading wants a page. The light theme is not a recolour; it inverts polarity, so the dither ramp runs from paper to oxblood and inverted panels take the whole alternate palette.

Depth works like layered paper. Most surfaces sit flat on a hairline rule, and when a sheet needs to come forward it lifts on a soft, warm shadow instead of a heavier border.

**Key Characteristics:**
- Five-stop dither ramp shared by every native WebGPU/WebGL2 renderer, plate bake and film.
- Garamond for voice, JetBrains Mono for metadata and data, nothing else.
- Brass is the only accent on dark; oxblood is the only accent on paper.
- Square or near-square corners; pills only for small status chips and Game of Life controls.
- Theme chosen per route, then by the reader; never by the OS.

## Colors

Warm metal on near-black at night, deep red ink on warm paper by day.

### Primary
- **Colophon Brass** (`colophon-brass`): the dark-theme accent. Links on hover, section numerals, current-page marks, the dock's registration squares and the third dither stop.
- **Polished Brass** (`polished-brass`): the strong accent. Focus rings, chart values and anything that must read brighter than body text.
- **Tarnished Brass** (`tarnished-brass`): the soft accent and second dither stop. Quiet emphasis that should not compete with the plates.
- **Oxblood** (`oxblood`): the light-theme accent, with **Deep Oxblood** (`deep-oxblood`) as its strong form and the darkest light-theme dither stop, and **Faded Oxblood** (`faded-oxblood`) as its soft form.

### Neutral
- **Night Black** (`night-black`): dark page ground and dither stop 0. Plates sit on it edgeless.
- **Page Black** (`page-black`): dark surfaces such as the essay sheet and figure pages. **Raised Black** (`raised-black`) sits one step above it for chips and nested fills.
- **Dock Black** (`dock-black`), **Dock Raised** (`dock-raised`), **Dock Hover** (`dock-hover`) and **Dock Line** (`dock-line`): the dark dock only. Neutral near-black fills with umber dividers.
- **Dock Paper Raised** (`dock-paper-raised`), **Dock Paper Hover** (`dock-paper-hover`) and **Dock Paper Line** (`dock-paper-line`): the light dock and the benchmark report. Rose-tinted fills and dividers over Sheet White.
- **Tier Black** (`tier-black`), **Tier Card** (`tier-card`), **Tier Hover** (`tier-hover`) and **Tier Line** (`tier-line`): every dark surface and divider on the benchmark report. Neutral blacks that let the gold letter blocks carry the colour.
- **Hairline Black** (`hairline-black`): dark dividers and borders. Strong borders use Umber Shadow.
- **Vellum** (`vellum`), **Parchment** (`parchment`) and **Dust** (`dust`): dark-theme text, strong, body and muted.
- **Paper** (`paper`), **Sheet White** (`sheet-white`) and **Paper Raised** (`paper-raised`): light ground, surface and raised surface. Paper is light dither stop 0.
- **Paper Hairline** (`paper-hairline`) and **Paper Rule** (`paper-rule`): light dividers and borders.
- **Ink** (`ink`), **Ink Body** (`ink-body`) and **Ink Muted** (`ink-muted`): light-theme text.

### Dither ramp
- Dark: Night Black, **Umber Shadow** (`umber-shadow`), Tarnished Brass, Colophon Brass, **Pale Gilt** (`pale-gilt`).
- Light: Paper, **Rose Paper** (`rose-paper`), **Dusty Rose** (`dusty-rose`), **Brick Oxblood** (`brick-oxblood`), Deep Oxblood.
- Transparent stop 0: dark home cards (Skills, Writing, Benchmarks) and the dark benchmark hero automaton bake stop 0 transparent so they sit directly on the live backdrop or surface; dark essay figures swap stop 0 for `--fig-page` (`page-black`).
- Charts: **Chart Brass** (`chart-brass`) and **Chart Stone Dark** (`chart-stone-dark`) on dark; **Chart Oxblood** (`chart-oxblood`) and **Chart Stone** (`chart-stone`) on paper. Grid lines are a faint neutral and axis lines reuse the dock rule. On `/benchmarks/agent-browsers/*`, product-identity series tokens (`--browser-*` and `--driver-*`) are scoped to `:root:has(main.bench)` in both themes for multi-series distinction while chrome, surfaces, tier blocks and winner emphasis stay on the site tokens.

### Named Rules
**The One Ramp Rule.** Every dithered surface reads its five stops from `src/app.css`. No renderer, plate or film carries its own palette.

**The Single Accent Rule.** Each theme has one accent family. Brass never appears on paper and oxblood never appears at night.

**The Life Exception.** The GPU drawing on `/game-of-life` is smooth, not dithered. Its ground and settled cells read the five stops, while its smoke, sparks and newborn cells use colours outside the ramp and the accent. See [ADR 0064](../docs/adr/0064-life-canvas-and-camera-architecture.md).

## Typography

**Display Font:** Cormorant Garamond (with Georgia)
**Body Font:** EB Garamond (with Georgia, Times New Roman)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, Menlo)

**Character:** Two Garamonds give the site a single literary voice: Cormorant for light, tall display lines and small-caps titles, EB Garamond for long reading. JetBrains Mono is the instrument panel beside it.

### Hierarchy
- **Display** (300, up to 100px via `min(17cqw, 100px)`, 0.9, uppercase): the home name. Italic Cormorant at 30px carries the strapline under it.
- **Headline** (600, 3rem, 1.12, small caps, 0.045em): essay titles. Benchmark report heroes use 600 Cormorant (`clamp(2.1rem, 3.4vw, 2.9rem)`, up to `3.5rem` on the summary cover, tight `-0.032em` tracking).
- **Title** (500, 2.05rem, 1.2): essay sections; report section headings use 600 at `2.05rem` (`1.15` line-height, `-0.02em` tracking).
- **Body** (400, 1.16rem, 1.78): all prose. Essays hold a reading measure of `min(52rem, 88ch)`.
- **Label** (400, 0.72 to 0.75rem, 0.2 to 0.3em tracking, uppercase): eyebrows, captions, dates, chip text and dock labels.
- **Data** (400, 0.78rem, tabular figures): numeric table cells and chart values, right-aligned.

### Named Rules
**The Mono Is Metadata Rule.** JetBrains Mono is for dates, labels, captions, numbers and code. Prose and headings stay in Garamond.

**The Self-Hosted Rule.** Fonts are variable WOFF2 files under `static/fonts`. A replaced font ships under a new filename, because `/fonts/*` is cached as immutable for a year.

## Layout

Content sits in centred shells with fluid gutters (`clamp(1.25rem, 4vw, 3rem)`). The home page alternates full-bleed bands (`#skills`, inverted `#blog`, `#benchmarks`, forced-dark `#contact` and footer); `#benchmarks` mirrors its card layout at `1024px` and wider. The essay sheet is a `64rem` shell holding a narrower reading column, flanked by a fixed right-edge `ReadingSpine` (tucked into the gutter at `1023px` and below) and `GoldLiquid` in gutters of `120px` or wider. Report bodies run to `76rem` beneath a fixed-height compact hero and a sticky sub-route tab bar; below `52rem` the automaton plate moves below the tab bar. Full-bleed art and covers own the first viewport, which is why navigation lives in a bottom-centred dock instead of a header.

Wide data tables scroll inside their own region with a sticky first column and a scroll-driven right-edge fade rather than widening the page. Numeric headers may wrap; a table wider than its column splits along a natural seam (results versus memory and CPU, detection versus tracking) instead of scrolling at desktop widths.

The dock stows on downward scroll at `700px` wide and below (after `120px` of scroll) and while a `[data-dock-clear]` element is on screen (the home footer wordmark and the benchmark closing footer).

## Elevation & Depth

Layered paper. Surfaces rest flat on hairline borders and tonal steps (Night Black, Page Black, Raised Black). A sheet that must come forward, such as the essay page, lifts on a soft warm shadow and does not also need a heavier border.

### Shadow Vocabulary
- **Paper lift** (`box-shadow: 0 2px 24px rgba(60, 45, 20, 0.18)`): the essay sheet, and any card or panel that should read as a sheet laid on the ground.
- **Focus ring** (`box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent-strong)`): every keyboard focus. Not decorative depth.

### Named Rules
**The One Lift Rule.** A lifted sheet uses the paper shadow or a border, never both stacked as a ghost card.

## Shapes

Near-square. The dock, its ledger panels and benchmark `.chart-figure` frames are fully square (`0px`), with brass registration squares at two corners of the dock. Tier boards, tier cards, recommendation cards and evidence cards use a `6px` radius, small controls and swatches `2px` to `4px`. Product logo tiles use `14px` (stacked `10px`) and the unfurled `ReadingSpine` panel uses `16px`. Pills (`999px`) are reserved for small status chips, bar tracks and Game of Life controls, with `50%` circles for author avatars and markers. Dithered art is rendered pixelated at a `3px` cell and never smoothed.

## Components

### Site dock (signature)
Brass Colophon ledger bar, bottom-centred on every route (`view-transition-name: site-dock`).
- **Shape:** square frame (`0px`), 1px border in Umber Shadow on dark and Dusty Rose on paper, `4px` inner padding, brass registration squares on two corners.
- **Closed:** Menu button with a three-line hamburger (becomes a cross when open), plus Back (inner routes), the theme toggle (all routes except `/singularity`, which forces dark) and Back to top (after one viewport of scroll). At `360px` and wider the bar grows to the right while holding existing controls steady.
- **Open:** a clip opens the ledger over `340ms` (`220ms` close) on `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`); the header, the four quadrants (Writing, Benchmarks, Experiments, Tools in two columns, one column at `500px` and below), the full-width Gallery row and the social foot strip (GitHub, LinkedIn, ITarchitects) rise `6px` over `240ms`, staggered by `25ms`.
- **Weave:** the header and Gallery row carry a `--dither-1` 3px-cell SVG mask thickening to the right; hovering Gallery spreads it `144px` further left in `6px` steps.
- **Current page:** `aria-current="page"` with a `5px` brass square beside its title.

### Reading spine (signature)
Fixed section rail along the right edge of essays, replacing top progress bars and chapter pills.
- **Resting:** a vertical stack of `2px` ticks (`16px` wide, `10px` at `<= 1023px`) that fill per section through `animation-timeline: view()` (with a `requestAnimationFrame` fallback); the active section's tick lengthens in accent colour.
- **Unfurled:** hover (on hover-capable pointers), `:focus-visible` or a first touch tap opens a `16px`-rounded surface panel (`--surface`, 1px `--border`) showing mono Roman numerals and serif section titles. On touch it becomes a scrollable drawer with `44px` rows stopping `76px` above the bottom to clear the dock.

### Benchmark navigation
Sticky `<nav aria-label="Benchmark results">` of `11` prerendered sub-route links (`/benchmarks/agent-browsers` plus ten sub-routes) below a fixed-height compact hero.
- **Style:** Garamond links in Dust; hover and the current route (`aria-current="page"`) turn Vellum (Ink on paper) with a `2px` accent underline.
- **Behaviour:** each link loads its canonical sub-route while holding the sticky bar in place; the active link scrolls horizontally into view inside a strip whose overflowing edges fade via scroll-driven CSS masks. Legacy `#fragment` links forward to their owning sub-route and open ancestor `<details>`.

### Tier lists
Ranked S-to-D boards on the benchmark report.
- **Frame:** `6px` radius, 1px `--dock-rule` border, `--tier-surface` background. Letter blocks take dither ramp stops 4 to 1 for S to C (`--tier-line` for D).
- **Cards:** fixed-width grid of `6px` cards on `--tier-card` (hover `--tier-hover`, `2px` lift), with `14px`-rounded local product logos (`10px` when stacked), serif name, mono rate readout and note. A "Show data table" disclosure sits below every board.

### Cards, chart figures and data tables
- **Chart figures:** square (`0px`) on `.bench` (`6px` default elsewhere), `--tier-surface` / `--surface` background, 1px `--border`, `1.1rem` padding (`0.9rem` bottom), mono title and optional named disclosures alongside the "Show data table" disclosure under every chart.
- **Other cards:** `6px` radius on `--tier-surface` / `--tier-card` (or `--surface` outside benchmarks); a lifted variant drops the border for the paper shadow.
- **Data tables:** sortable columns (via invoker commands with click fallback), sticky first column, tabular mono `.num` cells right-aligned in `--accent-strong` (or `--row` series colour), and horizontal scroll with a right-edge fade.

### Status chips
- **Style:** pill (`999px`), `--surface-2` (`--tier-card` on benchmarks) fill, 1px `--border-strong` (`--dock-rule`) border, mono label at `0.7rem` in Dust.
- **Use:** held, unsupported or needs-human states inside tables. Never as decoration.

### Links
- **Prose links:** inherit text colour (or accent inside essay prose) with a hairline underline that turns brass (or oxblood on paper) on hover.

### Plates, films and live surfaces
- **Plates:** baked dithered stills (`3px` cell, pixelated) that swap between dark and light bakes with the theme. Fine-pointer hover runs native WebGPU/WebGL2 shaders (`maelstrom` on home cards and the benchmark hero; `drapery` on dark essay plates, still in light mode). Clicking a listed plate opens `PlateGallery` with a `460ms` FLIP flight and ordered-dither dissolve (`300ms` close); dark open gallery sits over the live `FlowBackdrop`.
- **Plate morph:** navigating between Home and an essay runs a `460ms` `--ease-out` view transition morphing the visible card plate and title into the essay cover and heading.
- **Films:** dithered video that plays or pauses on a click or tap anywhere on the figure.
- **Backdrops:** `FlowBackdrop` runs behind Home and dark pages (except `/singularity` and `/game-of-life`); light Home mounts the dithered NGC 1300 `DitherGalaxy`; essays mount the pointer-reactive `GoldLiquid` heightfield behind gutters of `120px` or wider (`data-liquid-still` over the article).

## Do's and Don'ts

### Do:
- **Do** take every colour from the theme tokens so `.invert` and `[data-force-dark]` subtrees recolour for free.
- **Do** keep the dither cell at 3px and the ramp at five stops on every rendered surface.
- **Do** set numbers in JetBrains Mono with tabular figures, right-aligned.
- **Do** give every chart and tier board a data table.
- **Do** keep benchmark and report pages on the main system: Garamond type, Colophon Brass, and the tier surfaces over Night Black.
- **Do** build benchmark section navigation as canonical sub-route links with `aria-current="page"`, never hidden client-only tab panels.

### Don't:
- **Don't** style `body` or `html` from a route component; preloading a route's stylesheet would repaint whichever page is open.
- **Don't** pick the theme from `prefers-color-scheme`.
- **Don't** add `prefers-reduced-motion` guards; they were removed on purpose.
- **Don't** smooth or anti-alias dithered art.
- **Don't** introduce a third typeface or a second accent family.
- **Don't** add a page header bar; navigation belongs to the dock.
