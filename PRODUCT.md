# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Agent and infrastructure builders:** engineers choosing browsers, models and drivers for AI agents, who come for the benchmark reports and the technical essays and need findings they can act on.
- **Peers checking Mark:** people arriving from LinkedIn, GitHub or ITarchitects who want to see how Mark thinks and works.
- **Curious general readers:** people drawn in by the essays, the dithered artwork and the interactive experiments.

## Product Purpose

Personal site for Mark Longden, an IT Architect in New Zealand. It introduces his background, links to GitHub, LinkedIn and ITarchitects, and publishes long-form essays, original artwork, interactive experiments (`/game-of-life`; `/singularity` is unlisted) and benchmark reports.

Success means two things: agent builders cite or reuse the benchmark findings and data to make decisions, and visitors leave with an accurate, strong picture of Mark as an IT architect.

It is not a commercial site: there are no service packages, pricing, testimonials, case studies or conversion funnels, and none should be added without Mark's direction.

## Positioning

First-hand and on the record. Mark runs the tests and builds the work himself, and publishes the results in full, including failed runs, held combinations and awkward findings.

## Operating Context

- Fully prerendered SvelteKit site served as static assets by Cloudflare Workers (`marklongden.com`). A push to `main` deploys production.
- Readers arrive on desktop and phone. Benchmark reports are dense: multi-route tabbed sections, tier lists, charts with data tables, and wide comparison tables.
- Content is also read by agents and feed readers through `llms.txt`, the essay and benchmark Markdown mirrors, `rss.xml` and `sitemap.xml`.
- Current topics: agent engineering, full-stack development, infrastructure, 3D and graphics, systems thinking, emergence and recursion.

## Capabilities and Constraints

- Benchmark reports live under `/benchmarks/` (eleven prerendered routes under `/benchmarks/agent-browsers`, with `/benchmarks` redirecting `308`). Figures come from a typed data module, prose from a separate copy module, and chart and table labels from `src/lib/components/benchmarks/labels.ts`.
- Charts and tables use the site's own tokens; only the hero and images are dithered.
- No `prefers-reduced-motion` guards. Mark removed them on purpose.
- Operational rules and frozen content facts live in `docs/agents/state.md`; architectural decisions live in `docs/adr/`.

## Brand Commitments

- Keep Mark's factual identity (`Mark Longden`, `IT Architect`, `New Zealand`) and his portrait, writing and profile links intact.
- Keep the tone personal and technically grounded. Treat speculative ideas as speculation rather than established fact, and make only specific, accurate claims.

## Evidence on Hand

- Essay: "The Programmers of the Universe" at `/blog/programmers-of-the-universe`.
- Original stills in the untracked `art/src/` on ubuntu-pcs, baked to `static/plates/`; 26 gallery plates in `src/lib/content/plates.ts`; figure films in `static/films/`.
- Interactive pieces: `/game-of-life` (and unlisted `/singularity`).
- Published agent browser benchmark report, data and copy under `/benchmarks/agent-browsers` and `src/lib/content/benchmarks/`.
- Mark's portrait and profile links.
- There are no testimonials, client logos, case studies or pricing. Never fabricate them.

## Product Principles

1. Publish what was actually run, failures included, and claim nothing the data does not show.
2. Keep every figure inspectable: each chart has its table, and numbers trace back to the data module.
3. Personal, not commercial: no sales copy, services or funnels.
4. Label speculation as speculation.
5. Readable by both people and agents.
