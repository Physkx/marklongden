# Gallery flight, dither dissolve, stage and chrome

Opening and closing the gallery pairs a Web Animations FLIP flight of `.mount` with an ordered-dither canvas dissolve (`src/lib/dissolve.ts`), while document scroll is locked and the page stays still underneath. Once open, the canvas unmounts in favour of a CSS background, so resizing costs nothing.

## Considered options

- Measuring the clicked plate inside the gallery after opening: rejected, because opening hides the scrollbar and shifts the page first.
- A class on `<html>` for the scroll lock: rejected for saving and restoring inline `overflow` and `paddingRight`.
- Flying the exit plate back to `origin` after the reader moved to another slide: rejected because it misstates where that plate lives.
- Matching the exit to the entry (460ms) on an ease-in curve: replaced on 2026-11-30. The plate barely moved for the first third while the dissolve was already clearing, then slammed into its slot.
- `animation.reverse()` for a close mid-entry: rejected because the plate would accelerate into its slot.
- An opacity fade, CSS mask compositing or random dissolve order: rejected. Masks multiply alpha instead of stepping, so cells never arrive solid; a fixed Bayer rank gives monotonic coverage and a spreading weave.
- Palette colours passed from JavaScript: rejected. `dissolve` reads `getComputedStyle(canvas).color`, so colour stays in CSS.
- Fixed-width slides: rejected because plates run from 21:9 to 3:4.
- A counter written `IX / XIII`: rejected, because at `0.34em` tracking the space before the slash vanishes. It reads `Plate IX of XXVIII`.
- Descriptive `alt` on `<img class="art">`: rejected. `<h2 id="plate-title">` names the plate, so `alt=""` avoids announcing it twice.
- Hiding Back and Next at the ends: rejected for dimming, which avoids reflow and marks the end of the set.

## Flight

- `Plate.svelte` passes `event.currentTarget.getBoundingClientRect()` to `gallery.open()`, which stores it in `origin`; a shared-link arrival has `null` and skips the flight.
- `modal()` sets `overflow: hidden` on `html`, which `showModal()` alone does not do on iOS, and `paddingRight` to the scrollbar width so the page behind the dissolve does not shift. Both are restored on cleanup.
- `openedOn` records the opening index; `dismiss()` flies home only when `gallery.index === openedOn`.
- `travel()` uses one scale factor (`page.width / stage.width`) with `transform-origin: top left`, and cancels a finished entry so layout regains control.
- `ARRIVAL` flies in over 460ms on `cubic-bezier(0.2, 0.7, 0.2, 1)`. `RETURN` flies home over 300ms on the `--ease-out` curve ([ADR 0078](0078-motion-easing-token.md)), and the closing dissolve takes the same 300ms so plate and weave land together.
- A close during the entry flies home from the mount's current computed transform, swallowing the cancelled entry's rejection. `dismiss()` cancels the entry weave and closes `from` its current coverage, and `enter()` only sets `phase = 'open'` when not dismissing, so a mid-entry close never unmounts the field or fades the bar in.

## Dissolve

- The canvas buffer is the viewport divided by `CELL`, one alpha byte per cell, upscaled with `image-rendering: pixelated` like the plate bake.
- Opening uses cubic ease-out so the weave opens fast and settles; closing is linear so the page does not hesitate. Opening runs 460ms, closing 300ms.
- `dissolve()` returns `{ finished, coverage, cancel }`. `from` starts a run at a given coverage, and the first frame paints synchronously at `from`, so restarting on the same canvas never shows a cleared frame.
- While moving, `.gallery` and its backdrop stay transparent and non-current slides hide. `.field` sets `color: var(--surface-2)` for `dissolve` to read.
- Once open, the canvas unmounts and `.gallery` takes `background: var(--surface-2)`, one step off `--bg`, so plates get a printed edge without borders.

## Stage and chrome

- `.mount` width is `min(calc(100vw - var(--gutter) * 2), calc(var(--w) * 1px), calc((100dvh - var(--reserve)) * var(--w) / var(--h)))`, fitting both axes without upscaling past the slide file.
- `--reserve` (13rem, 15rem under 900px) leaves room for chrome, so tall plates such as `fig-ladder` fit on a laptop.
- Slides size to their artwork (`flex: 0 0 auto`); inactive slides sit at `opacity: 0.26`.
- `.art` omits `pixelated`: slides are continuous-tone engravings.
- `.close` and `.step` use the monospace uppercase of page labels. The corner `.dismiss` glyph duplicates the labelled Close for readers who reach for the top right.
- `.bar` and `.dismiss` are hidden and inert while moving. `.bar` fades in over 200ms on `--ease-out` once open and out over 120ms when leaving, so the caption is gone before the plate moves.
