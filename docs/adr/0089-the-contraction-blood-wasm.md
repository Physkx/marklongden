# The Contraction Blood WebAssembly simulation

`/contraction` adds an interactive fluid experiment written in Blood (`blood/contraction/contraction.blood`), compiled to freestanding `wasm32-unknown-unknown` with SIMD128 (`src/lib/contraction/contraction.wasm`), and rendered through native WebGPU with a matching WebGL2 fallback ([ADR 0016](0016-three-js-curated-dynamic-barrel.md)). Section XVI links to it from `fig-tzimtzum`, and [The Observatory](0087-the-observatory.md) previews it in a circular brass lens. Like `/aeon` and `/singularity`, `/contraction` sets `noindex` and stays outside `seoEntries`.

## Architecture

- **Blood solver (`blood/contraction/`):** simulates up to 2,048 cohesive SPH particles (double-density relaxation with negative surface-tension pressure) plus 96 orbital satellite particles, carries up to 10,240 Lagrangian stippled grains with spring-coupled local repulsion, and reconstructs a `240 × 135` 3D normal/wetness surface via multi-stride `std.simd.f32x4` Poisson relaxation.
- **Attractors:** drawn from *The Programmers of the Universe*:
  - `Contraction` (mode 0, default, Section XVI): Luria's *tzimtzum*, withdrawing the main liquid into a breathing outer ring around a cleared central sanctuary occupied by an orbiting inner spark.
  - `Crossing` (mode 1, Section X): twin aeon lobes coupled along a figure-8 lemniscate circulation through a central crossing seam.
  - `Spiral` (mode 2, Section III / NGC 1300): two-arm logarithmic barred spiral rotating around an open central eye.
  - `Cohesion` (`0.25..1.60`, Section V): scales SPH rest density and surface-tension stiffness from diffuse gas to heavy cohesive pearls.
- **Native GPU renderers (`src/lib/contraction/contraction.wgsl`, `webgpu.ts`, `webgl2.ts`):** two-pass rendering using `createNativeSurface`. Pass 1 draws the theme-token background, twinkling square stardust, faint regime-matched conformal graticule, stacking click shockwaves, and multi-lobe studio-lit wet liquid film. Pass 2 draws instanced velocity-sheared stippled grain quads (`stepMode: 'instance'` / `vertexAttribDivisor`) with premultiplied alpha so compatibility-mode WebGPU and WebGL2 match without vertex storage buffers or `gl_PointSize` limits.
- **Observatory lens (`src/lib/observatory/lenses.ts`):** runs 512 particles and 2,048 grains at 24 fps with a square `lens` camera framing the circular Contraction ring, using low-power WebGL2 and falling back to `/plates/fig-tzimtzum-dark.png`.
- **Rebuild:** `pnpm build:contraction` runs `blood load`, `blood check`, `blood lint`, `blood test --engine vm`, and `blood build contraction --emit cdylib --target wasm32-unknown-unknown -o src/lib/contraction/contraction.wasm`.
