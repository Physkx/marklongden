# Gallery flight, dither dissolve, stage and chrome

Opening and closing the gallery pairs a Web Animations FLIP flight of `.mount` with an ordered-dither canvas dissolve (`src/lib/dissolve.ts`), while document scroll is locked and the page stays still underneath. Once open, the canvas unmounts in favour of the live flow backdrop in dark mode and a CSS background in light mode.

## Considered options

- Measuring the clicked plate inside the gallery after opening: rejected, because opening hides the scrollbar and shifts the page first.
- A class on `<html>` for the scroll lock: rejected for saving and restoring inline `overflow` and `paddingRight`.
- Flying the exit plate back to `origin` after the reader moved to another slide: rejected because it misstates where that plate lives.
- Matching the exit to the entry (460ms) on an ease-in curve: replaced on 2026-11-30. The plate barely moved for the first third while the dissolve was already clearing, then slammed into its slot.
- `animation.reverse()` for a close mid-entry: rejected because the plate would accelerate into its slot.
- Flying a copy of the plate outside the track: rejected because swapping it for the real one can flash.
- Switching the track's `overflow` during the flight: rejected. `overflow-y: visible` beside a scrolling `overflow-x` computes to `auto`, so it still clips.
- Spanning the track over both dialog rows with `subgrid`: rejected. WebKit leaves a grid scroller's end padding out of its scroll width, so the last plate could not centre.
- An opacity fade, CSS mask compositing or random dissolve order: rejected. Masks multiply alpha instead of stepping, so cells never arrive solid; a fixed Bayer rank gives monotonic coverage and a spreading weave.
- Palette colours passed from JavaScript: rejected. `dissolve` reads `getComputedStyle(canvas).color`, so colour stays in CSS.
- A flat `--surface-2` mat in dark mode: replaced on 2026-12-23 by the site's flow backdrop.
- A second flow canvas inside the dialog: rejected. It would run two WebGL contexts and restart the trail on every open.
- Fixed-width slides: rejected because plates run from 21:9 to 3:4.
- A counter written `IX / XIII`: rejected, because at `0.34em` tracking the space before the slash vanishes. It reads `Plate IX of XXVI`.
- Descriptive `alt` on `<img class="art">`: rejected. `<h2 id="plate-title">` names the plate, so `alt=""` avoids announcing it twice.
- Hiding Back and Next at the ends: rejected for dimming, which avoids reflow and marks the end of the set.

## Flight

- `Plate.svelte` passes `event.currentTarget.getBoundingClientRect()` to `gallery.open()`, which stores it in `origin`; a shared-link arrival has `null` and skips the flight.
- `modal()` sets `overflow: hidden` on `html`, which `showModal()` alone does not do on iOS, and `paddingRight` to the scrollbar width so the page behind the dissolve does not shift. Both are restored on cleanup.
- `openedOn` records the opening index; `dismiss()` flies home only when `gallery.index === openedOn`.
- `travel()` uses one scale factor (`page.width / stage.width`) with `transform-origin: top left`, and cancels a finished entry so layout regains control.
- The track clips whatever leaves its box, so `.track` reaches a full screen below its grid row with `padding-bottom: 100dvh` and a matching negative margin. The row, the slides and the bar keep their places, and a plate low on the screen flies whole. `.gallery` uses `overflow: clip` so focus cannot scroll the dialog into that extra height.
- `ARRIVAL` flies in over 460ms on `cubic-bezier(0.2, 0.7, 0.2, 1)`. `RETURN` flies home over 300ms on the `--ease-out` curve ([ADR 0078](0078-motion-easing-token.md)), and the closing dissolve takes the same 300ms so plate and weave land together.
- A close during the entry flies home from the mount's current computed transform, swallowing the cancelled entry's rejection. `dismiss()` cancels the entry weave and closes `from` its current coverage, and `enter()` only sets `phase = 'open'` when not dismissing, so a mid-entry close never unmounts the field or fades the bar in.

## Dissolve

- The buffer holds one pixel per `CELL` and scales up with `image-rendering: pixelated`. The WebGPU fragment shader in `dissolve.wgsl` reconstructs the 64 ranks of `BAYER8` and covers ranks below `ceil(coverage * 64)`. The Canvas 2D fallback uses the original matrix.
- Opening uses cubic ease-out over 460ms. Closing is linear over 300ms. The returned handle exposes `finished`, `coverage` and `cancel`. A reversal paints the current coverage synchronously so it can never reveal a cleared field.
- Hover, pointer down or focus on a plate button fetches its gallery artwork, so the plate is there to fly instead of appearing after an empty flight. The same event warms one WebGPU surface. The dialog keeps it until dismissal. It expires after eight seconds with no dialog or further warm-up. A cold entry starts on Canvas 2D and switches when the GPU is ready. Losing the device keeps the same coverage and clock on Canvas 2D. `?webgl` forces Canvas 2D for the entire flight.
- While moving, the dialog and its backdrop stay transparent and hide non-current slides. The field gets its colour from the CSS mat, `--surface-2` in light mode and `--bg` in dark mode. A theme change refreshes that colour without restarting the flight.
- In dark mode, `+layout.svelte` gives `PlateGallery` the current flow backdrop. Each weave frame reads the latest backing so it cannot reuse a disposed canvas or texture. On the shared high-performance device the flow's final distortion pass also draws into a texture for the weave. This leaves the simulation, trail and clock untouched. Reading a previously presented WebGPU canvas can return an empty image.
- The WebGL2 fallback keeps `preserveDrawingBuffer: true` so a WebGPU weave can copy its canvas. Before Canvas 2D copies a WebGPU backdrop, it asks the flow to repaint its final pass into the current canvas texture, including on display frames between simulation steps. It composites the live canvas over covered cells with `source-atop`.
- When the flow canvas loses its WebGL context, `FlowBackdrop.svelte` hides the canvas at once and rebuilds the renderer on `webglcontextrestored`. A lost opaque canvas composites white after a resize, so the black `.flow-backdrop` layer shows until the first restored frame.
- Once open, the canvas unmounts. In light mode `.gallery` takes `background: var(--mat)`, one step off `--bg`, so plates get a printed edge without borders. In dark mode `.gallery` stays transparent and `.flow-backdrop` rises to `z-index: 100`, above the dock, so its opaque layer covers the page. Dark routes without a flow backdrop fall back to `--bg`.
- `.flow-backdrop` is `100vw` wide so the scroll lock removing a scrollbar does not resize the canvas and clear the trail.

## Stage and chrome

- `.mount` width is `min(calc(100vw - var(--gutter) * 2), calc(var(--w) * 1px), calc((100dvh - var(--reserve)) * var(--w) / var(--h)))`, fitting both axes without upscaling past the slide file.
- `--reserve` (13rem, 15rem under 900px) leaves room for chrome, so tall plates such as `fig-ladder` fit on a laptop.
- Slides size to their artwork (`flex: 0 0 auto`); inactive slides sit at `opacity: 0.26`.
- `.art` omits `pixelated`: slides are continuous-tone engravings.
- `.close` and `.step` use the monospace uppercase of page labels. The corner `.dismiss` glyph duplicates the labelled Close for readers who reach for the top right.
- `.bar` and `.dismiss` are hidden and inert while moving. `.bar` fades in over 200ms on `--ease-out` once open and out over 120ms when leaving, so the caption is gone before the plate moves.
