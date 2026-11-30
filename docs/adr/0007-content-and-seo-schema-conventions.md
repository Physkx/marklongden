# Essay records, stable section anchors and discovery outputs

Each essay record supplies its identity, dates, artwork and ordered outline to both the reading page and the site's discovery outputs. Sections retain their anchors as reading order changes. JSON-LD expands bare dates to midnight UTC ISO 8601 datetimes to preserve New Zealand calendar dates.

## Details

- `src/lib/content/essays.ts` owns the essay titles, subtitles, dates, blurbs, thumbnails and outlines. The index lists essays newest first and uses SvelteKit `RouteId` for links.
- Publication and substantive revision dates use ISO `YYYY-MM-DD` strings.
- Each outline entry owns its title, anchor and discovery summary. The outline supplies the HTML headings, Contents, Markdown headings, structured data and `/llms.txt`. Roman numerals come from the outline order.
- `isoDateTime` in `src/lib/schema.ts` appends `T00:00:00Z` to bare `YYYY-MM-DD` dates because Google's `ProfilePage` and `Article` checks reject bare dates and require an ISO 8601 datetime with a timezone. Midnight UTC preserves the same calendar date in New Zealand (`UTC+12` / `UTC+13`).

## Revision policy

- Set the essay's revision date and each other page's `SeoEntry.lastModified` for a substantive revision to the argument, sections, figures or references. Spacing, orphan fixes, typos and figure moves retain their existing dates. These dates feed `dateModified`, `article:modified_time`, sitemap `<lastmod>` and RSS `lastBuildDate`.

## Schema and metadata conventions

- `BlogPosting.headline` and `alternativeHeadline` use the essay's visible title and subtitle. The longer SEO `<title>` lives in `SeoEntry.title` and the `WebPage` name.
- `BlogPosting.hasPart` lists one `WebPageElement` per essay section. Existing anchor IDs (`#s1` to `#s17`, excluding `#s12`) are part of the public URL; `#geometry-of-loops` and `#convergence` were retired with their sections and `#s12` was merged into `#s13` on 2026-12-01. Keep each ID when renaming, moving or renumbering its section. `pnpm test:seo` checks that every published fragment resolves to a section.
- `Person.worksFor` names ITarchitects as the employer. `sameAs` and `rel="me"` are reserved for profiles that are Mark himself (GitHub, LinkedIn), so the ITarchitects link on `/` never carries `rel="me"`.
- `/svg-animation` is a working demo, not writing. It renders `noindex,follow` through `SeoHead`, keeps a self-canonical, and stays out of the sitemap.

## Social cards and machine-readable outputs

- Open Graph and Twitter images are `1200x630` PNGs in `static/og/`, generated deterministically by `node scripts/generate-og-images.mjs`. The essay card trims the empty `--fig-page` margin from `static/plates/fig-cover-dark.png` and scales it by the largest whole number with `kernel: 'nearest'` so the dither cells stay crisp. Rerun the script after a plate or palette change and commit the output.
- `/blog/programmers-of-the-universe.md`, `/llms.txt`, and `/rss.xml` are prerendered routes built from the same content and `src/lib/seo.ts` entries as the pages, so they cannot drift from the HTML. The Markdown mirror is generated from the essay source by `src/lib/markdown-essay.ts`; never hand-edit a copy.
- The root `_headers` file gives the Markdown mirror `Content-Type: text/markdown` and a `Link: rel="canonical"` header pointing at the HTML essay, and gives `/rss.xml` its RSS content type. The Cloudflare adapter appends its `/_app/*` rules to this file at build time.
