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

<!-- impeccable:design-map -->
Name: marklongden.com
Colors: primary: colophon-brass #c9a86a; neutral: night-black #000000; dither: umber-shadow #503f24; data: chart-brass #b8913f; primary: polished-brass #e8cf9a; primary: tarnished-brass #96763f (+35 more in the sidecar)
Fonts: Cormorant Garamond (display, headline, title); EB Garamond (body); JetBrains Mono (label, data)
Radius: square 0px, hairline 2px, soft 4px, card 6px, panel 16px, pill 999px
North Star: "Ordered Chaos"
Rules:
- The One Ramp Rule. Every dithered surface reads its five stops from `src/app.css`.
- The Single Accent Rule. Each theme has one accent family.
- The Life Exception. The GPU drawing on `/game-of-life` is smooth, and its smoke, sparks and newborn cells use colours outside the ramp and the accent.
- The Mono Is Metadata Rule. JetBrains Mono is for dates, labels, captions, numbers and code.
- The Self-Hosted Rule. Fonts are variable WOFF2 files under `static/fonts`.
- The One Lift Rule. A lifted sheet uses the paper shadow or a border, never both stacked as a ghost card.
Elevation:
- Paper lift: 0 2px 24px rgba(60, 45, 20, 0.18)
- Focus ring: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent-strong)
Don't:
- Don't style `body` or `html` from a route component; preloading a route's stylesheet would repaint whichever page is open.
- Don't pick the theme from `prefers-color-scheme`.
- Don't add `prefers-reduced-motion` guards; they were removed on purpose.
- Don't smooth or anti-alias dithered art.
- Don't introduce a third typeface or a second accent family.
- Don't add a page header bar; navigation belongs to the dock.
Do:
- Do take every colour from the theme tokens so `.invert` and `[data-force-dark]` subtrees recolour for free.
- Do keep the dither cell at 3px and the ramp at five stops on every rendered surface.
- Do set numbers in JetBrains Mono with tabular figures, right-aligned.
- Do give every chart and tier board a data table.
- Do keep benchmark and report pages on the main system: Garamond type, Colophon Brass, and the tier surfaces over Night Black.
- Do build benchmark section navigation as canonical sub-route links with `aria-current="page"`, never hidden client-only tab panels.
Map: src/app.css
Map: static/fonts
Map: src/lib/components/SiteDock.svelte
Map: src/lib/components/ReadingSpine.svelte
Map: src/routes/benchmarks/agent-browsers/+layout.svelte
Full: .impeccable/design-full.md (read a section when you need its detail)
