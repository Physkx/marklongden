# marklongden.com

Personal site. SvelteKit, fully prerendered, served as static assets by Cloudflare Workers at `marklongden.com`.

## Commands

```bash
pnpm install
pnpm dev           # vite dev server
pnpm check         # weed and comment ratchets, then svelte-check
pnpm verify        # check, unit tests, then build and SEO output tests
pnpm build         # prerender to .svelte-kit/cloudflare
pnpm preview       # build, then serve the Worker locally
pnpm test:e2e      # playwright tests against the production build
pnpm plates        # rebake dithered plates and sizes from art/src/
pnpm films <name>  # re-encode one essay film from art/raw/
pnpm og            # regenerate static/og/ social cards
pnpm deploy        # build, then wrangler deploy
```

## Routes

| Path | What it is |
| --- | --- |
| `/` | Home: Hero, Skills, Writing, Benchmarks, Links and a footer index. |
| `/blog/programmers-of-the-universe` | The Programmers of the Universe essay. |
| `/benchmarks/agent-browsers` | AI agent browser benchmark report (11 prerendered routes; `/benchmarks` redirects `308`). |
| `/game-of-life` | Conway's Game of Life. |
| `/blog/programmers-of-the-universe.md`, `/benchmarks/agent-browsers.md` | Markdown editions of the essay and benchmark report. |
| `/rss.xml`, `/llms.txt`, `/sitemap.xml` | Feed and discovery outputs. |

`/singularity` remains reachable as an unlisted (`noindex`) experiment.

Design tokens and rules are in [DESIGN.md](DESIGN.md) (full reference in [.impeccable/design-full.md](.impeccable/design-full.md)), domain terms in [GLOSSARY.md](GLOSSARY.md), and decisions in [docs/adr](docs/adr/).

## SEO

- `src/lib/seo.ts` builds titles, descriptions, canonicals, social images and indexability; `src/lib/schema.ts` builds the JSON-LD graphs; `SeoHead.svelte` renders them.
- `/sitemap.xml` lists the indexable entries, and `static/robots.txt` allows crawling and points to it.
- `pnpm test:seo` builds the site and checks the output. Conventions: [ADR 0007](docs/adr/0007-content-and-seo-schema-conventions.md).

## Colour system and rendering

All colour lives in `src/app.css` as custom properties: `:root` is dark (black, near-black, brass) and `:root[data-theme='light']` is light (paper, white, oxblood). Inverted panels (`.invert`), forced-dark subtrees (`[data-force-dark]`), plates, films and native WebGPU/WebGL2 renderers read the same five-stop `--dither-*` ramp.

`src/lib/theme.ts` picks the opening theme by route: `/blog/...` opens light and every other route opens dark. The OS `prefers-color-scheme` is not consulted. A stored choice wins. `src/hooks.server.ts` injects `NO_FLASH_SCRIPT`, `SCRIPT_RETRY` and the ASCII source comment into `app.html` at prerender, and page CSS is inlined in the HTML.

Never style `body` or `html` from a route component, even through `:global`. Hover preloading loads a route's stylesheet without mounting it, so the rule repaints whatever page the reader is on.

## License

- **Code** (`src/`, `scripts/`, `tests/` and configuration): [MIT](LICENSE).
- **Writing and original artwork** (essays, benchmark reports, `art/`, `static/plates/` and `static/films/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Excluded and third-party assets**: Personal portraits (`static/mark-longden.jpg`, `static/mark-longden-hero.webp`) and the ITarchitects mark (`static/itarchitects-mark.png`) are all rights reserved. Third-party product logos in `static/logos/` belong to their respective owners. Bundled fonts in `static/fonts/` (Cormorant Garamond, EB Garamond and JetBrains Mono) remain under SIL OFL 1.1, and `static/galaxy-ngc1300.webp` is credited to NASA, ESA and The Hubble Heritage Team (STScI/AURA). `scripts/comment-scanner/` bundles Oxc and other Rust crates under the licences in its [LICENSES.txt](scripts/comment-scanner/LICENSES.txt).
