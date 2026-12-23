# Penrose tribar geometry and seamless cycle

`scripts/render-tribar.mjs` (`pnpm render:tribar`) renders `fig-tribar` (`art/raw/fig-tribar.mp4` and the frame-0 still `art/src/fig-tribar.png`) as a 96-frame loop (4.0s at 24 fps) over a closed isometric frame (`G[0] + G[1] + G[2] = 0`). Bare parchment gridlines separate shaded, etched tiles.

## Details

- `lookupPixel` splits each ribbon into rounded outer corners (`seg 0`), straight arms (`seg 1`, `seg 3`) and flat inner-fillet turns (`seg 2`), with three lanes across.
- The marble veins repeat every 3 tiles, and `TILES_PER_CYCLE` (3) advances the grid 3 tiles per cycle, so gridlines and veins return to their opening state without a cross-fade.
- The ground is `agedSheet(SIZE)` from `scripts/parchment.mjs` at 1200.
