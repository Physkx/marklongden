# Every page carries the singularity as an ASCII comment

Each prerendered page ships an HTML comment holding frame zero of `/singularity` with the greeting. The comment does not name the route, which is unlisted. `sourceComment()` in `src/lib/ascii.ts` builds it from the same field and shading as the route, so there is no second drawing.

## Details

- `src/app.html` cannot import TypeScript, so `handle` in `src/hooks.server.ts` replaces `<!--ml:no-flash-->` and `<!--ml:ascii-->` with `NO_FLASH_SCRIPT` and `sourceComment()`. It runs at prerender, so built HTML already contains both.
- `sourceComment()` caches its result, so a build renders the block once. Every route is static; none of it runs at request time.
- The function returns the `<!--` and `-->` delimiters with the art, so `app.html` holds only a placeholder.
- Blank rows above and below the disc are trimmed.
- `COMMENT_COLS` (72) and `COMMENT_ROWS` (46) keep the block readable inside a terminal width without bloating every document.
- An HTML comment may not contain `-->`. The ramp has no angle brackets, but the greeting is free text, so `assertCommentSafe` rejects any `<` or `>`.
- `/singularity` is unlisted since 2026-12-23. The page still answers at its URL, but it sets `noindex`, and the site dock, footer, `/llms.txt`, `sitemap.xml` and this comment leave it out. `robots.txt` keeps allowing it, because a crawler has to fetch the page to see the `noindex`.
