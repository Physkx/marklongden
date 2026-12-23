# Wolfram model wm6655: rule, updating order and layout

`scripts/hypergraph.ts` holds the `wm6655` rewrite rule, its force-directed layout, node seeding and the `mulberry32` PRNG that `scripts/render-rewriting.mjs` runs. It has no alias imports, so Node loads it directly for `tests/hypergraph.test.mjs`.

## Details

- The rule comes from `https://www.wolframphysics.org/universes/wm6655/`: `{{x,y},{x,z}} -> {{x,y},{x,w},{y,w},{z,w}}`, from the initial condition `{{0,0},{0,0}}` (`initialGraph`).
- Edges are an ordered multiset with duplicates kept. Each rewrite consumes 2 edges, adds 4 and adds 1 node, so `edges = 2 * nodes` at every generation.
- `rewrite` follows the default updating order of the Wolfram Physics Project technical introduction, section 2.2: scan edges in order, collect non-overlapping matches, then replace. It groups edges by source `x` in one pass and appends each source's events together, so edge order and labels differ from an edge-order append from generation 4, and node counts from generation 6 (484 rather than 477 at generation 10). The optional `budget` cuts a generation into event batches, matching the notebook's `MaxEvents` view, and never consumes an edge twice.
- `SEED` (6655) is the universe number.
- `REPEL_MAX` (`SPRING_REST * 4`) cuts off repulsion beyond four rest lengths so the mesh can settle. `FORCE_GAIN` (0.12) keeps one step to a fraction of a cell at rest.
- `layoutStep` buckets repulsion on a uniform grid of `REPEL_MAX` cells, so cost grows with node count rather than its square, and accumulates forces in `Float64Array` for either position type.
- `seatNewNodes` returns grown `Float64Array` positions and velocities, placing each new node within `NODE_OFFSET` of its parent at rest.
