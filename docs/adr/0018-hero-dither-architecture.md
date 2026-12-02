# Hero galaxy shader and renderer

The Home hero shows NGC 1300 (NASA, ESA and The Hubble Heritage Team, STScI/AURA). Its native WebGPU and WebGL2 renderers draw the same image in two fullscreen passes. The two-pass design comes from the MIT-licensed `svelte-bits` `Dither` component. The noise uses Stefan Gustavson's `webgl-noise` Perlin functions.

## Rendering

- `src/lib/shaders/hero.wgsl` and `hero.frag.glsl` apply four octaves of Perlin noise, cover-fit the photograph to the hero and clamp warped samples at the image edges. Both backends use a mipmapped, linearly filtered image and an opaque drawing buffer at one texel per CSS pixel.
- The first pass writes modulated RGB and the unperturbed noise field into an unblended RGBA8 target. It halves all four channels before storing them, so bright colour and noise values above one retain their range. The second pass doubles the sample and reads the exact corner texel of each dither cell, accounting for each API's coordinate origin.
- The second pass applies the five computed CSS stops and the recursive Bayer threshold. In dark mode the tide and pointer reveal the photograph. In light mode they reveal a continuous interpolation of the palette stops. [ADR 0020](0020-hero-reveal-tide.md) records the pointer, touch, scroll and tide behaviour.

## Startup and ownership

- `DitherGalaxy.svelte` renders `GALAXY_SRC` as a CSS background at 0.45 opacity. Its attachment takes a getter for scroll progress and a ready callback. Reading progress inside the frame keeps a scroll update from remounting the renderer.
- When the hero is visible, its attachment decodes the photograph and imports `src/lib/shaders/hero.ts`. The WebGPU stage leases the shared high-performance device, builds the mip chain and validates the first draw. WebGL2 uses a fresh canvas if WebGPU initialization fails. The canvas fades in over 600 ms after a successful frame. An image or renderer failure leaves the photograph visible.
- `observeActive` stops the frame loop offscreen and in hidden tabs. Frame deltas are capped at 0.1 seconds and restart at zero. A resize redraws the visible canvas before paint. Theme changes refresh the computed palette even while the renderer is paused.
- A loss drops readiness, removes the old canvas and frees its resources. The first loss during a visible interval gets one immediate WebGL2 recovery. A further loss leaves the photograph in place until a new visible interval permits another attempt. Navigation releases the device lease or the owned WebGL2 context, cancels the frame and removes the observers and pointer handlers.
