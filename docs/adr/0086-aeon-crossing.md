# The Aeon Crossing

Section X links from the original engraving to `/aeon`. Keeping the experiment on its own page leaves the essay, gallery and scrolling free of simulation work. The route opts out of indexing and the usual flow backdrop. If WebGL2 is unavailable or the context is lost, Canvas 2D draws fine strands from the same running simulation. Without WebAssembly or a working canvas the reader still sees the original engraving.

The Blood step in `blood/aeon/crossing.blood` moves a closed curve of 512 samples and 6,144 droplets. The curve carries position and width, a second buffer carries displacement and velocity, and each droplet occupies two four-float vectors. The browser allocates all three slices once in the module's memory. A tap sends an impulse through the curve. Holding pulls it towards the pointer. The travelling light rejoins the nearest point on release.

`src/lib/aeon/scene.ts` uploads the curve as a floating-point texture and the droplets as vertex data. WebGL2 draws the strands into a depth-tested surface, then combines the image and its mip levels for the glow. Drawing and pointer input use the same rotation and scale, including the upright loop on phones. Pause holds the current frame through resizes and theme changes. Hidden tabs stop requesting frames.

Vite ships the checked-in module. Rebuild from the repo root with Blood 0.0.25, Clang 18 and wasm-ld 18 on the path.

```sh
cd blood/aeon
blood load --stage-only .
blood check
blood test
blood lint
blood build aeon --cdylib --target wasm32-unknown-unknown -o ../../src/lib/aeon/aeon.wasm
```
