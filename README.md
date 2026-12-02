# marklongden.com

Personal site. SvelteKit, fully prerendered, served as static assets by Cloudflare Workers at `marklongden.com`.

## Commands

```bash
pnpm install
pnpm dev       # vite dev server
pnpm check     # weed and comment ratchets, then svelte-check
pnpm verify    # check, unit tests, then build and SEO output tests
pnpm build     # prerender to .svelte-kit/cloudflare
pnpm preview   # build, then serve the Worker locally
pnpm deploy    # build, then wrangler deploy
```

## Routes

| Path | What it is |
| --- | --- |
| `/` | Home: Skills, Writing, Experiments, Links and a footer index. |
| `/blog/programmers-of-the-universe` | The Programmers of the Universe essay. |
| `/game-of-life` | Conway's Game of Life. |
| `/singularity` | ASCII galaxy and Conway Experiment. |
| `/blog/programmers-of-the-universe.md` | Markdown edition of the essay. |
| `/rss.xml`, `/llms.txt`, `/sitemap.xml` | Feed and discovery outputs. |

Domain terms are in the [glossary](GLOSSARY.md); decisions are in [docs/adr](docs/adr/).

## SEO

- `src/lib/seo.ts` builds titles, descriptions, canonicals, social images and indexability; `src/lib/schema.ts` builds the JSON-LD graphs; `SeoHead.svelte` renders them.
- `/sitemap.xml` lists the indexable entries, and `static/robots.txt` allows crawling and points to it.
- `pnpm test:seo` builds the site and checks the output. Conventions: [ADR 0007](docs/adr/0007-content-and-seo-schema-conventions.md).

## Colour system

All colour lives in `src/app.css` as custom properties: `:root` is dark (black, charcoal, gold) and `:root[data-theme='light']` is light (white, grey, dark red). The essay uses the same tokens.

`src/lib/theme.ts` picks the opening theme by route: `/blog/...` opens light and every other route opens dark. The OS `prefers-color-scheme` is not consulted. A stored choice wins. `src/hooks.server.ts` injects `NO_FLASH_SCRIPT` into `app.html` at prerender.

Never style `body` or `html` from a route component, even through `:global`. Hover preloading loads a route's stylesheet without mounting it, so the rule repaints whatever page the reader is on.

## Hero

`src/lib/attachments/dither.svelte.ts` renders NGC 1300 in three.js: the image is sampled through an fbm displacement field, then quantised to the five `--dither-0..4` stops with an 8x8 Bayer dither. The stops are read from computed style and re-read on theme change. three.js loads dynamically, and an `IntersectionObserver` pauses rendering offscreen. Adapted from the [svelte-bits](https://github.com/DavidHDev/svelte-bits) `Dither` component.

## License

- **Code** (`src/`, `scripts/`, `tests/` and configuration): [MIT](LICENSE).
- **Writing and original artwork** (essays, articles, `art/`, `static/plates/` and `static/films/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Excluded and third-party assets**: Personal portraits (`static/mark-longden.jpg`, `static/mark-longden-hero.webp`) and the IT Architects mark (`static/itarchitects-mark.png`) are all rights reserved. Bundled fonts in `static/fonts/` (Cormorant Garamond, EB Garamond and JetBrains Mono) remain under SIL OFL 1.1, and `static/galaxy-ngc1300.webp` is credited to NASA, ESA and The Hubble Heritage Team (STScI/AURA).
