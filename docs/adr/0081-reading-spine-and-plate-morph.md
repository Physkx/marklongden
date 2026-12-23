# Reading spine and plate morph

`src/lib/components/ReadingSpine.svelte` gives the essay a fixed column of ticks at the right edge, one per section. Each tick fills as the reader passes through its section, and the active one lengthens. Hover, keyboard focus or a first tap unfurls the section titles. `src/lib/plate-morph.ts` runs a view transition between the home writing card and its essay, so the card plate becomes the cover figure and the card title becomes the heading. Together they replaced `EssayNavigator.svelte`, its top progress rail and its chapter pill.

## Considered options

- Keeping the progress rail and chapter pill: replaced. The pill competed with the site dock ([ADR 0080](0080-site-dock-and-command-palette.md)) for the bottom of the screen, and the rail repeated what the spine shows.
- Scroll-driven fills with no fallback: rejected. Browsers without `animation-timeline` get a `requestAnimationFrame` fallback that writes `--p`.
- Cross-document view transitions (`@view-transition`): not applicable. SvelteKit navigates client-side, so `document.startViewTransition` inside `onNavigate` is the hook.
- A spine on the agent-browser benchmark: removed. Its sections sit in tabs, so only one section shows at a time.
- Naming every writing card: rejected. Only the plate and title of the essay being opened or left are named, and only when in the viewport, so nothing flies in from off screen.

## Details

- Entries come from `site-index.ts` (`essaySpine`). Links are plain `#id` anchors, so SvelteKit's hash history and Back keep working ([ADR 0005](0005-sveltekit-history-and-navigation-quirks.md)).
- Where `animation-timeline: view()` is supported, the attachment sets `view-timeline: --spine-N block` and `view-timeline-inset: 40% 59%` on each section and `timeline-scope` on `html`. Each fill declares `animation-timeline: var(--tl)` after the `animation` shorthand, which resets it, with `animation-range: cover 0% cover 100%`. The fallback computes `(line - top) / height` with the line at 40% of the viewport.
- The active section is the last one whose top is at or above that line, mirrored to `aria-current="location"`.
- Titles unfurl on hover inside `@media (hover: hover)`, on `:has(:focus-visible)` and on `.is-open`. `:focus-within` would hold the panel open after a mouse click leaves focus on a link. On touch the first tap opens 44px rows and centres the active one, and the second tap follows the link; Escape or a pointerdown outside closes. The open spine stops 76px above the bottom to clear the dock.
- Up to 1023px the spine sits 3px from the edge with 10px ticks so it stays inside the page gutter.
- The morph runs only between `/` and an essay route, when `startViewTransition` exists and the essay's `plate-<slug>` or `title-<slug>` (`data-morph`) is in view. The update callback clears the old names, resolves the `onNavigate` promise, awaits `navigation.complete` (SvelteKit restores scroll first), then names the same keys in the new page if they are visible. Smooth scrolling must be off for that ([ADR 0005](0005-sveltekit-history-and-navigation-quirks.md)), or an essay opens at the card's old scroll position with its cover out of view. Names are cleared when the transition finishes.
- The morph does not run when `popstate` has `hasUAVisualTransition`. The browser has already animated that Back or Forward, such as a swipe in Safari, and a second animation showed the page being left again.
- If the address has moved on before the update callback runs, the callback skips the transition and never resolves the `onNavigate` promise. SvelteKit commits a superseded navigation once that promise resolves ([sveltejs/kit#17492](https://github.com/sveltejs/kit/issues/17492)), so a quick Back left the essay on screen at `/`. Remove the check when SvelteKit rechecks its token after `onNavigate`.
- `view-transition-class` is the key prefix, so `::view-transition-old(*.plate)` and `::view-transition-new(*.plate)` keep plates `object-fit: cover` and pixelated.
- Groups run 460ms on `--ease-out`. The morph answers a click, so it follows the response rule in [ADR 0078](0078-motion-easing-token.md) and `--ease-in-out` stays deferred.
- The outgoing cover fades in 120ms. Its paper is wider than the card plate, so over the full 460ms it slid across the card text as a grey panel. The incoming cover keeps 460ms, in step with the page: at 120ms it was a bright slab on a page that had not changed colour yet.
- Both titles are `width: fit-content`, the essay heading centred with auto margins, so the title snapshot scales between text boxes instead of across a full column.
