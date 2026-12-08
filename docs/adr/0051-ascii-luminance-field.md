# ASCII galaxy: luminance field, polar grid and shaping

`scripts/ascii-field.mjs` bakes `static/galaxy-ngc1300.webp` into a square, core-centred 128x128 luminance grid (`src/lib/content/galaxy-field.ts`, 6 bits per cell in base64). `src/lib/ascii.ts` decodes it once, samples it in polar coordinates around a fixed black hole, and shapes it at render time. One shading pass (`shade`) feeds both `/singularity` (`renderLayers`) and the HTML source comment (`renderFlat`, private), so there is one drawing of the galaxy.

## Considered options

- A plain centre crop: rejected. It sits about 2% off the core, so the rotating galaxy swings about an off-centre pivot.
- A non-square or larger grid: rejected. Non-square makes polar sampling wobble into an ellipse; past 128 cells the extra detail is invisible through monospace glyphs.
- Cover fit: rejected. It crops the galaxy on the short axis and leaves the soup nowhere to live.
- Sizing the horizon from the greeting: rejected. The greeting sits below the disc and `HORIZON` stays fixed.
- Reallocating buffers per frame: rejected for reusing `Grid.chars` and `Grid.buckets`.

## Field bake

- `CROP` (840 source px) is smaller than the plate's 912px height, leaving slack to centre the core. The core survey weights pixels by `(luminance - 0.55)^3` to lock onto the nucleus, not the centre of mass.
- Plain base64 needs no escaping in the generated literal.
- The script prints min, p50, p90, p99, max and mean so shaping constants are tuned against the data (p50 69, p90 159, p99 208).
- `galaxy-field.ts` is generated and stays unshaped; `ascii.ts` owns every shaping constant.

## Grid

- `createGrid` precomputes polar geometry per resize into typed arrays on `Grid` (`sourceRadius`, `angle`, `omega`, `gain`, `add`, `soupGain`, `dead`), scaling `dy` by `cellAspect` because cells are about twice as tall as wide.
- `GALAXY_FIT` (0.9) puts `r = 1` at 0.9 of the short half-axis, so soup surrounds the disc at every size. The page reads it through `--galaxy-fit` to place its greeting.
- `HORIZON` (0.18) is an empty cutout; `dead` marks it so the soup is forced dead inside.
- `GREETING` is exported for the page. `layOutGreeting` places it one row below the disc for the flat render only.

## Shaping

- `BLACK_FLOOR` (0.26): a plate this bright would otherwise render half the field as ink.
- `GAMMA` (1.4) darkens midtones so the arms read as structure.
- `LENS_POWER` (0.85) compresses the bright core into a thin annulus at the horizon and pushes the arms outward.
- `RING_GAIN` (0.4) and `RING_WIDTH` (0.03) keep the hole from merging into nearby dust lanes. Narrow and bright beats wide and soft.
- `OMEGA` (0.03 rad/s) with `SWIRL` (0.1) and `SWIRL_SOFT` (0.3): inner material turns faster, so the arms wind slowly.
- `SHIMMER` (0.014) and `SHIMMER_SPEED` (1.6) displace where `shade` samples, so the arms churn instead of pulsing.
- `VIGNETTE_IN` (0.86) to `VIGNETTE_OUT` (1.08): the outer arms land near `r = 1`, so ending the fade there erased them. 1.08 stays inside the viewport (`1.08 * 0.9 = 0.97`).
- `SOUP_LEVEL` (0.62), ramped from `SOUP_IN` (0.55) to `SOUP_OUT` (1.05), keeps live soup on stops 2 to 3 so core and ring keep stop 4, and leaves the inner disc black. Soup and galaxy add before the dither.
