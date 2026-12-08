# Brass Colophon site dock

The root layout mounts `SiteDock.svelte` on every route. Its bottom-centred ledger bar has a 0px corner radius, a ruled frame and two brass registration squares. The toggle always reads Menu beside a three-line hamburger. The current page is marked inside the open menu. This design removes Find, `CommandPalette.svelte` and its search entries. The site no longer handles the palette shortcuts (`/`, Ctrl+K and Cmd+K).

## Layout

- The header holds the home link and four squares from the dither ramp. Writing and Experiments share a two-column row (one column at 500px and narrower), with no dates on links. Below them, Gallery spans a full-width button row with only the Gallery label and a right-pointing arrow icon (no Open the gallery or plate-count text); Benchmarks stays out of the menu while unpublished. The social links (GitHub, LinkedIn and ITarchitects) occupy the foot strip with theme-adapted icons and no Elsewhere label.
- `site-index.ts` supplies the page and profile links, and the section data used by the reading spines. The current page link carries `aria-current="page"`, with a brass square beside its title in the grid.
- The open ledger spans the width of the frame. Its Menu button takes the remaining space, and the hamburger becomes a cross. Keyboard activation focuses the home link. Escape returns focus to Menu. An outside pointer press, focus leaving the dock or navigation closes the panel.
- The header alternative would have covered the full-bleed art and essay cover. Keeping the ledger at the bottom preserves those openings.

## Navigation and motion

- Back keeps the ADR 0006 semantics: it links to `/`, and a plain click calls `history.back()` when `page.state.canGoBack` is set. `afterNavigate` writes `canGoBack` per entry, from an in-app `from` or a same-origin referrer with `history.length > 1`. The hash handling is in [ADR 0005](0005-sveltekit-history-and-navigation-quirks.md).
- Up to 700px wide the dock stows after 120px of scroll when the reader scrolls down more than 14px, and returns on an upward scroll of more than 10px. It also stows while a `[data-dock-clear]` element intersects the viewport: the home footer wordmark and the benchmark closing section. `clearance()` reads `page.url.pathname`, so it re-runs when navigation swaps the watched element. An open dock never stows, and `:focus-within` keeps a stowed one visible. Stowing transitions `opacity`, `transform` and `visibility` over 240ms on `--ease-out`.
- The frame opens with a 340ms inset clip from the bar to a 4px outset so both registration squares are visible. The header, quadrants and foot rise 6px over 240ms, staggered by 25ms starting at 70ms. The closing clip takes 220ms. See [ADR 0078](0078-motion-easing-token.md).
- Back appears on inner routes. Back to top appears after a viewport of scroll. At widths of 360px and above the closed bar grows to the right, holding the existing controls in place. Changes to the closed frame and its controls settle over 200ms.
- `view-transition-name: site-dock` keeps the dock steady during the [plate morph](0081-reading-spine-and-plate-morph.md).
- The theme icon shows the theme the button switches to. On `/singularity` the dock uses [the forced dark tokens](0001-colour-system-and-theme-tokens.md) and omits that button. Coarse pointers gain 4px around each bar control, and print hides the dock.
- Page furniture moved off the bottom centre: the home scroll cue aligns left at every width and hides at 700px and below ([ADR 0009](0009-home-page-layout-and-composition.md)), the `/game-of-life` `.hint` sits at `bottom: 76px`, and the `/singularity` `.greeting` clears the dock with `--dock-clearance: 6.75rem`.
