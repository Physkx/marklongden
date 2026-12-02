# Game of Life engine: pure module, rules and render maths

`src/lib/life.ts` is pure: no DOM and no alias imports, so Node loads it for `tests/life.test.mjs` through native type stripping. Its one import is `./dither.ts`. It owns the Conway primitives shared with `src/lib/soup.ts`, the board, the camera maths and the two field renderers. `src/lib/components/LifeGarden.svelte` is the only consumer that draws.

## Considered options

- Anchoring blooms at `span / 2`: rejected. Odd spans give fractional indices, and a fractional or negative `Float32Array` key silently creates an object property instead of writing an element.
- A constant `(1 / scale) ** 2` density normaliser: rejected because fractional scales stripe bins with different cell counts.
- Normalising density by live cells: rejected because it reads about 1 wherever anything lives.
- Passing kernel weights through the bake transfer: rejected. `INK_GAMMA` and `PAPER_FLOOR` would erase anything below about 0.17, including the low glow stops.

## Rules and seeding

- `stepConway` wraps both axes and reuses adjacent column sums. The TypeScript and Zig generation steps both update cells, age, population and the hash for stasis. `stepBoard` swaps the cell buffers and owns the generation counter and stasis history.
- Runs seed `mulberry32` from `board.chain`, which `advanceChain` steps with a 32-bit LCG from `ROOT_SEED`. Every session sees the same runs and none repeats within one.
- `hashCells` (32-bit FNV-1a) feeds a `HISTORY`-deep ring in `trackStasis`. A collision only reseeds early.
- `brush` and `scatter` drop a rough circular patch, because a lone cell dies next generation, using `Math.random()` and leaving `touched` false so hover disturbs a run without halting the autonomous sequence.
- `seedFrom` and `seedGarden` stamp the same cells as `sow` but leave `touched` false, so stasis still reseeds. `createBoard(cols, rows, { seed: false })` creates an empty board for callers that seed it themselves.
- `stampPacket` places the top-left at `cx - Math.floor(w / 2)`, so odd packets align predictably: the 36x9 gun at `(20, 8)` sits at column 2, row 4.
- `seedGarden` centres an elliptical glade on the world. A non-centred `at` can land the packet in soup; the camera branch always stamps at world centre.
- `population` is updated incrementally by `plant`, `toggle`, `scatter` and packet stamps, and recounted by `stepBoard` and seeding.

## Browser simulation

The 1280 x 720 camera board starts synchronously in TypeScript. `createLifeBoard` requests the Zig module in the background. Once it compiles, the next generation copies cells and ages into board-owned Wasm memory. JavaScript and Zig then use the same two cell buffers and age plane, with one call per generation. Resizing replaces the views before the next step. The TypeScript path also handles an unavailable module or a failed allocation.

The opening desktop view took 4.4 ms with tuned TypeScript and 1.5 ms with Zig at the 95th percentile of generation-bearing callbacks on mark-pc. The small coarse-pointer board showed no repeatable gain and uses TypeScript throughout.

Workers Builds packages the checked-in `src/lib/life.wasm` as a versioned Vite asset. Rebuild it from the repository root with Zig 0.17.1:

```sh
mise exec zig@0.17.1 -- zig build-exe zig/life.zig -target wasm32-freestanding -mcpu=baseline+simd128 -O ReleaseFast -fstrip -fno-entry --stack 16384 --export=step --export=__heap_base --export-memory -femit-bin=src/lib/life.wasm
```

Run `pnpm test:unit` against the rebuilt binary.

## Tone and render

- `BAYER_OFFSET` folds `(v - 0.5) / (LEVELS - 1)` into each `BAYER8` entry, so `quantise` does one addition per cell, and the tests exercise the canvas's own quantiser.
- `INK_YOUNG` (0.68) lands a newborn near 0.55 ink after the transfer (`0.68 ** 1.35 = 0.594`, less the 0.09 floor over 0.91). Ink grows toward 1 by `ELDER_AGE`.
- The bloom kernel (`BLOOM_BODY` 0.36 spans, `BLOOM_REACH` 1.4, `BLOOM_GLOW` 0.5) is authored in final ink space.
- `approachTone` snaps to the target within 0.002. `easeBoard` compares in `Math.fround`, so a settled `Float32Array` board stops marking itself dirty and redraws stop.
- `anchorFor` is `Math.round((index - origin) * scale + (scale - 1) / 2)`. Margin cells pass small negative offsets so offscreen blooms bleed in.
- `renderBloomField(surface, board, window, camera, kernel, wrap)` splats each inked cell. `splat(..., wrap)` wraps modulo the grid on the torus, so an edge bloom glows in from the far side, and clips on the camera slab, where it must not reappear opposite.
- `renderDensityField` serves scales below 1: every visited cell, live or dead, adds its ink to a bin and increments the bin's count, out-of-range bins are skipped, and the average is scaled by `DENSITY_GAIN`. That gain is derived from the bloom constants to equal a scale-1 bloom's ink per live cell (centre plus four neighbours; diagonals fall beyond `BLOOM_REACH`), so a glow retune cannot break the handoff at scale 1.
- `fitScale`, `clampCamera`, `zoomAbout` and `anchorCamera` share one scale clamp; a zoom that the clamp leaves unchanged keeps the camera where it is.
