# Gallery dialog, snap track and history state

`src/lib/components/PlateGallery.svelte` is mounted once in `src/routes/+layout.svelte` and built on `<dialog>.showModal()` with a native CSS scroll-snap track. `GalleryState` in `src/lib/gallery.svelte.ts` takes open state and slide from browser history (`page.state.plate`), so Back and iOS swipe-back close the gallery with no extra listeners.

## Considered options

- An overlay or carousel library: rejected. `showModal()` gives top-layer stacking, focus trapping and an inert page; `scroll-snap-type: x mandatory` gives wheel and momentum scrolling.
- One gallery per page: rejected for one layout instance.
- Letting `<dialog>` close on Escape natively: rejected. It would remove the dialog mid-animation and leave `?plate=` over a closed gallery.
- Per-frame scroll arithmetic for the active slide: rejected for an `IntersectionObserver` with a centre-band root (`rootMargin: '0px -45% 0px -45%'`), accurate at any slide width.
- Recreating the track attachment for each slide: rejected. A fresh arrow each render would rebuild the observer.
- Settling history straight from the observer: rejected. `replaceState` makes Chromium cancel an in-flight smooth scroll, and mandatory snap pulls narrow viewports back a slide.
- Smooth scrolling for every jump: rejected. Mandatory snap abandons long smooth scrolls part way (`End` from plate I stopped nine plates in).
- Smooth scrolling from the keyboard: replaced on 2026-12-24. Keys should not wait on motion, and a second press during the glide aimed at the same plate and was lost.
- Writing history on every key press: rejected. WebKit throws a `SecurityError` after 100 `pushState` and `replaceState` calls in 10 seconds, and quick presses back and forth can pass that.
- A local open boolean beside history, or a module-level singleton: rejected. History already holds the state, and module state is shared across prerendered requests, so the instance goes through `createContext`.
- A history entry per slide: rejected so Back leaves the gallery in one step.
- Reading `page.url.searchParams` live: rejected. Shallow routing updates the address bar without republishing `page.url`.

## Dialog

- `oncancel` calls `event.preventDefault(); dismiss()`. Escape, both close buttons and mat clicks all go through `dismiss()` and `GalleryState.close()`.
- `modal()` focuses `.track` after `showModal()`, which would otherwise focus the corner close glyph and show a Chrome focus ring. `.track:focus-visible` drops its `box-shadow` because the focus is programmatic.
- `modal` is a stable function, not an inline arrow, and calls `enter` inside `untrack`. Reading `gallery.index` or `gallery.origin` reactively would re-enter the dialog on every settle and on close, flying settled plates in again.
- `track`, `field` and `dialog` are plain `let` references set by attachments (`snapTrack`, `keepField`, `modal`); no template reads them.
- `enter()` resets `phase = 'entering'` and `dismissing = false` each open, because the component outlives each visit. `enter()` and `dismiss()` await `tick()` after setting `phase`, so the conditional `<canvas class="field">` exists before `dissolve` runs.

## Snap track

- The component-local `snapTrack` owns the observer, scroll listener and settle timer for one opening. It reads `gallery.index` in `untrack` to set the opening `scrollLeft` once.
- It records the centred slide and resets a 120ms timer on scroll and observer events, calling `gallery.settle()` only once scrolling rests.
- Back and Next glide through `scrollToSlide()`. The arrow keys, `Home` and `End` go through `jumpToSlide()`, which moves `gallery.index` and the track together, so each press counts from the plate on screen. `.is-jumping` drops the slide fade until the settle timer fires, so the plate arrives at full opacity. Keys do nothing once the gallery is closing.
- `.track` has `padding-inline: 50vw` so end slides can centre, and `scroll-behavior: auto` so the opening jump does not animate.

## State

- `arrivalPlate()` reads `?plate=` once, guarded by `browser` because prerendering throws on `searchParams`, and accepts only names in `plateIndex`. The arrival clears on the first `open()`, `settle()` or `close()`.
- `isOpen`, `index` and `current` are `$derived` from `page.state.plate` and the arrival. `origin` is a plain `DOMRect | null` field: nothing renders from it.
- `open()` pushes `?plate=<name>` and marks the entry as pushed, so `close()` calls `history.back()`. A shared-link arrival was not pushed, so `close()` calls `replaceState(page.url.pathname, {})` instead of walking the reader off the site.
- `show()` moves `index` ahead of history by assigning to the `$derived`. The assignment lasts until the plate in history changes, so closing or settling clears it.
- `settle()` replaces `?plate=<name>` so the shareable URL follows the reader without growing history. It compares against the plate in history, not `index`, because a key press has already moved `index`.
- `setGallery` publishes one instance from the layout. The `browser` guard lives inside `GalleryState`, so context always holds a real instance.
