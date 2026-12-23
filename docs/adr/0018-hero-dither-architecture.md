# Hero galaxy shader and renderer

The Home hero shows NGC 1300 (NASA, ESA and The Hubble Heritage Team, STScI/AURA). Its native WebGPU and WebGL2 renderers draw the same image in two fullscreen passes. The two-pass design comes from the MIT-licensed `svelte-bits` `Dither` component. The noise uses Stefan Gustavson's `webgl-noise` Perlin functions.

## Rendering

- `src/lib/shaders/hero.wgsl` and `hero.frag.glsl` apply four octaves of Perlin noise, cover-fit the photograph to the hero and clamp warped samples at the image edges. Both backends use a mipmapped, linearly filtered image and an opaque drawing buffer at one texel per CSS pixel.
- The first pass writes modulated RGB and the unperturbed noise field into an unblended RGBA8 target. It halves all four channels before storing them, so bright colour and noise values above one retain their range. The second pass doubles the sample and reads the exact corner texel of each dither cell, accounting for each API's coordinate origin.
- The second pass applies the five computed CSS stops and the recursive Bayer threshold. Home mounts the galaxy in light mode, where the tide and pointer reveal a continuous interpolation of the palette stops. The dark home page uses the flow backdrop. [ADR 0020](0020-hero-reveal-tide.md) records the pointer, touch, scroll and tide behaviour.

## Startup and ownership

- `DitherGalaxy.svelte` starts on the page background. It renders `GALAXY_SRC` as a CSS background at 0.45 opacity only after the renderer has failed for good, because showing the undithered photograph while the renderer loaded read as a flash of the wrong picture (changed on 2026-12-24). The component reads scroll progress inside the frame and owns readiness and cleanup for one mount.
- When the hero is visible, the component decodes the photograph and imports `src/lib/shaders/hero.ts`. The WebGPU stage leases the shared high-performance device, builds the mip chain and validates the first draw. The shared surface helper requests a fresh keyed canvas and loads `hero-webgl2.ts` if WebGPU initialization fails or the URL includes `?webgl`. The canvas fades in over 600 ms after a successful frame. An image or renderer failure shows the photograph.
- `observeActive` stops the frame loop offscreen and in hidden tabs. Frame deltas are capped at 0.1 seconds and restart at zero. A resize redraws the visible canvas before paint. Theme changes refresh the computed palette even while the renderer is paused.
- A loss drops readiness, removes the old canvas and frees its resources. The first loss during a visible interval gets one immediate WebGL2 recovery. A further loss shows the photograph until a new visible interval permits another attempt. Navigation releases the device lease or the owned WebGL2 context, cancels the frame and removes the observers and pointer handlers.
