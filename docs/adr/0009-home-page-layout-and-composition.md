# Home page layout

`src/routes/+page.svelte` has no header bar or navigation menu. The hero fills the first screen, the page reads top to bottom, sections run full bleed around an inner `.wrap`, and `#blog` is the only inverted panel because writing is the site's main purpose.

## Considered options

- A page-level navigation system for the section ids: dropped on 2026-11-24 (issue #13). `#top`, `#skills`, `#blog` and `#contact` stay as plain anchors; the scroll cue links to `#skills`.
- Sizing `.hero` with `100dvh`: rejected. A retracting mobile URL bar grows `dvh` mid-scroll and the galaxy appears to zoom. `100svh` holds per orientation, at the cost of a strip of the next section showing once the bar retracts.
- Sizing `.hero-title` in `vw`: rejected. The title is bounded by `.hero-portrait-column`, a `container-type: inline-size` container, so it sizes in `cqw`.
- Stacking the hero on landscape phones: rejected. They have desktop proportions without the height for a stacked portrait.
- Sizing the footer `.wordmark` in `vw`: rejected because `vw` includes a classic scrollbar and clips the last glyph. `footer` is an inline-size container instead.

## Hero

- `GlitchPortrait` is the LCP element with `fetchpriority="high"` and `alt=""`; the `<h1>` right after it names Mark.
- The home route publishes `--hero-p` and passes the same scroll progress to the galaxy. Home cards use scoped CSS view timelines: their top edge travels from 96% to 62% of the viewport as they rise 22px and fade from 72% to full opacity. Browsers without the required timeline range use the same component-owned animation frame to update card opacity and position. Leaving Home cancels the frame and removes its scroll and resize listeners. Reduced motion keeps cards stationary and fully opaque.
- `--hero-gutter` aligns portrait, copy and scroll cue on one left edge. `--hero-stack-scrim` runs downward because stacked copy sits at the foot of the hero.
- Desktop `.portrait-band` is `flex: 0 1 auto`, so short viewports shrink the portrait before pushing the title out. `.hero-title` is `min(17cqw, 100px)` (`88px` stacked): `LONGDEN` measures about 4.7 times its font size at weight 300.
- Below 1024px, `.hero-portrait-column` uses `justify-content: flex-end` so spare height collects above as one band of galaxy. Stacked `.portrait-band` uses `aspect-ratio: 4 / 5` with `max-height: 42svh`, so `cover` crops width only and keeps the head. Stacked `.hero-content` reserves 92px at the bottom, which also keeps the copy clear of the site dock. The scroll cue aligns left at every width because the dock owns the bottom centre ([ADR 0080](0080-site-dock-and-command-palette.md)), and hides at 700px and below, where the dock spans most of the width.
- Up to 700px the band narrows to half the measure, pinned left, so the galaxy shows beside it. From 701px to 1023px it caps at `calc(48svh * 4 / 5)` wide and `48svh` high so tablets do not crop to a face.
- Landscape phones (below 1024px wide and 600px high) return to two columns with `height: 38svh`, because stacked `.hero` is `height: auto` and gives percentage heights no definite base.

## Skills and links

- Each skill group pairs with a plate chosen for its idea: `tessellation` (emergence) for Agent Engineering, `staircase` (impossible iteration) for Full stack development, `mobius` (an endless unattended surface) for Infrastructure, `gallery` (a recursive interior) for 3D and graphics.
- All four pass `ratio="4 / 3"` so the `<h3>` headings line up. From 1024px, `.group-plate--tessellation` shifts `background-position` to `calc(50% - 1.5rem) center` to align its ink optically with the copy. `.group-plate--mobius` uses `background-size: 135%` to match the weight of the `gallery` plate.
- GitHub and LinkedIn icons use `fill="currentColor"`. The ITarchitects link is HTML text with its monogram (`img.ita-mark`, `alt=""`) as the icon, set in the brand pair (`--ita-strong` on "IT", `--ita-muted` on "architects"), which swaps on hover and focus.

## Footer

- `.footer-links` uses `gap: 0` and `margin-block: -0.45rem`, and each link `padding-block: 0.45rem`, so the space between links is clickable and a 0.7rem line box is no longer a 20px target.
- `.wordmark` is `calc((100cqw - var(--gutter) * 2) / 8)` because "MARK LONGDEN" is about eight times its font size wide. Wide screens set `--gutter: 0px` so it runs full measure, and `data-dock-clear` stows the site dock while it is visible.
- `.wordmark` is `pointer-events: none`: at `line-height: 0.8` its hit box still reaches about 50px above the glyphs and, past 1840px, covers the last footer link. It is decorative (`aria-hidden`, `user-select: none`).
- `margin-bottom: -0.067em`, from Cormorant Garamond's metrics, sits the glyphs flush with the page edge.
