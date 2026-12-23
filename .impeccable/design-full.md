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
  tab:
    textColor: "{colors.dust}"
    typography: "{typography.body}"
  tab-selected:
    textColor: "{colors.vellum}"
---

# Design System: marklongden.com

## Overview

**Creative North Star: "Ordered Chaos"**

Precise, nocturnal, emergent. The structure is strict: Garamond set with care, hairline rules, a square-cornered ledger dock, tables with tabular figures. Inside that order the work itself is allowed to run wild: dithered plates, Game of Life gardens, singularity fields and simulations that never settle. The frame holds still so the chaos inside it reads as deliberate.

The site lives at night by default. Black ground, near-black surfaces and brass ink carry every route except the essays, which open as ink on paper because long reading wants a page. The light theme is not a recolour; it inverts polarity, so the dither ramp runs from paper to oxblood and inverted panels take the whole alternate palette.

Depth works like layered paper. Most surfaces sit flat on a hairline rule, and when a sheet needs to come forward it lifts on a soft, warm shadow instead of a heavier border.

**Key Characteristics:**
- Five-stop dither ramp shared by every renderer, plate bake and film.
- Garamond for voice, JetBrains Mono for metadata and data, nothing else.
- Brass is the only accent on dark; oxblood is the only accent on paper.
- Square or near-square corners; pills only for small status chips.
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
- Charts: **Chart Brass** (`chart-brass`) and **Chart Stone Dark** (`chart-stone-dark`) on dark; **Chart Oxblood** (`chart-oxblood`) and **Chart Stone** (`chart-stone`) on paper. Grid lines are a faint neutral and axis lines reuse the dock rule.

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
- **Headline** (600, 3rem, 1.12, small caps, 0.045em): essay titles.
- **Title** (500, 2.05rem, 1.2): essay sections and report section headings.
- **Body** (400, 1.16rem, 1.78): all prose. Essays hold a reading measure of `min(52rem, 88ch)`.
- **Label** (400, 0.72 to 0.75rem, 0.2 to 0.3em tracking, uppercase): eyebrows, captions, dates, chip text and dock labels.
- **Data** (400, 0.78rem, tabular figures): numeric table cells and chart values, right-aligned.

### Named Rules
**The Mono Is Metadata Rule.** JetBrains Mono is for dates, labels, captions, numbers and code. Prose and headings stay in Garamond.

**The Self-Hosted Rule.** Fonts are variable WOFF2 files under `static/fonts`. A replaced font ships under a new filename, because `/fonts/*` is cached as immutable for a year.

## Layout

Content sits in centred shells with fluid gutters (`clamp(1.25rem, 4vw, 3rem)`). The essay sheet is a 64rem shell holding a narrower reading column; report bodies run to 76rem. Full-bleed art and covers own the first viewport, which is why navigation lives in a bottom-centred dock instead of a header.

Wide data tables scroll inside their own region rather than widening the page. Numeric headers may wrap; a table wider than its column splits along a natural seam (results versus memory and CPU, detection versus tracking) instead of scrolling at desktop widths.

The dock stows on downward scroll below 700px wide and while a `[data-dock-clear]` element is on screen.

## Elevation & Depth

Layered paper. Surfaces rest flat on hairline borders and tonal steps (Night Black, Page Black, Raised Black). A sheet that must come forward, such as the essay page, lifts on a soft warm shadow and does not also need a heavier border.

### Shadow Vocabulary
- **Paper lift** (`box-shadow: 0 2px 24px rgba(60, 45, 20, 0.18)`): the essay sheet, and any card or panel that should read as a sheet laid on the ground.
- **Focus ring** (`box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent-strong)`): every keyboard focus. Not decorative depth.

### Named Rules
**The One Lift Rule.** A lifted sheet uses the paper shadow or a border, never both stacked as a ghost card.

## Shapes

Near-square. The dock and its ledger panels are fully square (0px) with brass registration squares at the corners. Cards and chart figures use a 6px radius, small controls 2 to 4px. The only round forms are 999px status chips and circular avatar or marker dots. Dithered art is rendered pixelated at a 3px cell and never smoothed.

## Components

### Site dock (signature)
Brass Colophon ledger bar, bottom-centred on every route.
- **Shape:** square frame (0px), 1px border in Umber Shadow on dark and Dusty Rose on paper, 4px inner padding, brass registration squares on two corners.
- **Closed:** Menu button with a three-line icon, plus Back, Back to top and the theme toggle as they apply.
- **Open:** a clip opens the ledger over 340ms on the `--ease-out` curve (`cubic-bezier(0.23, 1, 0.32, 1)`); header, Writing and Experiments quadrants, the Gallery row and the social foot rise 6px, staggered by 25ms.
- **Current page:** a brass square beside its title.

### Cards and chart figures
- **Corner Style:** 6px.
- **Background:** Tier Black on the benchmark report, Page Black on other dark pages, Sheet White on paper.
- **Border:** 1px Tier Line on the benchmark report, Hairline Black on other dark pages; a lifted variant drops the border for the paper shadow.
- **Internal Padding:** 1.1rem.
- **Data tables:** live behind a "Show data table" disclosure under each chart, so every figure stays inspectable.

### Status chips
- **Style:** pill, Tier Card fill, 1px Umber Shadow border, mono label at 0.7rem in Dust.
- **Use:** held, unsupported or needs-human states inside tables. Never as decoration.

### Tabs
- **Style:** Garamond labels in Dust; the selected tab turns Vellum with a brass underline.
- **Behaviour:** arrow keys, Home and End move between tabs; hidden panels stay findable in the browser's find-in-page search.

### Links
- **Prose links:** inherit text colour with a hairline underline that turns brass (or oxblood on paper) on hover.

### Plates and films
- **Plates:** baked dithered stills that swap between dark and light bakes with the theme and morph between pages with a view transition.
- **Films:** dithered video that plays or pauses on a click or tap anywhere on the figure.

## Do's and Don'ts

### Do:
- **Do** take every colour from the theme tokens so `.invert` and `[data-force-dark]` subtrees recolour for free.
- **Do** keep the dither cell at 3px and the ramp at five stops on every rendered surface.
- **Do** set numbers in JetBrains Mono with tabular figures, right-aligned.
- **Do** give every chart a data table.
- **Do** keep benchmark and report pages on the main system: Garamond type, Colophon Brass, and the tier surfaces over Night Black.

### Don't:
- **Don't** style `body` or `html` from a route component; preloading a route's stylesheet would repaint whichever page is open.
- **Don't** pick the theme from `prefers-color-scheme`.
- **Don't** add `prefers-reduced-motion` guards; they were removed on purpose.
- **Don't** smooth or anti-alias dithered art.
- **Don't** introduce a third typeface or a second accent family.
- **Don't** add a page header bar; navigation belongs to the dock.
