# Film component and play and pause control

`src/lib/components/Film.svelte` renders every essay film. It owns the non-interactive floor and the one play and pause control. `film.colour` in `film-meta.ts` selects the floor: a colour film renders `<div class="still">` under `colourFilm`, and any other film renders `<div class="plate">` under `plateFilm`. The play button covers the whole figure, with a small glyph badge in the bottom-right corner. Play shows while paused; Pause shows on hover and keyboard focus, and stays visible as a smaller badge on devices without hover.

## Considered options

- Nesting the control inside a gallery `<button>`: rejected because a button inside a button is invalid HTML. Once films left the gallery on 2026-11-29, the control could cover the whole figure with one keyboard stop.
- Cancelling the post-click fade on `pointerleave`: replaced on 2026-11-30. It exposed the 200ms opacity transition from `:hover` back to rest and flashed the glyph as the cursor left.
- Separate `PlateFilm.svelte`, `ColourFilm.svelte` and `FigureControl.svelte`: merged into `Film.svelte` on 2026-11-30. The two players differed only in their floor and attachment, and the control had no other caller.

## Details

- `Film.svelte` takes `name`, an optional `class` and `autoplay`, which defaults to true. It throws if `name` is missing from `film-meta.ts` or `film-titles.ts`, if a colour film lacks `w` and `h`, or if a plate film is missing from `plate-sizes.ts`.
- The colour floor sizes its `aspect-ratio` from the film's `w` and `h` and shows `static/films/<name>-poster.webp` on a black ground. The plate floor sizes from `plate-sizes.ts` and sets `--plate-dark` and `--plate-light` for the global `.plate` theme rules.
- Both floors sit in `<div class={['film', className]}>`. The caller's class, such as `.fig-plate`, sizes the wrapper while the floor keeps its `aspect-ratio`.
- The control renders only once the attachment returns its handles, so no dead overlay covers a floor without WebGL or video.
- The `.overlay` button sits at `inset: 0` with `touch-action: manipulation` and no tap highlight, so a click or thumb tap on the picture toggles playback. A scored film has a separate speaker button above the overlay at bottom left. It stays visible during playback and reads `Mute <title>` or `Unmute <title>` from the actual media mute state. Its focus ring comes from the global `:focus-visible` rule.
- `aria-label` reads `Pause <title>` or `Play <title>` from `film-titles.ts`.
- The `.control` badge is 2.5rem square with a 1.35rem icon, inset 0.85rem from the bottom-right corner, on a `--fig-page` ground with a shadow, because artwork spanning the full ramp would swallow a bare glyph. Without hover, the playing badge shrinks to 1.625rem with a 1rem icon.
- A mouse click that starts playback keeps Pause visible for 500ms, then fades it over 500ms. It stays hidden until a mouse `pointerenter` or a new focus cancels the fade, so it returns only when the cursor leaves and comes back. An `$effect` cancels the fade when `playing` turns false, so a film that stops itself shows Play. Keyboard activation and devices without hover keep the visible cue.
- Opacity and scale transitions use `--ease-out` ([ADR 0078](0078-motion-easing-token.md)). The button keeps its press scale.
- `@media print` hides both controls.
