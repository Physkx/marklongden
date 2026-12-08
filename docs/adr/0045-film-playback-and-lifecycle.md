# Film components, colour films and playback

The essay has ten films, all rendered by `Film.svelte`. Seven play through `plateFilm`, quantised to the plate ramp: `fig-conway`, `fig-cycle`, `fig-metamorphosis`, `fig-painter`, `fig-regression`, `fig-scales` and `fig-tribar`. Three are colour films marked `colour: true` in `film-meta.ts`, played undithered through `colourFilm`: `fig-hopf`, `fig-hypergraph` and `fig-wave`. All three are light on black, where the ordered dither turns glow into mud. Both renderers sit on `filmPlayback` in `src/lib/attachments/film-playback.ts`, which manages playback, hooks, viewport gating, ready and playing semantics, controls and decoder teardown, and share the [figure control](0050-figure-control-overlay.md). `plateFilm` adds only WebGL rendering, the seam dissolve and context recovery; `colourFilm` attaches the shared playback controller to the component-owned video and checks readiness on `timeupdate`.

## Considered options

- Opening the gallery from a film: removed on 2026-11-29. Films stay out of `plates.ts`, and a click or tap anywhere on a film toggles play and pause.

## Component

- `Film.svelte` branches on the `FilmMeta` union in `film-meta.ts`: `colour: true` requires `w` and `h`. Each branch renders a non-interactive floor, `<div class="plate">` (the baked plate) or `<div class="still">` (`static/films/<name>-poster.webp`, the first frame), under a full-surface `<FigureControl>`. The floor covers no-JS, no GPU canvas, lost device, print, prerendered HTML and paused or not-yet-started states.
- `Film.svelte` throws if `name` is missing from `film-meta.ts` or `film-titles.ts`, or is a dithered film missing from `plate-sizes.ts`. Failing quietly would leave a dead control.
- `Film.svelte` renders the control only once the attachment returns its handles, so no dead overlay covers a plate without a GPU canvas.
- Inserted media starts at `opacity: 0` (`.plate :global(canvas)`, `.still video`) until `.ready`.
- The `.plate` floor shares the global theme rules with `Plate.svelte`. The `.still` floor sizes its box from the film's own `w` and `h` and sets `background-color: #000` under the poster, so the ground is black from first paint in both themes.
- Colour films carry their seam in the file, so `colourFilm` has no hold mode or wrap dissolve.

## Playback

- Videos are `muted` and `playsInline`, so `play()` needs no gesture, with `preload = 'none'` so films down the essay fetch nothing early. `plateFilm` keeps its `<video>` off-DOM as a decoder. `Film.svelte` renders the colour video in the still with `tabIndex = -1`, `aria-hidden`, `disablePictureInPicture`, no remote playback and no native controls.
- `observeActive` from `src/lib/viewport-gate.ts`, with `rootMargin: '200px'`, starts playback near the viewport and pauses decoder and loop when the figure leaves or the tab is hidden.
- `video.play().catch(() => {})` swallows autoplay refusal; the unstarted layer stays transparent over the floor.
- `onReadyChange(true)` waits for `video.currentTime > 0 && video.readyState >= 2`; earlier, the layer would show solid ink or an empty black box.
- `onPlayingChange` reports reader intent, not visibility: a film scrolled offscreen still reads as playing, so the control does not flicker down the page.
- `autoplay={false}` starts a figure paused with no media fetch until the reader presses play. Ambient figures autoplay (`fig-conway`, `fig-tribar`, `fig-hopf`, `fig-wave`, `fig-hypergraph`, `fig-regression`, `fig-cycle`); figures that tell a one-way story wait (`fig-scales`, `fig-metamorphosis`, `fig-painter`).
- `mode: 'once'` in `film-meta.ts` stops `fig-metamorphosis` after one pass, because it sits beside long text where redrawing pulls the eye. On `ended`, `rest()` leaves it paused on the finished engraving, and play runs `start()` then `wrap()`.
- Nothing replays on a timer. Autoplaying figures run until the reader stops them or they leave the viewport.
- Teardown runs `video.removeAttribute('src'); video.load();` before the component unmounts the element, which is what makes browsers release the decoder.
- There is no `prefers-reduced-motion` handling.
