# Film components, colour films and playback

The essay has ten films, all rendered by `Film.svelte`. `plateFilm` quantises `fig-conway`, `fig-cycle`, `fig-metamorphosis`, `fig-painter`, `fig-regression`, `fig-scales` and `fig-tribar` to the plate ramp. `colourFilm` plays `fig-hopf`, `fig-hypergraph` and `fig-wave` undithered. These have `colour: true` in `film-meta.ts`. All three are light on black, where the ordered dither turns glow into mud. Both renderers sit on `filmPlayback` in `src/lib/attachments/film-playback.ts`, which manages playback, hooks, viewport gating, ready and playing semantics, controls and decoder teardown, and share the [figure control](0050-figure-control-overlay.md). `plateFilm` adds the dithered GPU rendering, the seam dissolve and surface recovery; `colourFilm` attaches the shared playback controller to the component-owned video, checks readiness on `timeupdate` and presents each decoded frame through WebGPU.

## Considered options

- Opening the gallery from a film: removed on 2026-11-29. Films stay out of `plates.ts`, and a click or tap on the picture toggles play and pause.
- A trial with `copyExternalImageToTexture` gave the same pixels as `importExternalTexture` and needs an intermediate texture and an upload per frame.
- A colour canvas sized to its box in device pixels drifted at a fractional box height. Its sampling grid differed from the video's. Wave at 2x measured a mean error of 0.44 of 255, against 0.15 at the film's own size.
- The decoder stays in the page. Losing the GPU uncovers the playing video without showing the poster or restarting the film.

## Component

- `Film.svelte` branches on the `FilmMeta` union in `film-meta.ts`: `colour: true` requires `w` and `h`. Each branch renders a non-interactive floor, `<div class="plate">` (the baked plate) or `<div class="still">` (`static/films/<name>-poster.webp`, the selected poster frame), under a full-surface play button. The floor covers no-JS, no GPU canvas, lost device, print, prerendered HTML and paused or not-yet-started states.
- `Film.svelte` throws if `name` is missing from `film-meta.ts` or `film-titles.ts`, or is a dithered film missing from `plate-sizes.ts`. Failing quietly would leave a dead control.
- `Film.svelte` renders the control only once the attachment returns its handles, so no dead overlay covers a plate without a GPU canvas.
- Inserted media starts at `opacity: 0` (`.plate :global(canvas)`, `.footage`) until `.ready`. `.footage` holds the colour video and its canvas, so both fade in as one layer over the poster.
- The `.plate` floor shares the global theme rules with `Plate.svelte`. The `.still` floor sizes its box from the film's own `w` and `h` and sets `background-color: #000` under the poster, so the ground is black from first paint in both themes.
- Colour films carry their seam in the file, so `colourFilm` has no hold mode or wrap dissolve.

## Colour film presentation

- `src/lib/shaders/colour-film.ts` imports the playing video as an external texture and draws it once per decoded frame on the shared low-power device. The module loads only when WebGPU and decoded frame callbacks exist, the film is near the viewport and a decoded frame is ready. The canvas takes the film's own pixel size and the browser scales it, as it does the video.
- The canvas stays hidden until its device, pipeline and first frame have validated. `colourFilm` then draws the current frame and reveals it in the same task.
- `will-change: transform` on the canvas makes Chromium snap it to device pixels as it snaps the video. Without it, Wave at a real 1.5x or 1.75x scale shifts by part of a pixel.
- `requestVideoFrameCallback` drives drawing, so a paused film draws nothing. A `seeked` listener draws too, because after a seek or loop the frame callback can run before `readyState` reaches 2.
- Drawing stops, and a pending build is released, when the film leaves the viewport or the tab is hidden.
- `?webgl`, no WebGPU, a software adapter, no `requestVideoFrameCallback`, a failed import or a lost device all leave the native video visible. A film that lost WebGPU tries again when it next enters the viewport.
- `data-backend` on `.still` reads `webgpu` or `video` for the visible layer, and is absent while only the poster shows.

The first comparison on 2026-12-23 used Chromium 160 on an NVIDIA GPU. Against native video, 18 paused frames at each of 1x, 2x, 3x and a real 1.5x scale had a mean error of at most 0.2 of 255, with at least 99.9% of samples within 3. Playwright's emulated fractional ratios place the two layers up to half a pixel apart, so test those with `--force-device-scale-factor`.

## Delivery

- `film-playback.ts` loads `/film/<name>.mp4`, a Worker route in `src/routes/film/[name].mp4/+server.ts` that answers `Range` requests with `206`. Cloudflare static assets ignore `Range` and answer `200` with the whole file, which leaves a browser nothing to seek in: First Light could not jump or reach its end. Safari documents range support as a requirement for video.
- The route reads the file through the `ASSETS` binding and streams the asked-for part with `src/lib/byte-range.ts`. It copies in 256 KiB steps through one reused buffer, so a seek near the end of a 26 MB film stays cheap in CPU. A request for the whole file passes the asset body straight through.
- `vite.config.ts` measures `static/films/*.mp4` at build time and passes the sizes in as `FILM_BYTES`, because the asset response is not guaranteed to carry a length. Names missing from it get `404`.
- The files stay in `static/films/` and remain reachable at `/films/<name>.mp4`. The route has its own path so that no static file shadows it and `wrangler.jsonc` needs no `run_worker_first` entry. Posters still load from `/films/`.
- `vite dev` serves ranges itself, so there the route redirects to the static file.

## Playback

- All videos use `playsInline` and `preload = 'none'`. Silent films stay muted. A scored film starts unmuted and waits for an explicit Play, even when the caller omits `autoplay={false}`. Its sound button can mute or unmute before or during playback. `plateFilm` keeps its `<video>` off-DOM as a decoder. `Film.svelte` renders the colour video in the still with `tabIndex = -1`, `aria-hidden`, `disablePictureInPicture`, no remote playback and no native controls.
- `observeActive` from `src/lib/viewport-gate.ts`, with a 200px margin for silent films and zero margin for scored films, starts playback near the viewport and pauses decoder and loop when the figure leaves or the tab is hidden. The last entry in a batch gives the current intersection. Using the first can strand a visible film on its poster after fast scrolling. Queued entries after teardown are ignored.
- A refused `play()`, such as autoplay in iOS Low Power Mode, rests the film, so the control offers Play and the unstarted layer stays transparent over the floor. `AbortError` is ignored, because scrolling away pauses a film that is still starting.
- `onReadyChange(true)` waits for `video.currentTime > 0 && video.readyState >= 2`. A scored colour film reveals its intentional black opening immediately on `playing` so the poster fade cannot obscure the point at 0.4 seconds.
- `onPlayingChange` reports reader intent unless the browser refuses playback, never visibility: a film scrolled offscreen still reads as playing, so the control does not flicker down the page.
- `autoplay={false}` starts a figure paused with no media fetch until the reader presses play. Ambient figures autoplay (`fig-conway`, `fig-tribar`, `fig-hopf`, `fig-wave`, `fig-regression`, `fig-cycle`); figures that tell a one-way story wait (`fig-hypergraph`, `fig-scales` `fig-metamorphosis`, `fig-painter`).
- `mode: 'once'` in `film-meta.ts` stops `fig-metamorphosis` after one pass, because it sits beside long text where redrawing pulls the eye. On `ended`, `rest()` leaves it paused on the finished engraving, and play runs `start()` then `wrap()`.
- First Light uses `mode: 'once'` and the colour video has no native loop. At the end it rests and returns to the poster. Play starts again from the beginning with the reader's current sound choice.
- Nothing replays on a timer. Autoplaying figures run until the reader stops them or they leave the viewport.
- Teardown runs `video.removeAttribute('src'); video.load();` before the component unmounts the element, which is what makes browsers release the decoder.
- There is no `prefers-reduced-motion` handling.
