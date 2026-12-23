# First Light and the earlier rewriting film

First Light replaces The Rewriting in the essay's `fig-hypergraph` slot. A point expands into a web, coloured forms break into dust, a star lights and the view contracts to a point. The visible beginning and end are deliberate. The score and picture play once on request. See [encoding](0043-film-encoding-pipeline.md) and [playback](0045-film-playback-and-lifecycle.md).

Only the web uses Wolfram's rewriting rule. Other cellular automata grow the forms. Gravity gathers the dust. The fireball, gas, jets and stellar surface are staged. The locked film and its sources live in `Synced/marklongden/20261223-first-light`.

## Earlier steady-state version

`scripts/render-rewriting.mjs` (`pnpm render:rewriting`) runs `wm6655` as a rewriting sheet with no visible start or end. It writes per-frame geometry (`geometry/nodes_NNNN.f32`, `rels_NNNN.f32`, `meta.json`) for an external light-on-black glow renderer and a reference ink-on-parchment engraving (`plate-1216.png`) into `art/raw/`, which is host-local. This pipeline remains available for the earlier artwork.

## Considered options

- A live canvas that grew the graph from its seed, rested, dissolved and grew again: rejected because any pacing of that cycle shows a beginning and an end, and the rewriting never stops.
- Dating the warmed mesh forward from frame 0: rejected because the sheet faded up out of blank paper over the first three quarters of a second.
- Cutting replaced relations on one frame: rejected because the cut pops before the eye finds the replacement edges.
- A fixed camera scale, or pulling back as the mesh grows: rejected because layout expansion lags node arrivals and frame ink thickens.
- Calibrating scale from `SPRING_REST`, or reframing per frame: rejected. The relaxed layout does not sit at `SPRING_REST`, and a reframing camera would report that the mesh grew.
- A flat tilted mesh: rejected for broad hills (`DEPTH_RUMPLE`) plus per-node scatter (`DEPTH_JITTER`), so the web reads as a volume the camera sits inside.
- Ruled parchment as the engraving ground: rejected as machine-regular.

## Simulation

- `FRAMES` (209, 8.71s at 24 fps). `PLATE_FRAME` (12) cuts the engraving from the frame after the loop wrap.
- Each event fires at a constant rate. A new node inherits height from the three nodes it was written from.
- `WARM_GENERATIONS` (12) builds 1643 nodes before frame 0, so the window is full from the start. `WARM_SETTLE` (5000) relaxes away spawn voids that read as holes when cropped. Warmed ages are backdated so frame 0 opens at full ink.
- `EVENTS_PER_FRAME` (3) gives continuous event-by-event budding. Replaced relations fade over `LEAVE_S` (0.5s), and an outgoing relation carries an age of `-1` in `rels_NNNN.f32` so the glow renderer can tell it from an arriving one.
- `CLOSE_IN` (0.25) closes coordinates in by the fourth root of node-count growth, about 8% across the film, which held the glow film's mean luma between 34.8 and 35.5. Changing `EVENTS_PER_FRAME` or `FRAMES` means re-measuring it.

## Camera and engraving

- Scale is calibrated once from the warmed mesh's median edge and centroid. `FOCAL_EDGE_PX` (250), `DIST` (3.2 median edges) and `TILT_DEG` (24) put the top of the frame about twice as far as the bottom.
- `scatter` hashes node indices into `-1..1`, independent of the layout PRNG stream.
- `SIZE` is 1216. `EDGE_PX_MIN` (3.8) stays above the 3.6px width that the 3px dither cell averages into paper; distance shows as pallor (`PALLOR`, `EDGE_FADE`) instead of thinner lines.
- The ground is `agedSheet` from `scripts/parchment.mjs`, shared with `scripts/render-tribar.mjs` and tuned to match `fig-thought`.
- `stroke` scans only the span each capsule reaches on a row, because perspective rules can run corner to corner.
