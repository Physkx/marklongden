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
- The button form matches the `<div>` at rest, so edgeless plates gain no border. It shows `cursor: zoom-in` and a `.plate-cue` with an expand icon on hover and focus, and its `aria-label` names the plate (`Open plate <numeral>, <title>, in the gallery`).
- Dark bakes of `fig-*` plates use `--fig-page` for stop 0 because they sit on the essay's `--surface` card. Home plates need nothing: dark `--bg` is black, matching `--dither-0`. `ouroboros` illustrates the essay but only appears as the blog-list thumbnail on the inverted panel's `--bg`, so it keeps `--dither-0`.
