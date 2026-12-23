# Brass Colophon site dock

The root layout mounts `SiteDock.svelte` on every route. Its bottom-centred ledger bar has a 0px corner radius, a ruled frame and two brass registration squares. The toggle always reads Menu beside a three-line hamburger. The current page is marked inside the open menu. This design removes Find, `CommandPalette.svelte` and its search entries. The site no longer handles the palette shortcuts (`/`, Ctrl+K and Cmd+K).

## Layout

- The header holds the home link. Four quadrants (Writing, Benchmarks, Experiments and Tools) share a two-column grid (one column at 500px and narrower), with no dates on links; `/singularity` is unlisted, so Experiments lists only The Game of Life. Below them, Gallery spans a full-width button row with only the Gallery label and a right-pointing arrow icon (no Open the gallery or plate-count text). The social links (GitHub, LinkedIn and ITarchitects) occupy the foot strip with theme-adapted icons and no Elsewhere label.
- `site-index.ts` supplies the page and profile links, and the section data used by the reading spines. The current page link carries `aria-current="page"`, with a brass square beside its title in the grid.
- The open ledger spans the width of the frame. Its Menu button takes the remaining space, and the hamburger becomes a cross. Keyboard activation focuses the home link. Escape returns focus to Menu. An outside pointer press, focus leaving the dock or navigation closes the panel. On iPhone and iPad a link in the panel closes it before the page changes ([ADR 0005](0005-sveltekit-history-and-navigation-quirks.md)).
- The header alternative would have covered the full-bleed art and essay cover. Keeping the ledger at the bottom preserves those openings.

## Colour

- The dock has its own `--dock-*` surface and line tokens in `src/app.css`. In dark mode they are neutral near-black with umber lines. In light mode they are white and rose-tinted paper with dusty rose lines.
- The header and the Gallery row carry a `--dither-1` weave that thickens towards the right edge. Hovering Gallery spreads it 144px further left in 6px steps and moves the arrow 3px. Both sit inside `@media (hover: hover) and (pointer: fine)`, because a tap also triggers `:hover`. Colour hovers have no such guard. `weaveMask()` in `src/lib/dither.ts` builds it as an SVG mask on the 3px cell, so the colour follows the ramp when the theme changes and the cells stay sharp at any pixel density.

## Navigation and motion

- Back keeps the ADR 0006 semantics: it links to `/`, and a plain click calls `history.back()` when `page.state.canGoBack` is set. `afterNavigate` writes `canGoBack` per entry, from an in-app `from` or a same-origin referrer with `history.length > 1`. The hash handling is in [ADR 0005](0005-sveltekit-history-and-navigation-quirks.md).
- Up to 700px wide the dock stows after 120px of scroll when the reader scrolls down more than 14px, and returns on an upward scroll of more than 10px. It also stows while a `[data-dock-clear]` element intersects the viewport: the home footer wordmark and the benchmark closing section. `clearance()` reads `page.url.pathname`, so it re-runs when navigation swaps the watched element. An open dock never stows, and `:focus-within` keeps a stowed one visible. Stowing transitions `opacity`, `transform` and `visibility` over 240ms on `--ease-out`.
- A pointer opens the frame with a 340ms inset clip from the bar to a 4px outset so both registration squares are visible. The header, quadrants and foot rise 6px over 240ms, staggered by 25ms starting at 70ms. The closing clip takes 220ms. See [ADR 0078](0078-motion-easing-token.md).
- The keyboard opens and closes the panel with no motion, because a keyboard action should not wait for an animation. This covers Enter and Space on Menu and on Gallery, Escape, and tabbing out of the dock. The hamburger and cross swap at once too, so Menu and its panel answer together. A click with `event.detail === 0` came from the keyboard.
- Back appears on inner routes. Back to top appears after a viewport of scroll. At widths of 360px and above the closed bar grows to the right, holding the existing controls in place. When the frame expands around the viewport centre, the hamburger and Menu label keep the closed bar's half-cell offset so they stay still.
- Changes to the closed frame and its controls settle over 200ms using `transform`, `opacity` and `clip-path` only. Animating `width` forced a layout on every frame: 12 per change on the benchmark data page, now 1. It also squeezed the bar unless the bar's width was pinned, which made the Menu label jump 19.5px and the theme icon 39px.
  - The frame takes its final size at once and only translates. It draws the left border and the top-left square.
  - `.dock-ground` draws the surface and the top and bottom borders, and scales horizontally from the old width. Those borders keep their thickness under `scaleX`; side borders would not, so `.dock-edge` draws the right border and the bottom-right square and slides instead. Both use the frame's curve, so they meet on the moving edge whether the frame grows or shrinks.
  - While the frame grows, a clip on the bar follows the moving edge.
  - `measureBar()` reads the box from `.dock-ground`, whose rectangle matches the visible frame when a change interrupts another.
  - The frame's transform animation runs even when the frame holds still. Without it, Chromium at a pixel density of 2 kept the controls rasterised at their old position and drew the rule beside Back to top twice as thick.
- `view-transition-name: site-dock` keeps the dock steady during the [plate morph](0081-reading-spine-and-plate-morph.md).
- The theme icon shows the theme the button switches to. On `/singularity` the dock uses [the forced dark tokens](0001-colour-system-and-theme-tokens.md) and omits that button. Coarse pointers gain 4px around each bar control, and print hides the dock.
- Page furniture moved off the bottom centre: the home scroll cue sits at the right of the portrait column and hides at 700px and below ([ADR 0009](0009-home-page-layout-and-composition.md)), the `/game-of-life` `.hint` sits at `bottom: 76px`, and the `/singularity` `.greeting` clears the dock with `--dock-clearance: 6.75rem`.
