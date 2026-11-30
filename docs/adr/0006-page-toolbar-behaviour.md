# Page chrome: Back control and floating toolbar

`src/lib/components/PageChrome.svelte`, mounted once in the root layout, renders two fixed pills: a Back control at the bottom left on every route except `/`, and a toolbar at the bottom right with the theme toggle and, after a viewport of scroll, Back to top.

## Considered options

- Shrinking the home footer wordmark to leave room for the toolbar: rejected in favour of stowing the toolbar while a `[data-toolbar-clear]` element is in view.
- Unmounting the toolbar when stowed: rejected. It would tear down the `clearance` `IntersectionObserver`, and the toolbar would reappear and flicker against the watched element.
- Throttling scroll with `requestAnimationFrame`: unnecessary, because `<svelte:window bind:scrollY>` is already rAF-throttled.

## Details

- Back always links to `/`, so a no-JS or no-history visit still leaves. A plain click calls `history.back()` when `page.state.canGoBack` is set: the entry came from an in-app navigation, or from a same-origin referrer with `history.length > 1`. Its accessible name is Back.
- On viewports up to 700px, Back stows after 120px of scroll when the reader scrolls down more than 14px, and returns on an upward scroll of more than 10px.
- `showTop` needs a full viewport of scroll (`scrollY >= innerHeight && innerHeight > 0`).
- `clearance()` reads `page.url.pathname` so the attachment re-runs after client-side navigation swaps the watched element under the persistent layout.
- Both sun and moon icons stay in the markup and CSS picks one from `:root[data-theme='light']`, so toggling never changes the DOM. The visible icon is the theme a click switches to.
- Stowed pills transition `visibility` for 240ms with `opacity` and `transform` on `--ease-out`. `visibility` flips at the end, so the pill stays visible while fading and leaves the tab order once hidden. `:focus-within` keeps a stowed pill visible.
- Under `@media (pointer: coarse)`, `.pill-item::after` widens each tap target to 44px square without growing the pill.
- `/singularity` shows no toolbar: it forces the dark palette and has no scroll. Its Back pill carries `data-force-dark`.
