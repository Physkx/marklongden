# Shared dither constants, palette binding and TSL helpers

Every surface that dithers (baked plates, the hero, films, the gallery dissolve, the Life canvas and the ASCII layers) takes the same cell size, stop count, bake transfer and 8x8 Bayer order, and reads its five stops from `src/app.css` through computed style. Live scenes therefore come out as the same material as the baked plates.

## Considered options

- Quantising straight to five stops: rejected. Five stops over a smooth gradient band into visible terraces.
- A Bayer lookup table or bitwise maths in the shader: not adopted. The recursive float form was written for GLSL ES 1.00, which had neither arrays nor integer bitwise operators, and the TSL port keeps it so the ranks did not move.
- Per-renderer uniforms and quantisers, or constants copied with a comment to keep them in step: rejected because one drifted copy puts surfaces on different stops.
- Reading the theme from `data-theme`: rejected. `.invert` flips the ramp inside a subtree without touching `data-theme`, so `inverted` is derived from the stops.
- Passing `THREE.Color` into 2D renderers: rejected. The Life canvas and the glitch portrait do not load `three`.

## Details

- `src/lib/dither.ts` holds `CELL` (3), `LEVELS` (5), `INK_GAMMA`, `PAPER_FLOOR` and `BAYER8`. It has no imports, so Vite, the Node scripts and the tests load the same file. `tests/plates.test.mjs` checks that both themes declare `--dither-0` through `--dither-(LEVELS-1)`.
- The bake (`scripts/bake-cell.mjs`), `src/lib/life.ts` and `src/lib/dissolve.ts` apply `BAYER8`. `src/lib/ascii.ts` builds its own 8x8 table in a different valid order.
- `bayer8` in `src/lib/shaders/palette.ts` computes the same ranks recursively (`bayer2`, `bayer4`, `bayer8`) in floating point, as TSL nodes that compile to WGSL on WebGPU and GLSL on the WebGL 2 fallback. `createPaletteBinding` returns the `inverted` uniform and the `paletteAt` and `paletteRamp` accessors over one `uniformArray` of `LEVELS` colours. `ditherIndex(GPU, lum, cell)` takes `cell` in dither-cell coordinates, so the UV snap and the threshold share one grid and each cell is one flat colour.
- `readRamp` reads the stops with `getComputedStyle(container)`, derives `inverted` (stop 0 brighter than the last) and applies `darkStop0`, without touching `three`. `parseStop` handles the hex and `rgb()` forms `src/app.css` uses.
- `PaletteOptions.darkStop0: '--fig-page'` swaps stop 0 on the dark ramp only, so essay figures on the `--surface` card show no `--bg` rectangle. It runs after `inverted` is known, so it respects `.invert`.
- `createPaletteBinding` mutates the `Color` objects behind its `uniformArray` in place, so references stay valid, and skips empty stops instead of snapping to black. Its `data-theme` observer stays live while a loop is paused, so resuming never flashes the old theme. `onChange` lets a renderer that stops on screen, such as `plate-film`, repaint on a theme switch.
- The native hero uses the same recursive Bayer ranks in WGSL and GLSL. Its attachment reads the computed stops through `readRamp` and refreshes the uniform palette on a theme change. [Hero renderer](0018-hero-dither-architecture.md)
