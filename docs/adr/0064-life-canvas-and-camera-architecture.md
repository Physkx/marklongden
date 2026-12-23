# Game of Life canvas and camera

`src/lib/components/LifeGarden.svelte` steps Life on the CPU and draws it as liquid metal on a moving fluid, which only the pointer stirs. It pauses through `observeActive` and re-measures through `observePixelSize`. A coarse pointer (`(pointer: coarse) and (hover: none)`) runs a viewport-sized torus with wrapping splats. A fine pointer runs a fixed `WORLD_COLS` x `WORLD_ROWS` (1280x720) world with clipping splats and a zoom camera. Pointer, pinch and wheel input live in `attachCameraInput` (`src/lib/attachments/life-camera-input.ts`).

## Renderers

The board is the only game state. A renderer reads it, so one can replace the other at any moment without disturbing the game. `data-backend` on the bed reads `webgpu` or `webgl2` while a GPU version runs.

1. WebGPU, with no library: the same 13 passes as WebGL 2 in `src/lib/shaders/life-flow.wgsl`, run by `life-flow-webgpu.ts`. It takes a hardware device through `createGpuSurface` and builds its pipelines asynchronously, because building them in one go held up a frame for about 130 ms.
2. WebGL 2, with no library: 13 passes in `src/lib/shaders/life-flow.frag.glsl`, run by `life-flow-webgl2.ts`. It loads when WebGPU cannot start or its device is lost.
3. The dithered 2D canvas. It stays mounted under the GPU version and takes the pointer input, but it is transparent and undrawn until it is needed. It appears when neither GPU version can run, or when one has not started within `GPU_WAIT_MS` (5 s). It shares the five-stop palette with the baked plates through `readRamp` and `observeTheme`.

Both GPU versions share `life-flow.ts`, which holds the constants (`LOOK`), frame uniforms, texture sizes, noise and pacing, so change the WGSL and GLSL passes together.

The grouping of sums and products in the WGSL `velocity`, `divergence`, `project`, `dye` and `brush` code is deliberate. It follows the order the WebGL 2 compiler evaluates them in. The fluid amplifies a last-bit rounding difference: with the GLSL text copied across unchanged, a stroke left up to 0.8% of pixels more than 2 levels of 255 apart within 150 frames.

## Falling back

- Software rendering keeps the 2D canvas. WebGPU refuses a fallback adapter. For WebGL 2 the renderer's name decides it, because `failIfMajorPerformanceCaveat` let SwiftShader through at about 430 ms a frame.
- After a one-second warm-up the driver averages frame time over 1.5 s windows. Above 24 ms it drops the resolution to 0.7, then 0.5. A drop that saves less than 15% is undone and pacing stops, because pixel count is not what holds the rate. A machine that stays above 70 ms returns to the 2D canvas.
- The first lost device or context rebuilds on WebGL 2 over a bare ground. The second leaves the 2D canvas running for the visit.
- `?webgl` skips WebGPU and the software check and is never dropped for speed, so the browser suite can draw WebGL 2 without a GPU.

## Look

The GPU version is continuous-tone. The ground and settled cells take their colour from the five stops. Smoke, sparks and newborn cells use shader constants, which makes this page the exception in `DESIGN.md` to the ramp, accent and 3px rules. Dark adds light to black, with bloom kept faint (`BLOOM` 0.12) so a settled cell has a thin warm rim; 0.5 put it in a wide halo. Light lays the same passes down as ink on paper.

Both GPU drivers use a 14-slot frame block. Slot 8 describes the centre and radius of the planted cells. The ramp starts at slot 9. The fluid reads the blue channel of the state texture for planted births and deaths.

Only the pointer makes smoke, through its stroke and the cells it plants or clears. Cells that the game changes flash and throw sparks but leave the fluid alone, so a trail looks the same running or paused. `LifeGarden` reports each planting through `flow.plant`, and the shader marks the births and deaths within `BRUSH_RADIUS` of it in that frame.

Smoke is gone within five seconds. The dye texture's fourth channel carries each puff's remaining life, which runs out after `SMOKE_LIFE` (4 s) of real time at every zoom level. The other second covers the smoke a planted cell still gives off. The exponential fade this replaced left pale smoke on paper for 8 to 10 s.

## Considered options

- The 2D canvas as the only renderer: replaced. It suits a binary grid, but light, fluid and bloom need shaders.
- The 2D canvas on screen while the GPU version loads: replaced. Every visit opened on about half a second of dithered cells that then changed style. The bed now stays bare and the GPU version fades in from the page ground.
- A three.js WebGPU version: built, then removed. It drew the same picture at the same frame rate, but took the page from 118 KB of JavaScript to 343 KB and started about 0.17 s later. The native version downloads 13 KB compressed against 12 KB for WebGL 2, and a browser loads only the one it uses. Every shader change is still made twice.
- three.js's own WebGL 2 backend: rejected. It would download 228 KB compressed to draw what 9 KB draws without it.
- Smoke from every birth and death: replaced. A busy board hid the cells and the pointer's trail under it.
- Smoke from the stroke alone: rejected. The cells the pointer plants make about a quarter of the trail.
- Stepping Life on the GPU: rejected. Input, seeds, counters and the 2D canvas all read the CPU board. [Stepper](0060-life-pure-module-and-bake-maths.md)
- A contain-fit zoom floor: rejected. `fitScale` is cover (`Math.max`), so zooming out never shows paper outside the world.

## Camera

- On the 2D canvas every dither cell is `CELL` (3 CSS px) on every screen with no `devicePixelRatio` scaling, matching the plates at layout size. The camera scales the pattern; the paper grain never scales. The GPU version follows the same camera at up to twice the CSS resolution.
- `clampCamera` clamps `scale` before `viewLeft` and `viewTop`. The upper bound is the viewport's opening span, raised to `fitScale` on extreme aspect ratios so the range cannot invert.
- The camera world seeds through `seedFrom` on mount, reset and dissolve, so the 1280x720 grid starts empty outside the centred packet and zooming out reveals empty space around the active centre. Reset and Seed leave the current camera position and zoom level unchanged.
- `ZOOM_WHEEL_K` (0.001625) turns a 100px wheel notch into a 15% scale step. Line and page `deltaMode` events are converted with `WHEEL_LINE_PX` (16) and `WHEEL_PAGE_PX` (800). Zoom eases toward its target with `ZOOM_ANIM_TAU` (0.12s).
- When `measureCamera` crosses a `spanFor` breakpoint, `scale` and its target are multiplied by `nextDefault / defaultScale`, so the relative zoom and readout stay put.
- On the 2D canvas `snapEnteredTone` sets cells that just entered the ease window to their current target tone, so a fast zoom-out does not reveal stale cells that then pop.
- Pinch locks onto one pair (`pinchIdA`, `pinchIdB`). Extra pointers are tracked but never drive zoom; when one of the pair lifts, `rebasePinch` pairs the survivor with another pointer.

## Verification

- `tests/life-flow.test.mjs` covers pacing and the cell codes. The browser suite covers the 2D canvas and, through `?webgl`, WebGL 2, including that the 2D canvas stays hidden while WebGL 2 loads.
- With the original smoke model on an RTX 2060 SUPER, 4,262 production frames across 20 seeded scenes matched WebGL 2 within the agreed limits. They covered both themes, strokes, painting, touch, zoom, resizing, seeds and irregular frame intervals. The largest mean absolute difference was 0.0134 levels on an 8-bit channel. At least 99.984% of samples in every frame were within two levels. All 710 board uploads, frame uniforms, counters and alpha values matched exactly.
- In batches of 40 frames on that GPU, the median time per frame through queue completion was about 1.02 ms at 1440x900 and 1.95 ms at 2560x1440 for the same revision. These figures measure throughput with a fixed clock. Browser frame rate also depends on display refresh and other work on the page.

## Removed

The strip mode that ran behind the essay is removed, along with its `mode`, `tempo` and `inkCap` options: the essay backdrop moved to the liquid overlay (see [ADR 0012](0012-essay-figures-and-typography.md)) and `/game-of-life` is the only caller. The surrounding soup ring (`seedGarden`, `CLEARING_A`, `CLEARING_B`, `CLEARING_FEATHER`) is also removed so zooming out shows only the centred automaton and anything evolved or drawn from it.
