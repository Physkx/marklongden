# Game of Life canvas and camera

`src/lib/attachments/life-garden.svelte.ts` draws Life on a 2D canvas, sharing the five-stop palette with the baked plates through `readRamp` and `observeTheme`. It pauses through `observeActive` and re-measures through a `ResizeObserver`. A coarse pointer (`(pointer: coarse) and (hover: none)`) runs a viewport-sized torus with wrapping splats. A fine pointer runs a fixed `WORLD_COLS` x `WORLD_ROWS` (1280x720) world with clipping splats and a zoom camera. Pointer, pinch and wheel input live in `attachCameraInput` (`src/lib/attachments/life-camera-input.ts`).

## Considered options

- three.js: rejected. Life is a binary grid on integer coordinates, which a 2D canvas draws without WebGL setup.
- A contain-fit zoom floor: rejected. `fitScale` is cover (`Math.max`), so zooming out never shows paper outside the world.

## Camera

- Every dither cell is `CELL` (3 CSS px) on every screen with no `devicePixelRatio` scaling, matching the plates at layout size. The camera scales the pattern; the paper grain never scales.
- `clampCamera` clamps `scale` before `viewLeft` and `viewTop`. The upper bound is the viewport's opening span, raised to `fitScale` on extreme aspect ratios so the range cannot invert.
- `CLEARING_A` (170) and `CLEARING_B` (96) put the largest default view (213x120 cells on 4K at scale 6) at `d = 0.887` inside the empty glade, so no soup shows in the opening corners. Density smoothsteps to `SOUP_DENSITY` between 1 and `CLEARING_FEATHER` (1.55).
- `ZOOM_WHEEL_K` (0.001625) turns a 100px wheel notch into a 15% scale step. Line and page `deltaMode` events are converted with `WHEEL_LINE_PX` (16) and `WHEEL_PAGE_PX` (800). Zoom eases toward its target with `ZOOM_ANIM_TAU` (0.12s).
- When `measureCamera` crosses a `spanFor` breakpoint, `scale` and its target are multiplied by `nextDefault / defaultScale`, so the relative zoom and readout stay put.
- `snapEnteredTone` sets cells that just entered the ease window to their current target tone, so a fast zoom-out does not reveal stale cells that then pop.
- Pinch locks onto one pair (`pinchIdA`, `pinchIdB`). Extra pointers are tracked but never drive zoom; when one of the pair lifts, `rebasePinch` pairs the survivor with another pointer.

## Removed

The strip mode that ran behind the essay is removed, along with its `mode`, `tempo` and `inkCap` options: the essay backdrop moved to the liquid overlay (see [ADR 0012](0012-essay-figures-and-typography.md)) and `/game-of-life` is the only caller.
