# Droste painter: rectification, brush and loop

`scripts/render-droste.mjs` (`pnpm render:droste`) builds the `fig-painter` loop. It rectifies the source still with a homography (`QUAD` onto `R`), pastes crop `C` into `R` recursively, and zooms out from `R` to `C` at a constant rate about the fixed point `P_STAR`. Frame `N` matches frame 0, so `scripts/encode-films.mjs` encodes it with `loop: 0` and no cross-fade. Tests live in `tests/droste.test.mjs`.

## Considered options

- Pasting a rectangle into the raw canvas trapezoid: rejected because the nested picture reads frontal while the easel reads as a side view.
- Stamping `BRUSH` as raw source pixels: rejected. It carried the cast shadow and pale canvas, which baked into a dark slab at every painter's neck.
- Shrinking the brush horizontally or about the hand: rejected. Its right edge meets `R`, so horizontal shrinking opens a gap in the handle, and shrinking about the hand pulls the head off the canvas.
- Varying the brush or edge per nesting level: rejected. The loop is seamless only because the composite is self-similar under zoom; anything per level jumps at the seam.
- No canvas border: rejected. Sky meets sky and ground meets ground, so the bake finds no boundary.

## Details

- `QUAD` is the painted canvas face measured from `SOURCE`: vertical sides, a top edge dropping 24px to the right and a bottom edge rising 11px, about 3.4 degrees of turn.
- `R` keeps the near edge's height and restores the width the turn foreshortened. `C` matches `R`'s 0.892 aspect and puts `P_STAR` at `(540, 500)` inside the canvas.
- The source still turns the canvas but draws the ground level, so no homography squares both. The rectification leaves about 1 degree of slope on the trestle rail and about 3 on the foreground ground line. That cost is accepted; retuning `R` moves it by under a fifth of a degree, and only a square-on source would fix it.
- The brush crosses `R`'s edge, so `compose` redraws it over each paste. `BRUSH_CUT` (175) drops pixels brighter than the cut; `BRUSH_SOFT` feathers it and `BRUSH_ALPHA` (0.88) lets the head resolve over a few dither cells. `BRUSH_SCALE_Y` (0.55) narrows it vertically about `BRUSH_ANCHOR_Y` (563), the handle axis.
- `EDGE` (width 8, grey 48) draws the plate's darkest ink round every pasted canvas, so each level inherits it at its own scale.
