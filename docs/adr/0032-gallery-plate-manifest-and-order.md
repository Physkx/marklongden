# Gallery manifest, order, numerals and proof slides

`src/lib/content/plates.ts` is the curated list of static gallery plates, 26 entries (`XXVI`). Each entry has a `name`, `title` and `line`, and takes its plate (`w`, `h`) and slide (`sw`, `sh`) sizes from `plate-sizes.ts`. Membership makes `Plate.svelte` a gallery button. Order follows the site's reading order and `toRoman` numbers the plates.

## Considered options

- Animated figures in the gallery: removed on 2026-11-29. `Film` figures toggle playback on click instead (see [ADR 0045](0045-film-playback-and-lifecycle.md)). `plates.ts` throws if an entry is named in `film-titles.ts`, so a film cannot slip back in.
- `ouroboros` in the gallery: rejected. It is a thumbnail inside an `<a>`, and a `<button>` inside an anchor is invalid HTML.
- Listing plates the site does not render: rejected because it creates slides nothing links to.

## Details

- The four home skill plates come first, then the essay's still figures in argument order, so opening the gallery mid-essay lands inside the essay's sequence.
- Adding a plate to a page without adding it here leaves it decorative; adding it here without placing it creates an orphan slide.
- The slide is `art/src/<name>-proof` when it exists: the engraving inside an embossed plate mark on worn paper, modelled on `fig-life`, which therefore has no proof. Otherwise the slide is the plate's own still. `-proof` stills get no dithered bake.
- Stage dimensions come from `plateSourceSizes`; clickability and order stay keyed to `name`.
- `Plate.svelte` uses `w` and `h` (the bake it draws); `PlateGallery.svelte` uses `sw` and `sh` (the file it shows) and never upscales past them, because the source art comes from video-model frames and upscaling invents pixels.
