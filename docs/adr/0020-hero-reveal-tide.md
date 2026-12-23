# Hero reveal: ambient tide, pointer tear and touch

The hero opens patches of the underlying image by thresholding the pass-1 Perlin field, weighted by luminance, against a cut that moves. The ambient tide is computed once per frame on the CPU (`revealTide`, `skewedCycle`). The pointer lowers the cut locally (`revealCut - revealReach * near`), so its opening tears along the noise contours instead of reading as a lens.

## Considered options

- A triangle wave for the tide: rejected for a raised cosine, so both turns ease.
- `smoothstep` on the mask edge: rejected for `step`, so patch edges are whole cells flipping like the dither.
- One Bayer sample for luminance and mask: rejected. Cells that round up a stop would also open first, locking the reveal to terraces. The mask samples `bayer8(cell + vec2(37.0, 11.0))`.
- Growing a disc around the pointer: rejected because it reads as a magnifying glass. Position lag, cut depth and directional stretch stay independent.
- Value-matching the engagement curve on reversal: rejected. Exponential curves collapse the remaining travel into a frame or two; `retarget` scales duration by the remaining distance.
- Raw cursor velocity for the stretch: rejected because jitter shears the opening every frame. Velocity comes from the smoothed `pointerFollow`.
- Building the mask from the pointer-pushed field: rejected, because the cursor would close patches around itself. `fieldRaw` is taken before the push.
- Pointer capture for touch: rejected because it swallows taps on the hero's links.
- Closing on touch lift: rejected. A tap lasts about 0.1s, so touch gets a dwell instead.

## Tide

- `TIDE_SLOW` (22s) and `TIDE_FAST` (13.7s) share no small multiple, so the tide does not visibly repeat for minutes. `TIDE_RISE` (0.4) blooms over 40% of each cycle and recedes over 60%. `TIDE_FLOOR` (0.03) keeps it slightly open, because zero reads as switched off.
- `CUT_CLOSED` (0.95) and `CUT_OPEN` (0.18) are tuned to the field's measured distribution (p50 0.15, p90 0.42, p99 0.64). A cut of 0.40 opens 11% of pixels and 0.18 opens 42%.
- `REVEAL_FLOOR` (0.25) keeps empty sky closed so patches open over arms and core. Alpha is sampled at the snapped UV, so the mask lands on the palette's cell grid.

## Pointer

- `pointerFollow` eases toward the target with `1 - Math.exp(-dt / POINTER_TAU)` (`POINTER_TAU` 0.08s), the same lag at any refresh rate. `placed` resets on leave, so the tear blooms where the pointer enters.
- Engagement ramps in over `POINTER_ENTER` (0.38s, ease-out expo) and out over `POINTER_EXIT` (0.26s, ease-in expo), and pass 1 scales its pointer warp by the same ramp.
- `POINTER_FLOOR` (0.75) lifts the sky gate under the cursor, because a pointer that opens nothing reads as broken.
- `TEAR_GAIN` (0.2) and `TEAR_MAX` (0.35) are calibrated in aspect-corrected UV per second; a brisk move across a 900px hero is about 1.5. `speedY` negates the DOM delta to match the shaders' Y flip. The offset is squashed along the travel axis by `1.0 - 1.0 / tearStretch`, so the opening trails the cursor.

## Touch and routing

- Listeners attach to `container.parentElement`, because the canvas sits under the hero's overlay and events bubble to `<header class="hero">`.
- On touch `pointerdown`, `pointerFollow` snaps to the touch point. `pointerup` and `pointercancel` on `window` close the tear even when the finger lifts elsewhere or the browser claims a scroll. `pointerleave` from touch is ignored, because browsers fire it on lift.
- `TOUCH_HOLD` (0.9s) is counted down by the loop's `dt` in `holdLeft`, not a `setTimeout`, so a dwell pauses with the loop offscreen.
