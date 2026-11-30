# /singularity text layers, measurement and loop

`src/routes/singularity/+page.svelte` renders the field directly as four stacked `<div>` layers, one per non-background stop, updated through `textContent` by `asciiSingularity` in `src/lib/attachments/ascii.svelte.ts`. The prerendered HTML carries a `160x72` frame (`SSR_COLS`, `SSR_ROWS`), so the art is real text in the source before the attachment re-measures.

## Considered options

- Per-character `<span>`s through `innerHTML`: rejected as too expensive every frame.
- A `<canvas>`: rejected because the markup would no longer contain the art as text.
- `<pre>` layers: rejected. The parser strips a newline right after `<pre>` but `textContent` does not, so a layer with an empty first row shifts a row between SSR and hydration. Layers use `white-space: pre`.
- Hardcoded glyph metrics: rejected because monospace metrics vary and cell aspect decides whether the galaxy is round.
- Copying `getComputedStyle(layer).font` to the probe: rejected. The `font` shorthand serialises to `""` when a longhand such as `font-variant-ligatures: none` cannot be expressed, and the probe silently measures the serif.
- Native refresh rate: rejected. ASCII motion reads as noise above about 24 fps.
- Capping columns past the cell ceiling: rejected because a left-aligned shorter grid pushed the hole off-centre.

## Details

- `renderLayers` skips stop 0, which matches the background, and builds each layer row into a preallocated array joined once, trimming trailing spaces.
- The attachment finds layers by `[data-ascii-layer]` and `[data-ascii-stack]`. Layers align top-left inside a centred `.stack`, because trimming gives each layer a different width.
- `.layer` has `transform: translateZ(0)` to force greyscale antialiasing; subpixel fringes measured as colours like `#000D25` on a black-to-gold ramp.
- `.layer` must never get a `width` or `height`. `measure` clones its `className` onto a hidden 100x10 block of `M`, and a sized layer makes the probe report the container and collapses the grid to a few huge cells.
- JetBrains Mono is `font-display: swap`, so the grid rebuilds once after `document.fonts.ready`.
- `FPS` caps rendering at 24. `MAX_CELLS` (50,000) is enforced by scaling `--field-font` up over at most three passes, because `MIN_ROWS` (16) can bind on wide, short viewports.
- `INTRO_TIME` (0.8s) fades the soup in after each build so generation zero does not pop onto the prerendered frame.
- `observeActive(null, ...)` pauses the loop while the tab is hidden.
- `.greeting` sits on a solid `var(--bg)` plate so dense soup cannot swallow it.
