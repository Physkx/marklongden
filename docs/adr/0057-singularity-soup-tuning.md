# /singularity Conway soup

`src/lib/soup.ts` runs the character soup behind `/singularity` as a thin adapter over the Conway primitives in `src/lib/life.ts` (`mulberry32`, `advanceChain`, `stepConway`, `hashCells`, `trackStasis`, `approachTone`, `brush`, `bakeInk`). Callers see `createSoup`, `advanceSoup(soup, dt)`, `scatterSoup` and `inkSoup`; `advanceSoup` runs generations and eases tone in one call. The adapter keeps only what differs from the canvas board: the `dead` horizon mask, a flat 0/1 tone target instead of age ink, and its own tempo constants.

## Considered options

- A copy of the Life engine: rejected because the copies had already drifted.
- One engine with mask, fall-time and ink options: rejected for small shared primitives, so `stepBoard` has no option checks.
- 8 generations a second: rejected. The soup burns from opening density to still lifes in about 15 generations, under two seconds at 8/s.
- The canvas board's short fall time: rejected. A cell here is one glyph, so short trails leave sparse clumps on black.
- Single-cell or seeded pointer input: rejected. A lone cell dies next generation, and pointer timing is non-deterministic anyway, so `scatterSoup` brushes a `Math.random` patch that perturbs the current run without changing the seeded sequence.

## Details

- `GENERATION` (1/6s): the opening burn-down stays legible and gliders still travel.
- `FALL_TAU` (0.7s) holds each death for about twenty generations, filling the ground with midtones and giving gliders wakes. `RISE_TAU` (0.045s), `DISSOLVE_TAU` (0.22s) and `DISSOLVE_TIME` come from `life.ts`. Tone never feeds back into the rule.
- `MAX_RUN` (1080 generations, 180s) lets a fresh soup boil up a few times an hour; stasis is the early exit.
- Runs share the board's deterministic chain from `ROOT_SEED` (1970, the year Conway published Life) at `SOUP_DENSITY` (0.35), so every session sees the same sequence and no run repeats within one. Stasis uses 32-bit FNV-1a; a collision only reseeds early.
- The torus wraps both axes, so every cell has eight neighbours. Cells under `dead` are cleared every generation.
- `inkSoup` reuses one preallocated `Float32Array`.
