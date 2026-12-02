# three.js loads through a curated, dynamically imported barrel

`src/lib/three-gpu.ts` is the only module that imports from `three`. It re-exports the named classes, constants, TSL functions and types the site uses from `three/webgpu` and `three/tsl`, and renderers load it with `import('#lib/three-gpu.js')` at runtime. The chunk is 817 kB raw and 221 kB gzipped, too much to put ahead of first paint for a background effect.

## Considered options

- `import * as THREE from 'three'` or `import('three')`: rejected. A whole namespace object gives the bundler no static knowledge of which exports are read, so the entire library ships.
- Staying on `WebGLRenderer` with GLSL strings: replaced on 2026-11-30 on Mark's instruction to move every three surface to `WebGPURenderer` and TSL. The WebGL build's three payload was about 140 kB gzipped; the WebGPU build carries both backends and the node library.
- A second barrel for the WebGL path: removed with `src/lib/three.ts` once nothing imported it, so the films and the liquid share one chunk.

## Consequences

- Named re-exports give the dynamic import a small static surface the bundler can shake.
- Shaking stays imperfect: `WebGPURenderer` bundles the WebGPU backend, the WebGL 2 fallback backend and the node system whichever one runs.
- A newly needed symbol is added to `src/lib/three-gpu.ts`, never imported from `three` directly.
- The Home hero now imports its own native renderer. The essay still loads this barrel for dithered films and the liquid backdrop. [Hero renderer](0018-hero-dither-architecture.md)
- Type-only imports (`import type { Texture }`, `typeof import('#lib/three-gpu.js')`) point at the barrel, so compile-time types match what ships.
- `src/lib/gpu-device.ts` leases one `GPUDevice` per power preference to every renderer on the page and destroys it when the last lease is released. `acquireDevice` returns `device: null` when WebGPU is unavailable, and the surface then builds the renderer with `forceWebGL`.
