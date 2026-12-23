# Benchmark sub-routes, legacy hash forwarding and the Markdown mirror

The agent browsers report moved from one page with client-side tab panels to eleven prerendered routes (`/benchmarks/agent-browsers` plus ten sub-routes). Each tab is now a canonical URL with its own title, description, `<h1>`, `TechArticle` and `BreadcrumbList`, so search engines and AI answer engines can cite the Drivers, Memory or Security results directly instead of one page whose hidden panels they could not rank.

## Considered options

- Keeping `role="tablist"` panels with `hidden="until-found"`: rejected. Every panel shipped in one 1 MB document under one title and description, and hidden panels carried no URL of their own to cite.
- `role="tab"` links: rejected. The tabs now load pages, so they are a `<nav aria-label="Benchmark results">` of links with `aria-current="page"`, per the ARIA authoring guidance for page navigation.
- Dropping old `#fragment` links: rejected. Inbound links such as `/benchmarks/agent-browsers#chart-s1-peak-ram` predate the split.
- A hand-written Markdown report: rejected because it would drift from the page.

## Details

- `src/lib/content/benchmarks/agent-browsers-routes.ts` owns the route order, paths (typed as SvelteKit `RouteId`), tab label keys, SEO titles and descriptions, `<h1>`, hero summary, discovery sections and the `hashToSubroute` map. The summary route reads its title, description, `<h1>` and summary from `agentBrowsersCopy`.
- `src/routes/benchmarks/agent-browsers/+layout.svelte` holds the hero, tab navigation, `SeoHead`, the shared footer and every `--browser-*`, `--driver-*` and `.bench :global(...)` rule. Each `+page.svelte` renders only its components. The footer carries `data-dock-clear` so `SiteDock` stows at the bottom of every sub-route.
- Every route shares one compact hero: the `<h1>`, hero summary and meta line beside the Summary automaton plate. Per-route hero charts were removed so the tabs and the first results sit above the fold on desktop; the results live in each route's body.
- All routes reserve the same hero height at each viewport size (`--hero-height` plus `--hero-pad` on `.hero-text`), sized to the longest route text, so switching tabs never shifts the tab bar. Below 52rem the automaton follows the tabs.
- Tab links keep the menu in place. Once it sticks, switching tabs starts the new results directly below it. The active link scrolls horizontally inside the tab strip, whose edges fade only where more tabs are hidden. The strip restates `animation-duration: auto` after its two-animation shorthand, because the CSS build expands that shorthand and writes the missing durations as `0s`, which finishes both fades at once. Popstate keeps SvelteKit's scroll restoration.
- Legacy hashes: after each navigation and on `hashchange`, the layout scrolls to the element when it exists on the current page. Otherwise, when `hashToSubroute` maps the id to another sub-route, it calls `goto(path#id, { replaceState: true })` and scrolls to the element there. A `panel-*` id with no element scrolls to the panel body. Add new chart, table and section ids to `hashToSubroute` only when an old single-page link could point at them.
- `/benchmarks` is a prerendered `308` to `/benchmarks/agent-browsers`. The Cloudflare adapter writes it to `_redirects`.
- Only `datePublished` is visible (one `<time>` in the hero meta line). `dateModified` stays in JSON-LD, `article:modified_time` and `sitemap.xml`, as for the essay ([ADR 0008](0008-test-suite-invariants.md)).
- `/benchmarks/agent-browsers.md` is prerendered by `src/lib/markdown-benchmark.ts` from the copy, routes, tier lists and solutions modules. The root `SeoEntry` advertises it through `markdownPath`, the `Dataset` distribution and `/llms.txt`.
