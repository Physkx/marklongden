# Live state

Agent workflow posture: **BUILD**

Update facts in place in the same commit. Git holds history, the owning ADR holds the rationale, and [the repo router](../../AGENTS.md) holds task checks and Git workflow.

## What this repo is

marklongden.com publishes Mark's essays, illustrations, interactive experiments and benchmark reports, and nothing else. SvelteKit 3, Svelte 5 runes and pnpm, served by Cloudflare Workers through `@sveltejs/adapter-cloudflare`.

## Operations

- The production Worker is `mark-longden`. Keep `name` in `wrangler.jsonc` matching it so deploys update the existing Worker and keep the `marklongden.com` route.
- A push to `main` is a production deploy. Cloudflare Workers Builds is connected to `Physkx/marklongden`: about a minute after each push it builds and deploys `mark-longden` and reports a `Workers Builds: mark-longden` check on the commit. `wrangler deployments list` shows the versions; `wrangler rollback <version-id>` restores one.
- `pnpm check` does not prerender. Prove anything that reads `page.url` or query strings with `pnpm build` or `pnpm verify`.
- `/llms.txt`, `/rss.xml`, `/blog/programmers-of-the-universe.md` and `/benchmarks/agent-browsers.md` are prerendered from the content and `src/lib/seo.ts`; never hand-edit them. The root `_headers` sets both Markdown mirrors' type and canonical `Link`, the feed's type, the immutable `/fonts` cache and a one-day cache on `/og/*`, `/plates/*` and `/logos/*`.
- The essay record in `src/lib/content/essays.ts` owns publication and revision dates and the outline. Revision dates and other pages' `lastModified` are set by hand for substantive revisions.
- The agent browsers report's publication and revision dates live in `src/lib/content/benchmarks/agent-browsers-routes.ts` and apply to all eleven routes. Bump the revision date by hand for substantive changes.

## Art pipeline

- All of `art/` is gitignored and exists only in the canonical checkout on ubuntu-pcs. Run `pnpm plates`, `pnpm films` and the `render:*` scripts there: worktrees and other hosts have no sources. The committed artefacts are the bakes in `static/`.
- `art/src/` has no Git copy; keep the canonical checkout's working copy intact.
- `art/raw/` keeps only the clips `scripts/encode-films.mjs` reads and the glow render scripts in `h3/quantum-20261013/`. The raw clips for `fig-conway`, `fig-metamorphosis` and `fig-cycle` are missing, so those films cannot be re-encoded.
- `pnpm plates` deterministically bakes the active plates and slides from `art/src/`. An unexpected diff means a changed source or bake setting.
- Use `pnpm films <name>`. An unscoped run fails without every raw clip, and where it runs it rewrites every MP4 with unequal bytes, because x264 is not bit-reproducible.
- A film's framing is its plate still's framing. Recropping one means recropping both, then `pnpm plates` and `pnpm films <name>`.

## Tests

- Never pass a large typed or pixel array to `assert.deepEqual`. A mismatch diffs both sides in full and can exhaust host memory. Count mismatches and fail with one line, as `assertSameSequence` in `tests/hypergraph.test.mjs` does.
- Run a suspect test capped first: `systemd-run --user --scope -p MemoryMax=2G -p MemorySwapMax=0 timeout 60 node --test <file>`.

## Product rules

- No `prefers-reduced-motion` guards anywhere. Mark removed them on purpose; do not reinstate them.
- Removing stills from `art/src/` requires explicit approval (STOP rule). Retired films stay out of `film-meta.ts` and `scripts/encode-films.mjs`.
- The gallery holds static `<Plate>` entries only: 26 in `src/lib/content/plates.ts` (XXVI). Films stay outside it and toggle playback on a click or tap anywhere on the figure; their titles live in `film-titles.ts`.
- Benchmark reports live under `/benchmarks/`; `/benchmarks` redirects `308` to `/benchmarks/agent-browsers`. The report is eleven prerendered sub-routes (`/benchmarks/agent-browsers` plus `/drivers`, `/memory`, `/models`, `/privacy`, `/scripting`, `/security`, `/signed-in`, `/cloud-apis`, `/controls` and `/data`) sharing one layout, each a `TechArticle` with breadcrumbs in `seoEntries`, `sitemap.xml`, `/llms.txt`; the root also carries a `Dataset` and is in `/rss.xml`. Route metadata and the legacy `#hash` forwarding map live in `agent-browsers-routes.ts` ([ADR 0083](../adr/0083-benchmark-subroutes-and-discovery.md)). Each page renders figures from a typed data module and all prose from a separate copy module in `src/lib/content/benchmarks/`; chart and table labels live in `src/lib/components/benchmarks/labels.ts`. Charts use LayerChart with the `--chart-*` tokens in `src/app.css`; only the hero and images are dithered.
- Four essay images are undithered `<img class="fig-image">`: `/fig-web-and-mind.webp`, `/fig-extreme-deep-field.webp`, `/fig-black-hole.webp` and `/fig-invention.webp`. Never move them into `art/src/`.
- [The Observatory](../adr/0087-the-observatory.md) links to `/singularity`, `/aeon`, `/contraction`, `/oldest-machine` and `/game-of-life`. Only The Observatory links to `/singularity` and `/oldest-machine`. `/singularity`, `/aeon`, `/contraction` and `/oldest-machine` use `noindex` and stay out of the sitemap and `/llms.txt`.
- `three` is retired: all live GPU surfaces use native WebGPU shaders with WebGL2 or Canvas 2D fallbacks ([ADR 0016](../adr/0016-three-js-curated-dynamic-barrel.md)).

## Essay copy

- Remaining section ids (`#s1` to `#s17`, excluding retired `#s12`) are frozen for inbound links. When a section is inserted, renumber the displayed Roman numerals only.
- No Tool lyric echoes.
- Figure captions and alt text describe visible forms only.
- The 2018 cosmic Bell test sentence says the quasar light travelled at least 7.8 billion years. It never claims the loophole is closed.
