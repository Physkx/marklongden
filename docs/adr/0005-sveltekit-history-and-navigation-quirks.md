# SvelteKit history, shallow routing and scroll restoration

Back availability and the open gallery plate live on each history entry in `App.PageState`. Two SvelteKit timing quirks are handled with macrotask deferral and a temporary `scrollBehavior: 'auto'`. A WebKit fault is handled by setting `history.scrollRestoration` again on each `hashchange`.

## Considered options

- Tracking one previous `from` URL for the Back control: rejected. Hash links skip `afterNavigate`, and during `popstate` the `from` entry can sit ahead of the current one.
- Restoring the reading position a second time after Back in Safari: rejected. WebKit still scrolled to the section after it.

## Details

- `App.PageState.plate` in `src/app.d.ts` holds the open plate name through shallow routing, so browser Back and iOS swipe-back close the gallery instead of leaving the page. No `plate` means closed.
- `App.PageState.canGoBack` is written per entry by `SiteDock.svelte` ([ADR 0080](0080-site-dock-and-command-palette.md)). In `onHashChange` the `replaceState` runs inside `setTimeout(..., 0)`, because SvelteKit finishes writing fragment-entry metadata in its own `hashchange` listener; tagging after it keeps Back available across forward hash navigation.
- `src/routes/+layout.svelte` sets `scrollBehavior = 'auto'` on `html` in `onNavigate` for `popstate` and for any change of page. A new page then opens at its own position instead of scrolling up from the last one, and history scroll restoration lands before SvelteKit restores anchor focus. A smooth scroll would still be near its start when focus samples it.
- `src/routes/+layout.svelte` sets `history.scrollRestoration = 'manual'` on every `hashchange`. SvelteKit sets it once, when its router starts, then restores positions itself. WebKit gives an entry made by a section link the default, `auto`, where Chromium and Firefox keep `manual`. On Back to that entry, Safari scrolled to the section heading 100 to 350 ms after SvelteKit had restored the reading position. Seen in WebKit 27.2.
- Removing the inline `scrollBehavior` is deferred with `setTimeout(..., 0)` in the `onNavigate` return callback, because SvelteKit queues anchor focus before `afterNavigate` callbacks run.
