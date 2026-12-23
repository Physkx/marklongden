# Plate bake, padding, formats and generated dimensions

`scripts/dither-plates.mjs` (`pnpm plates`) bakes engraving plates from `art/src/` through the same 8x8 Bayer order and five-stop ramp the GPU renderers use, parsing the ramp from `src/app.css`. It bakes only what the site renders and writes the dimensions it produced to `src/lib/content/plate-sizes.ts`.

## Considered options

- Restating the ramp in the script: rejected so `src/app.css` is the only place colours are declared.
- Finding theme blocks by the first `"light"` in `src/app.css`: rejected because both palettes carry extra selectors (`[data-force-dark]`, `.invert`).
- Full-resolution percentile normalisation as the default: rejected because it would shift every existing plate.
- Padding plates in CSS: rejected. `Plate.svelte` uses `background-size: cover`, so margins only crop the other axis.
- Padding with pure white: rejected. It raises the top of `normalise()`'s range and drags real paper down to stop 1.
- WebP for dithered plates: rejected. Ordered dither compresses badly in WebP (471 KB against 22 KB as PNG on one plate).
- Indexed PNG: rejected. `libimagequant` re-quantises the ramp and merged stops 0 and 1, breaking the `--bg` match.
- Hand-maintained plate sizes: rejected after a padding change left `tessellation` stretched wherever it appeared.

## Scope

- Themed plates are baked for every gallery entry in `src/lib/content/plates.ts`, for `ouroboros`, for every page-only still in `PAGE_PLATES` (`scripts/dither-plates.mjs`, outside the gallery), and for every non-colour film in `film-meta.ts`. Gallery slides (`static/plates/source/*.webp`) are baked only for gallery entries, from `art/src/<name>-proof` when it exists. Outputs nothing uses are pruned from `static/plates/`.
- The December 2026 cleanup deleted unused stills and untracked `art/src/`, about 72% of the tracked bytes, because the site builds from the committed bakes alone. Bakes therefore run only in the canonical checkout. Removing stills requires explicit approval.

## Bake

- `scripts/bake-cell.mjs` has no side effects and takes `CELL`, `LEVELS`, `INK_GAMMA`, `PAPER_FLOOR` and `BAYER8` from `src/lib/dither.ts`, so its chain matches `src/lib/life.ts`. It reduces to `WIDTH / CELL` (1200 / 3) with Lanczos3 and `sharp`'s `normalise()`, then `plate()` upscales with `kernel: 'nearest'` so cells stay square.
- `readThemeBlock()` strips CSS comments, which contain commas, before matching the exact selector (`:root` or `:root[data-theme='light']`) on blocks declaring `--dither-0`.
- `normalise: 'percentile'` stretches the reduced image across the source's 1st to 99th percentile band measured at full resolution, the same band `scripts/encode-films.mjs` gives the film shader as `inkMin` and `inkMax`. `normalise()` reads its range from the reduced image, where Lanczos3 ringing at bright-on-dark edges can overshoot paper by about 40 levels and pull paper to stop 1. `CELL_OPTIONS` opts in `fig-regression`, `fig-scales` and `fig-tribar`, so plate and film agree.
- Dark bakes of `fig-*` plates swap stop 0 for `--fig-page` (`ESSAY_SURFACE_FIELD`); see [ADR 0031](0031-plate-rendering-and-theme-selection.md).
- The Skills and Writing cards also use transparent stop 0 in dark bakes. The bake and hover effect share the list in `src/lib/content/transparent-plates.ts`.
- The dark Browser Automation plate makes stop 0 transparent so the hero and home card each show their own background. Its social preview uses the usual figure background.

## Padding and cleanup

- `pad()` extends the canvas in each channel's maximum value from `sharp(src).stats()`, so `normalise()`'s range is untouched and unpadded plates bake identically.
- `PAD.staircase` (`top 0.0095, bottom 0.0345, left 0.012, right 0.0226`) comes from the engraving's measured ink bounds. It evens every margin to 4.5% of the canvas and lands on 778x584, 4:3 within a pixel, so the 4:3 card crops nothing. After restoring the front corner, the bake clears stray paper specks above the staircase roofline and below the 42-cell shadow in both themes.
- The thumbnail scan ends across the front corner. The bake aligns the intact gallery proof to the 400x300 cell grid and takes only columns 185-206 of rows 286-291 from it. The shadow follows the two wall slopes past the cut and fades into the bottom margin using the same Bayer pattern in both themes.
- `FIELD_RADIUS.gallery` (0.467) zeroes any cell outside that radius, because the source still has flecks on its paper that quantise into stray ink. After baking, `assertFieldClean` fails the run if either `gallery` plate has a non-field pixel outside the circle.

## Outputs

- Plates are truecolour PNG (`palette: false, compressionLevel: 9, effort: 10`) so exact stops survive.
- Gallery slides are WebP (`quality: 86, effort: 6`), resized from the same padded buffer so slide and plate share framing.
- `plate-sizes.ts` records `plateSizes` (the baked plate) and `plateSourceSizes` (the slide). Padding changes proportions and the bake rounds to whole cells, so sizes are an output. Regenerate with `pnpm plates`; never edit by hand.
- `Plate.svelte` takes a listed plate's `aspect-ratio` from `plateSizes` unless a caller passes `ratio`, as the home skill cards do.
