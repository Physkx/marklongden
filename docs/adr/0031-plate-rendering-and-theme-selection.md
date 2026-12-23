# Plates render as CSS backgrounds with selector-driven themes

`src/lib/components/Plate.svelte` draws a plate as a CSS `background-image` with `image-rendering: pixelated`. The global `.plate` rules in `src/app.css` choose the dark or light bake by theme selector. A plate listed in `src/lib/content/plates.ts` renders as a button that opens the gallery; anything else is a decorative `<div>`.

## Considered options

- `<img>` plates: rejected. They are decorative, and a background means the inactive theme's file is never fetched.
- Picking the variant through a root custom property (`--plate-src: var(--plate-dark)`): rejected. `var()` resolves where the property is declared, so `:root` sees an unset `--plate-dark`.
- A clickability prop: rejected. Tying the button to gallery membership means no plate is clickable without a slide and no slide is unreachable. `interactive={false}` forces the decorative form.
- A blend mode to hide plate backgrounds: rejected for matching stop 0 to the surface underneath.

## Details

- `pixelated` keeps the 3px cells crisp under scaling.
- The `.plate` selectors mirror the palette selectors, including `.invert` taking the opposite bake. The rules are global so `Film.svelte` rests on the same plate.
- Plate buttons use the standard pointer. Hover leaves cards borderless, keyboard focus uses the site focus ring and only devices without hover show the expand icon. The button's `aria-label` names the plate (`Open plate <numeral>, <title>, in the gallery`).
- Dark essay figures use `--fig-page` for stop 0. Dark homepage cards leave stop 0 transparent, including on the inverted Writing panel. Drapery makes the fabric opaque on hover and shows the page around it through a soft shadow.

## Card hover

The homepage selects Maelstrom for Skills, Writing and Benchmarks cards. Illustrations inside the essay keep the default Drapery effect in the dark theme and stay still in the light theme. The page chooses the effect independently of the artwork.

The plate attachment starts on a fine-pointer hover. WebGPU and WebGL2 sample the current theme's bake using the same crop as the CSS background. WebGPU is the default. A missing or software adapter, a failed setup or `?webgl` selects WebGL2 on a fresh canvas. The canvas reports `data-backend` as `webgpu` or `webgl2`.

The first rendered frame replaces the CSS image. The easing lasts 280ms on entry and 220ms on exit. Overlapping exits finish independently. The attachment keeps one surface for reuse while cards remain mounted.

Touch and reduced motion leave the CSS plate visible. A lost device restores the plate and, during an active hover, retries with WebGL2. The same CSS plate remains available if both backends fail. Activating the card removes the canvas before the gallery flight or route transition. A standalone illustration only animates when given an explicit hover effect. The browser benchmark hero uses Maelstrom without a link, gallery action or tab stop.

### Shader parity

- `maelstrom` and `drapery` each have a WGSL and a GLSL implementation. The two use the same 64-byte block of size, crop, pointer, velocity, hover, time and paper values.
- Both upload premultiplied artwork and sample the nearest texel so transparent stop 0 stays free of fringes.
- A last-bit difference in the sample coordinates can select a neighbouring texel and change its alpha. Keep the operation order in Drapery's `bent`, `billow`, `relief`, `rise`, `stepX` and first sample, and in Maelstrom's `curl`. Check both masks and colour on the same inputs after any shader change.
