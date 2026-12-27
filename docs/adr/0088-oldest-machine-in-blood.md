# The Oldest Machine, a fluid written in Blood

`/oldest-machine` plays the opening paragraph of the essay. A point swells into a drop, stretches into a crescent until its ends meet, folds into a figure of eight, splits into two rings that merge, and falls back to a point. Every second cycle is a mirror image. [Blood](https://blood-lang.org) owns the simulation, the light and the dither. The browser copies finished cells to a 2D canvas, so there is one renderer and no GPU fallback chain.

## Considered options

- `fma` in the SIMD splat: rejected. On `wasm32` it becomes a software call and made drawing about six times slower.
- 4,000 drops: rejected. The splashes were finer, but each step cost more than the picture gained over 3,200.
- A head that runs round the circle trailing a thin tail: rejected. It looked like a tadpole, so the liquid opens as a crescent with even horns.
- Snake markings on the ring: rejected. Plain liquid read better at a 3px cell.
- A light pulse that only multiplies the shading: rejected. It vanished on the dark side of the tube, so part of it is added.

## Source

- `blood/oldest-machine/score.blood` holds the timeline and each drop's place in it. `fluid.blood` is a double density relaxation on a 64 x 64 x 28 grid. `light.blood` is the camera, splats, shading, Bayer stops and stars. `machine.blood` holds the exports that `src/lib/oldest-machine.ts` wraps.
- Lengths scale with the cube root of the drop count, so 3,200 drops on a desktop and 2,000 on a phone make the same picture. `machine_halve` drops every second one when a frame's work averages over 11 ms.
- `loose` frees a drop from its target. Splashes set it to 1, a held pointer sets it lower and raises the viscosity, and it decays on its own, which is what heals the loop.
- The step is fixed at 1/60 s. Drawing steps back along each drop's last move by the unspent part of a step, so other refresh rates stay smooth.
- The scene is framed above the bottom 24 cells, which the site dock covers. The lens in [The Observatory](0087-the-observatory.md) has no dock, so it asks for 24 more rows and crops them.
- Shading reads neighbouring cells, so the sheet carries a one-cell margin that the canvas crops.

## Build

Workers Builds packages the checked-in `src/lib/oldest-machine.wasm`. To rebuild it, put Blood 0.0.25 and Clang 20 on `PATH` and run `blood/oldest-machine/build.sh`, which checks, lints and tests the source first. Then run `pnpm test:unit`.

In Node on ubuntu-pcs one step and one draw took a median of 1.6 ms and 1.4 ms at 1440 x 900, 1.6 ms and 3.1 ms at 2560 x 1440, and 0.9 ms and 0.4 ms at 393 x 852.
