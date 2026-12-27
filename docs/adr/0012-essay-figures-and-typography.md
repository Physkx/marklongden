# Essay styles, figure treatments and quotations

`src/routes/blog/programmers-of-the-universe/+page.svelte` scopes every rule to `.essay` and never styles `:global(body)` (see [ADR 0001](0001-colour-system-and-theme-tokens.md)). Engraving plates and undithered images share the prose measure, and inline-note quotations are set apart from display interruptions.

## Details

- Engraving plates (`.fig-plate`) span the full prose measure at any aspect ratio so their line work stays as legible as the text.
- Four figures are undithered `<img class="fig-image">` files in `static/`: `/fig-web-and-mind.webp`, `/fig-extreme-deep-field.webp`, `/fig-black-hole.webp` and `/fig-invention.webp`. They stay out of `art/src/`, because the bake maps ink to light and a photographic source comes out as a negative in the dark theme. For `fig-invention` that would also put out the candle flame the image is about.
- `.fig-linked` keeps DOM order plate, `.fig-link`, `<figcaption>` so the caption stays the figure's last child. Flexbox `order` (`1` on the caption, `2` on the link) shows plate, caption, then link. The links under `fig-conway` and `fig-aeons` open `/game-of-life` and [`/aeon`](0086-aeon-crossing.md).
- `.quote-figure` sets a long quotation as a note: its caption aligns to the blockquote text with `margin-left: calc(3.1rem + 1px)` (2rem margin, 1.1rem padding, 1px border) and is roman so it does not run into the italic quote.
- `.pull-quote` interrupts at full measure with rules matching `nav.toc`, drops the blockquote indent and border, uses Cormorant Garamond, and sets its attribution in small capitals like `.epigraph-source`.
- `EssayBackdrop` mounts `GoldLiquid` (see [ADR 0079](0079-liquid-heightfield-overlay.md)) in a fixed `z-index: 0` layer behind the article, which carries `z-index: 1` and an opaque surface, so the liquid shows only in the gutters. It mounts only when the gutter beside its `avoid` element is at least 120px; the article is centred, so checking `getBoundingClientRect().left` covers both sides, and phones never build the canvas. The article carries `data-liquid-still`, so the pointer leaves no stroke while it is over the text and the simulation sleeps during reading. It replaced the Game of Life strip. `ReadingSpine` gives fixed section navigation and reading progress ([ADR 0081](0081-reading-spine-and-plate-morph.md)).
