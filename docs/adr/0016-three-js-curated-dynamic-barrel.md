# Three.js barrel retirement

The site previously loaded `three/webgpu` and `three/tsl` through a curated dynamic barrel. That kept the renderer off the first-paint path, but each consumer still fetched both backends and the node system. The Home pilot measured the shared chunk at 817,012 bytes raw and 219,232 bytes compressed on its original production route.

## Native artwork

The site uses raw WebGPU for screen-space effects, image processing and the Singularity character calculation. None needs a scene graph, cameras or geometry. The browser still decodes the source images and films, typesets the four Singularity layers and animates interface transitions. Life retains an authoritative CPU board. The public page can render its original text and stills before JavaScript and without a hardware adapter.

`src/lib/gpu-device.ts` leases one hardware device per power preference. The hero, flow, Life, plate hovers, gallery and liquid use high performance. The dark gallery weave draws from the same device as the backdrop. Plate hovers can reuse that device without waiting for a second one on the first pointer event. The portrait, films and Singularity use low power. The adapter request allows compatibility mode. The device requests core features only when the adapter advertises them. Device loss or an uncaptured error invalidates the entry before notifying current leases. A replacement can start while the old leases unwind. The final release destroys its own device.

`src/lib/shaders/native-surface.ts` configures a fresh canvas per attempt. Setup pushes validation and allocation scopes and pops them before yielding to another client. Asynchronous compilation and both scope results must succeed. Aborted or invalid attempts release their resources. The surface is handed to the caller after submitted setup work finishes. Canvas contexts cannot change type, so a fallback gets a new canvas. Effect-specific fallback programs load on demand. WebGL2 compilation and link checks live in `webgl-program.ts`. The fullscreen triangle is the default vertex shader. [The Aeon Crossing](0086-aeon-crossing.md) supplies its own vertex shaders for the current and spray. The colour films can uncover their video without restarting the decoder.

`?webgl` selects the previous renderers for comparison, including Canvas 2D, CPU text and native video where appropriate. A failed renderer must leave the existing floor or supported fallback available.

## Matching frames

Compare identical clocks, seeds, decoded media timestamps, input, theme, viewport and pixel ratio on the same browser and GPU. Confirm the actual context, submitted frames and visible output. For each frame, compare absolute RGB channel differences in 8-bit values. The mean must be at most 0.1 and at least 99.9% of samples must be within 2. The portrait and three colour films allow a mean of 0.5 and require at least 99% within 3. Averages across frames cannot rescue a failure. Game state, characters, masks and logical timing must match exactly. Visible drift or artefacts fail review even when the numbers pass.

[Flow](0009-home-page-layout-and-composition.md) | [Hero](0018-hero-dither-architecture.md) | [Portrait](0026-glitch-portrait-architecture.md) | [Plates](0031-plate-rendering-and-theme-selection.md) | [Gallery](0036-gallery-transitions-and-scroll-lock.md) | [Films](0042-film-shader-plate-parity.md) | [Liquid](0079-liquid-heightfield-overlay.md) | [Life](0064-life-canvas-and-camera-architecture.md) | [Singularity](0054-singularity-text-layer-stack.md)
