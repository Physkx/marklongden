# Site dock and command palette

`src/lib/components/SiteDock.svelte`, mounted once in the root layout, is the site's only chrome: one pill centred at the bottom of every route holding Back (not on `/`), the site index toggle, Find, the theme toggle (not on `/singularity`) and, after a viewport of scroll, Back to top. The toggle opens the pill into a panel listing every page. Find, `/` and Ctrl or Cmd+K open `src/lib/components/CommandPalette.svelte`, a modal `<dialog>` that searches pages, essay and benchmark sections, plates, profiles and two actions. Both read `src/lib/content/site-index.ts`. They replaced `PageChrome.svelte` ([ADR 0006](0006-page-toolbar-behaviour.md)) once the site had more pages than a Back pill could reach.

## Considered options

- A traditional header: rejected by Mark. Pages open on full-bleed art and the essay cover, and a header would sit on both.
- Keeping Back and the toolbar in two corners: replaced. One pill gives the index and search a single home, at the cost of the bottom centre, where page furniture moved (see Details).
- The Popover API for the index panel: rejected. The panel grows out of the pill, so pill and panel share one shape element; Escape, an outside pointerdown and focus leaving the dock close it instead.
- A non-modal palette: rejected. `showModal()` makes the page inert, returns focus on close and handles Escape.
- A fuzzy-search library: rejected. About 60 entries need only the substring scorer below.

## Details

- `site-index.ts` is the single source for the panel groups, palette entries, the dock label (`sectionLabel`) and the benchmark section ids and labels that the benchmark page's section nav also renders.
- Back keeps the ADR 0006 semantics: it links to `/`, and a plain click calls `history.back()` when `page.state.canGoBack` is set. `afterNavigate` writes `canGoBack` per entry, from an in-app `from` or a same-origin referrer with `history.length > 1`. The hash handling is in [ADR 0005](0005-sveltekit-history-and-navigation-quirks.md).
- Up to 700px wide the dock stows after 120px of scroll when the reader scrolls down more than 14px, and returns on an upward scroll of more than 10px. It also stows while a `[data-dock-clear]` element intersects the viewport: the home footer wordmark and the benchmark closing section. `clearance()` reads `page.url.pathname`, so it re-runs when navigation swaps the watched element. An open dock never stows, and `:focus-within` keeps a stowed one visible. Stowing transitions `opacity`, `transform` and `visibility` over 240ms on `--ease-out`.
- `.dock-shape` (border colour) and `.dock-fill` (surface) overhang the dock by 64px on each side and are cut with `clip-path: inset(... round r)`, so the pill-to-panel change animates `clip-path` and never `width` or `height`. Opening runs 420ms, then the panel groups rise over 280ms, staggered 35ms from 110ms with `fill: 'backwards'`. Closing wipes back to the pill box in 280ms while the groups fade in 100ms.
- When Back or Back to top appears, or a route changes the label, `settle()` slides the pill's clip and its children from their old boxes over 220ms.
- Back to top grows the pill to the right. `.has-top` shifts the dock by half the new slot (`--shift`), so Back, the toggle, Find and the theme toggle hold still while scrolling shows or hides it, and the open panel keeps the pill at the same offset. A re-centring pill moved Back about 20px between rapid Back clicks whenever a hash traversal restored a scroll position across the one-viewport line. Below 360px wide the pill re-centres instead, because the shift would push a long label past the edge.
- A toggle opened from the keyboard (`event.detail === 0`) focuses the first panel link. Escape closes and returns focus to the toggle. Navigation collapses the panel instantly.
- `view-transition-name: site-dock`, with its animations off in `src/app.css`, holds the dock still during the plate morph ([ADR 0081](0081-reading-spine-and-plate-morph.md)).
- Both theme icons stay in the markup and CSS picks one from `:root[data-theme='light']`. The visible icon is the theme a click switches to.
- Under `@media (pointer: coarse)`, `::after` extends each target 4px past the button and the `/` hint hides. Under 420px the Find label hides; `aria-label="Find"` keeps the name.
- On `/singularity` the dock carries `data-force-dark` ([ADR 0001](0001-colour-system-and-theme-tokens.md)) and drops the theme toggle.
- The palette uses `closedby="any"`, with a backdrop-click fallback where `HTMLDialogElement.prototype` has no `closedBy`. `/` opens it when the reader is not typing; Ctrl or Cmd+K opens it anywhere and closes it again. Neither opens it while another modal dialog, such as the gallery, is open.
- The palette input is a combobox with `aria-activedescendant`. Options never take focus: `mousedown` is prevented on the listbox. Every term must appear in an entry's search text; each scores 3 at the start, 2 at a word start, 1 elsewhere, and 2 more when the title contains it. Groups follow the order of their best match. One highlight slides between rows over 120ms and jumps without a transition on a new query.
- The palette enters over 200ms and exits over 120ms through `@starting-style` and discrete `overlay` and `display` transitions. Its `::backdrop` takes literal colours, `rgb(0 0 0 / 62%)` and light `rgb(244 243 241 / 74%)`, because custom properties do not reliably inherit into `::backdrop`.
- Page furniture moved off the bottom centre: the home scroll cue aligns left at every width and hides at 700px and below ([ADR 0009](0009-home-page-layout-and-composition.md)), the `/game-of-life` `.hint` sits at `bottom: 76px`, and the `/singularity` `.greeting` clears the dock with `--dock-clearance: 6.75rem`.
