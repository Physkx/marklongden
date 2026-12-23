# Liquid heightfield overlay

`GoldLiquid.svelte` mounts a fixed, pointer-transparent canvas behind the essay. The component drives `src/lib/shaders/liquid.ts`, reads the current intensity and trail during interaction, and requests a fresh component-owned canvas for each backend attempt. The authored WGSL and GLSL shaders simulate one scalar height per cell in a pair of alternating textures and shade that height into a premultiplied transparent finish. The stage leases the shared high-performance WebGPU device. Only the fallback imports `liquid-webgl2.ts` and its GLSL. `?webgl` forces WebGL2. WebGPU uses R16F. WebGL2 uses R16F or RGBA16F when renderable and a normalised R8 field on devices without float render targets.

The pointer leaves a stroke that blooms and lingers for about a second, then evaporates, faster while the page scrolls.

`EssayBackdrop` is the only mount: the liquid runs behind the essay article and nowhere on the home page (see [ADR 0012](0012-essay-figures-and-typography.md)). The hover pool (`data-liquid-hover`, `data-liquid-pool`) and the inverted finish inside `section.invert` served the home page and are removed with that mount.

## Considered options

- Stable Fluids (`three-fluid-fx`, velocity, pressure and dye fields): rejected. Velocity advection produced plumes that crossed neighbouring cards and filled the viewport, and the trail persisted for seconds. The package and `lenis` are removed.
- A heightfield with no pool band, trail only: rejected for the home page, where the effect had no bounded resting state and read as cursor decoration. It is what now runs behind the essay, the only mount.
- A bright metal body (gold on dark, crimson on light): rejected. Headings and links sit above the canvas, and pale text on pale gold or dark text on crimson lost contrast.
- Blending text against the canvas with `mix-blend-mode`: rejected. Every `[data-reveal]` block is its own stacking context, so text cannot blend with a canvas outside it.
- A contour line at one height as the visible edge: rejected. With a lingering stroke, wide areas pass through that height together and flash as a flat glow.
- The reference site's shockwave, hold-to-glitch and intro blobs: not ported. Its shockwave fires from one control, the glitch toggles its page theme, and the intro would cover the hero.

## Details

- Simulation: each step reads five taps, advects the height along the downhill direction plus a noise-driven swirl, and paints a capsule from the previous pointer position to the current one. The step is fixed at 1/120 s with at most four per frame and the pointer interpolated across them. All distances are CSS pixels, so the look holds across pixel ratios; the grid is capped at 3.2 million cells.
- Reference values: the solver follows the `BlackLiquidWEBGL` simulation shader of adrienquechon.com, whose lengths are fractions of the viewport height, at roughly half scale. Its fade of 0.95 per second is 0.6 here so the stroke lingers longer; the brush is 17-25 px against its 0.08-0.12 of the viewport height; creep is 0.44 px per step against its 1.15 px, since creep more than the brush sets how wide a stroke blooms (a straight stroke settles near 76 px wide, against 185 px at 1.15 px with a 32-48 px brush). The swirl noise is sharpened value noise standing in for its high-contrast texture, which gives the surface its folds.
- Evaporation per second: 0.6 at rest, plus 3.2 at full scroll speed.
- Scroll: the field is shifted by the scroll delta on the first step of a frame, so liquid stays attached to the page while scroll energy raises the fade.
- Shading: the body stays at the surface tone (near black on dark, pale rose on light) so text above it keeps its contrast. Accent follows the reference display shader: a slope rim that lights the folds, a tight specular glint (pale gold on dark, crimson on light) and a fringe where the liquid is thinner than 0.12, mapped through five-stop ramps that end in the theme dither colours.
- Layering: `.gold-liquid` is `z-index: 1` inside the essay backdrop layer, which sits below the article. `data-liquid-still` suppresses the stroke over an element; the essay article carries it.
- Lifecycle: the loop stops and the canvas clears after 2.4 s without input, and stops while the tab is hidden. Device loss disposes the stage and rebuilds it on the next input. If submission throws during a frame, the next input starts WebGL2 on a fresh canvas.
- Verification: installed Chrome headless does not present WebGPU canvases on `ubuntu-pcs`; Playwright's bundled Chromium with `--enable-unsafe-webgpu --enable-features=Vulkan,WebGPU --use-angle=vulkan --ignore-gpu-blocklist` does.
