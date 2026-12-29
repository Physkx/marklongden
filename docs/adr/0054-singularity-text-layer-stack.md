# /singularity text layers, measurement and loop

`src/routes/singularity/+page.svelte` renders the field directly as four stacked `<div>` layers, one per non-background stop, updated by the route component while mounted. `src/lib/shaders/ascii-compute.ts` shades the cells with WebGPU compute when a hardware device is available. Otherwise the CPU shades them with a Blood module through `src/lib/shaders/ascii-cpu.ts`, or with `src/lib/ascii.ts` until that module loads. All three give the same text. The prerendered HTML carries a `160x72` frame (`SSR_COLS`, `SSR_ROWS`), so the art is real text in the source before the component re-measures.

## Considered options

- Per-character `<span>`s through `innerHTML`: rejected as too expensive every frame.
- A `<canvas>`: rejected because the markup would no longer contain the art as text.
- `<pre>` layers: rejected. The parser strips a newline right after `<pre>` but `textContent` does not, so a layer with an empty first row shifts a row between SSR and hydration. Layers use `white-space: pre`.
- Hardcoded glyph metrics: rejected because monospace metrics vary and cell aspect decides whether the galaxy is round.
- Copying `getComputedStyle(layer).font` to the probe: rejected. The `font` shorthand serialises to `""` when a longhand such as `font-variant-ligatures: none` cannot be expressed, and the probe silently measures the serif.
- Native refresh rate: rejected. ASCII motion reads as noise above about 24 fps.
- One staging buffer and a single waiting frame bound the queue. The animation can keep stepping the soup while a readback runs, without mapping the same buffer twice.
- A cell near a rounding threshold can land one glyph away from the `f64` result. The CPU checks these cells.
- The allowed 2^-11 error of WGSL `sin` and `cos` can move the sample point by several hundredths of a field cell. The shader uses a bounded polynomial instead.
- The soup keeps its random sequence, stasis hash and pointer brush on the CPU. Only the baked ink is uploaded.
- Capping columns past the cell ceiling: rejected because a left-aligned shorter grid pushed the hole off-centre.

## Details

- `renderLayers` skips stop 0, which matches the background, and builds each layer row into a preallocated array joined once, trimming trailing spaces.
- The attachment finds layers by `[data-ascii-layer]` and `[data-ascii-stack]`. Layers align top-left inside a centred `.stack`, because trimming gives each layer a different width.
- Until the attachment measures the page, the prerendered frame sizes itself in CSS to the final composition: `--field-font` is the shorter viewport side over `SSR_ROWS` and `.stack` is `SSR_COLS` characters wide. The one-column grid on `.field` keeps a stack wider than the screen centred. Without this the art started off centre and cut off on phones, then jumped into place.
- `.layer` has `transform: translateZ(0)` to force greyscale antialiasing; subpixel fringes measured as colours like `#000D25` on a black-to-gold ramp.
- The route measures a hidden `.layer.probe` sized to 100 monospace characters by ten line heights. The four visible layers keep their intrinsic dimensions.
- JetBrains Mono is `font-display: swap`, so the grid rebuilds once after `document.fonts.ready`.
- `FPS` caps rendering at 24. `MAX_CELLS` (50,000) is enforced by scaling `--field-font` up over at most three passes, because `MIN_ROWS` (16) can bind on wide, short viewports.
- `INTRO_TIME` (0.8s) fades the soup in after each build so generation zero does not pop onto the prerendered frame.
- `observeActive(null, ...)` pauses the loop while the tab is hidden.
- `.greeting` sits on a solid `var(--bg)` plate so dense soup cannot swallow it.

## WebGPU shading

- `ascii.wgsl` repeats `shadeCell` in `f32` and packs each cell into a byte: character index, stop and a recheck bit. `resolveLayers` recomputes the rechecked cells with `shadeCell` in `f64`, then both paths build strings with `composeLayers`. Shaping constants reach the shader as pipeline overrides from `SHADING`, so `ascii.ts` stays their only source.
- `TOLERANCE` (2^-11) sets the recheck band, in luminance around every character and stop threshold and in field cells around the edge of the field, where sampling drops to zero. The analytic worst case is about 1.4e-4 in luminance and 8e-5 field cells. The measured maximum on an NVIDIA Turing card was 5.1e-6. The band must stay under 8.7e-4, where empty cells of one Bayer rank would all be rechecked.
- Phase is rebased on the CPU in `f64` every `PHASE_SPAN` (16s), so error does not grow with time on the page. The shader has its own sine and cosine built from basic arithmetic, whose accuracy WGSL does bound.
- The page imports the compute module only if WebGPU is present and enabled. Before presenting text, `createAsciiCompute` requires an exact match with CPU text on a synthetic frame at a quarter of the tolerance. Leaving the page cancels setup and releases the buffers.
- A redraw submits at most one readback. A redraw that arrives while one is pending replaces the waiting frame, and the newest frame always runs. Text appears when the readback resolves, a median 4.7ms after the redraw at 49,920 cells on that card.
- A new grid is drawn on the CPU in the same task as the resize, so the text never disagrees with the measured stack, then the GPU redraws the same frame. Results from a replaced grid or an unmounted page are dropped. A readback that resolves in a hidden tab still lands, because it is the last frame drawn.
- Device loss redraws the last requested frame on the CPU and stays there until the page reloads. `?webgl` skips WebGPU.
- `data-backend` on the stack is `webgpu` or `cpu`, set with each frame to name what shaded it. It is absent from the prerendered HTML.

## CPU shading in Blood

- `blood/ascii/ascii.blood` ports `shadeCell` to `src/lib/shaders/ascii.wasm`. One call shades the whole grid into the packed bytes the GPU returns, and `resolveLayers` turns them into text. TypeScript keeps the grid, the soup and the string assembly.
- `ascii.ts` stays the reference and the only source of the shaping constants, field and Bayer offsets, which are copied into the module's memory once. It also renders the prerendered frame, the source comment, the first frames, and every frame when WebAssembly is missing, fails to load or traps.
- Sine and cosine come from one quadrant reduction instead of the library calls, and cells outside the vignette skip the field. Results can differ from JavaScript in the last few bits, so a cell sets the recheck bit, and TypeScript decides it, when its character or stop value is within 1e-9 of a rounding step or its sample point is within 1e-9 of the edge of the field. The reduction loses that accuracy at very large angles, so TypeScript shades every frame after 2^24 seconds of animation (194 days). `tests/ascii-wasm.test.mjs` compares the text of both across grids, times and soup strengths.
- The page fetches the module only when it shades on the CPU: without WebGPU, with `?webgl`, or after WebGPU fails. The Observatory lens always uses it.
- To rebuild, put Blood 0.0.25 on `PATH`, point `BLOOD_CC` and `BLOOD_WASM_LD` at a Clang and `wasm-ld` with the wasm32 target, and run `blood/ascii/build.sh`. Then run `pnpm test:unit`.
