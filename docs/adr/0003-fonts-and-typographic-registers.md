# Self-hosted variable fonts and typographic registers

Variable WOFF2 fonts are self-hosted under `static/fonts` instead of loaded from `fonts.googleapis.com`. Monospace is reserved for metadata and prose stays serif.

## Considered options

- The Google Fonts stylesheet: rejected. It was the one render-blocking request gating first paint, and it served separate per-weight rules for identical variable files.

## Consequences

- Font files are not content-hashed, and `_headers` serves `/fonts/*` with `Cache-Control: public, immutable, max-age=31536000`. A replaced font must ship under a new filename, for example with a `-v2` suffix, or repeat visitors keep the old file for a year.

## Details

- `src/app.css` declares one variable `@font-face` per family, style and subset (`Cormorant Garamond`, `EB Garamond`, `JetBrains Mono`) across the full weight range.
- `src/app.html` preloads the three `latin` faces used above the fold.
- `unicode-range` splits follow Google Fonts' boundaries, so `latin-ext` files download only when a page uses a glyph such as a macron.
- `--mono` is for dates, labels, captions and skill lists. Body prose uses `--serif` (`EB Garamond`).
- `_headers` holds only hand-written rules; the Cloudflare adapter appends its `/_app/*` rules at build time.
