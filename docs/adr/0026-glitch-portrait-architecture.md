# Glitch portrait hero

`src/lib/components/GlitchPortrait.svelte` keeps `/mark-longden-hero.webp` in the DOM as the LCP element and the static floor. The mounted component draws a signal-loss canvas over it that fades in over 600ms only after a real frame is presented. Raw WGSL on WebGPU is the default and Canvas 2D is the fallback. Without JavaScript, after a failed decode, or without a 2D context, the photograph stays.

## Rendering

- `planFrame` in `src/lib/shaders/portrait-frame.ts` makes every random decision for a frame and returns plain draw data. `portrait.ts` (WebGPU, `portrait.wgsl`) and `portrait-2d.ts` both draw that plan, so the backends cannot drift. The order of `Math.random` calls in `planFrame` is part of the look and of matched-frame tests.
- `createPortrait` asks `createGpuSurface` for a low-power device. A missing or software adapter, a failed setup or `?webgl` gives Canvas 2D instead. A lost device hides the canvas, so the photograph shows, then rebuilds in Canvas 2D. A graphics reset empties the toned source canvas as well, and building from an empty source paints solid white because the channel fills have nothing to multiply. The component therefore drops the renderer on the source's `contextlost`, leaves the photograph showing, and tones and rebuilds on `contextrestored`. Every attempt gets a fresh canvas from the `{#key}` block, because a canvas keeps its first context type. `data-backend` on the canvas reads `webgpu` or `2d`.
- `portrait-source.ts` tones the photograph once per size or theme with Canvas 2D for both backends, which keeps the browser's own CSS filter result. WebGPU uploads that still once and does all animation in WGSL. The component imports the renderer after decode. Only fallback loads `portrait-2d.ts`.
- The WebGPU passes follow the Canvas 2D operations one for one in `rgba8unorm`: `lighter` is additive blending, copies and fills are premultiplied source-over, inversion is `one-minus-dst`, and grain replaces pixels without blending. Every quad, including image copies, has area-coverage edges, because Chrome antialiases `drawImage` edges at fractional positions. Dropping that coverage puts burst frames outside the match limit.
- Grain is written at alpha 140 without blending, as `putImageData` does, so the photograph shows through it. The WebGPU canvas is premultiplied for this reason.
- `previous` is copied after the smears for slices and blocks to read, then takes the finished frame with source-over for the next frame's smears.
- A resize presents a cleared WebGPU frame, because Chrome otherwise keeps showing the old frame stretched where a 2D canvas goes clear.

## Details

- Stages: channel split, smear, slices, macroblocks, scanline noise and inversion, scaled by a sparse burst envelope so the head's silhouette survives every frame. There is no vignette, because the band's `.portrait-dots`, `.portrait-fade`, `.portrait-bloom` and `.portrait-edge` overlays already sit above the canvas. Hairlines and blocks read the site ramp through `readRamp`; nothing uses acid green, magenta or cyan.
- `TONE` holds the dark and light photographic toning. `toneFilter` builds the `<img>` CSS filter from it and the canvas source reads the same values, so a theme flip cannot split photo and glitch. If the canvas prototype lacks filter support, `applyToneManual` applies the CSS filter formulas in the same order: grayscale, sepia, contrast, brightness.
- `currentTheme()` gives the starting tone and `observeTheme` re-tones on a flip.
- At rest the envelope sits at `REST` (0.03): sub-pixel channel drift and faint scanlines, rendered at half rate. Noise bars, the inversion band and the full-frame flash need `burst > 0`, because firing at rest read as a broken image. A burst fires every 3 to 8s and decays in about a second. `pointerenter` (with a 1.5s cooldown) and a theme flip fire it at full strength. So does `glitchIn()`, which Home calls when the hero's entrance starts ([ADR 0009](0009-home-page-layout-and-composition.md)). It never triggers the full-frame flash, which would break up the entrance.
- The filter test reads `CanvasRenderingContext2D.prototype`. `reset2d` assigns `ctx.filter`, so a test on the context itself always passes.
- Buffers use CSS size times `min(devicePixelRatio, 3)`, the longer side capped at `MAX_SIDE` (1024). `observePixelSize` in `src/lib/pixel-size.ts` re-measures when the element or the display's pixel density changes, because moving a window between displays can leave the CSS size alone. The gold liquid and the Game of Life use it too.
- `observeActive` pauses the loop when the band is offscreen or the tab is hidden.
- The component sets `ready` after the first painted frame. Its mount cleanup aborts a pending build, stops the loop and releases the renderer and source canvas even if image decoding is still pending.
- The `<img>` keeps `alt=""`: the heading after it names Mark.
- There is no `prefers-reduced-motion` guard. Restoring one means stopping this loop and nothing else.
