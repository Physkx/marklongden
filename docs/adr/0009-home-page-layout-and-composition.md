# Home page layout

`src/routes/+page.svelte` has no header bar or navigation menu. The hero fills the first screen, the page reads top to bottom, sections run full bleed around an inner `.wrap`, and `#blog` is the only inverted panel because writing is the site's main purpose.

## Considered options

- A page-level navigation system for the section ids: dropped on 2026-11-24 (issue #13). `#top`, `#skills`, `#blog`, `#benchmarks` and `#contact` stay as plain anchors; the scroll cue links to `#skills`.
- Sizing `.hero` with `100dvh`: rejected. A retracting mobile URL bar grows `dvh` mid-scroll and the galaxy appears to zoom. `100svh` holds per orientation, at the cost of a strip of the next section showing once the bar retracts.
- Sizing `.hero-title` in `vw`: rejected. The title is bounded by its nearest inline-size container, so it sizes in `cqw`.
- Stacking the hero on landscape phones: rejected. They have desktop proportions without the height for a stacked portrait.
- Sizing the footer `.wordmark` in `vw`: rejected because `vw` includes a classic scrollbar and clips the last glyph. `footer` is an inline-size container instead.

## Hero

- `GlitchPortrait` is the LCP element with `fetchpriority="high"` and `alt=""`; the `<h1>` right after it names Mark.
- The portrait, copy and scroll cue stay hidden until the fonts and the portrait have loaded, then `glitch-in` brings them in over 900ms, 60ms apart. Displaced slices with brass ghosts ease into place on `--ease-out`. The reveal is CSS with a 1.5s delay, `--intro-wait`, so it still runs without JavaScript or on a slow connection. `skipIntroWait()` moves it past whatever is left of that delay. It replaced the fixed 1.5s empty opening Mark had asked for, and at 9 Mbps moves the LCP from about 1.8s to 0.7s. No delay at all was rejected: a slow connection showed the name in a fallback font and the portrait as an empty panel. `introPlayed` limits it to the first Home visit in each page load, so returning to Home never blanks the hero. The fill is `backwards` only, because a forwards fill would override the cue's scroll fade.
- The home route publishes `--hero-p` and passes the same scroll progress to the galaxy. Home cards use scoped CSS view timelines: their top edge travels from 96% to 62% of the viewport as they rise 22px and fade from 72% to full opacity. Browsers without the required timeline range use the same component-owned animation frame to update card opacity and position. Leaving Home cancels the frame and removes its scroll and resize listeners. Reduced motion keeps cards stationary and fully opaque.
- The light-mode scrim is a sibling of `.hero-portrait-column`, because the column lifts 40px and fades on scroll. Inside it, the scrim pulled away from the hero's bottom edge and left a strip of bare galaxy.
- From 1024px, the square portrait and copy share two equal columns centred above the scroll cue and dock. Viewport height limits the portrait size. The title scales with the copy column so Longden stays on one line. The hero can grow beyond very short screens to keep the cue clear of the copy.
- Below 1024px, `.hero-portrait-column` uses `justify-content: flex-end` so spare height collects above as one band of galaxy. Stacked `.portrait-band` uses `aspect-ratio: 4 / 5` with `max-height: 42svh`, so `cover` crops width only and keeps the head. Stacked `.hero-content` reserves 92px at the bottom, which also keeps the copy clear of the site dock. The scroll cue sits right of the strapline on tablets: under it the two overlapped in any window shorter than about 1000px, and the dock owns the bottom centre ([ADR 0080](0080-site-dock-and-command-palette.md)). The cue hides at 700px and below, where the dock spans most of the width.
- Up to 700px the band narrows to half the measure, pinned left, so the galaxy shows beside it. From 701px to 1023px it caps at `calc(48svh * 4 / 5)` wide and `48svh` high so tablets do not crop to a face.
- Landscape phones (below 1024px wide and 600px high) return to two columns with `height: 38svh`, because stacked `.hero` is `height: auto` and gives percentage heights no definite base.

## Flow backdrop

- `FlowBackdrop` mounts behind Home in both themes and behind every other dark page except Singularity and Game of Life. The server renders its black backdrop, so the first paint never waits for a renderer. It cannot know the reader's theme, so CSS hides the backdrop on light pages other than Home until the scripts arrive and remove it.
- `flow-webgpu.ts` draws by default. `flow-webgl2.ts` loads on a fresh canvas when WebGPU is missing, refused or lost, or when the URL has `?webgl`. The canvas carries `data-backend`. A lost WebGL2 canvas hides immediately. On restoration the renderer rebuilds on the same canvas at the current size and fades back in.
- Both renderers run the same four passes at the same sizes: an RGBA16F feedback trail of at least 1024px a side, a gradient and a composite at half size, then the distortion at CSS pixel size. The component owns the clock and pointer, so motion does not depend on the renderer.
- `flow.wgsl` keeps offscreen rows in WebGL order, bottom row first, by flipping clip space in the `offscreen` vertex stage. The dither hashes read pixel coordinates, so changing that order changes the grain.
- `TRAIL_PI`, `GRADIENT_PI` and `DISTORT_PI` keep the different digits of the WebGL2 shaders on purpose.

## Writing and Benchmarks

Both sections use the `.posts` row: plate, title, subtitle, blurb and "Read more" inside one link. From 1024px Benchmarks adds `.mirrored`, which puts its plate on the right. Below 1024px both stack with the plate first. The row's negative side margin never exceeds the `.wrap` gutter (1.5rem); a wider one scrolls the page sideways wherever `.wrap` fills the window.

## Skills and links

- Each skill group pairs with a plate chosen for its idea: `tessellation` (emergence) for Agent Engineering, `staircase` (impossible iteration) for Full stack development, `mobius` (an endless unattended surface) for Infrastructure, `gallery` (a recursive interior) for 3D and graphics.
- All four pass `ratio="4 / 3"` so the `<h3>` headings line up. From 1024px, `.group-plate--tessellation` shifts `background-position` to `calc(50% - 1.5rem) center` to align its ink optically with the copy. `.group-plate--mobius` uses `background-size: 135%` to match the weight of the `gallery` plate.
- GitHub and LinkedIn icons use `fill="currentColor"`. The ITarchitects link is HTML text with its monogram (`img.ita-mark`, `alt=""`) as the icon, set in the brand pair (`--ita-strong` on "IT", `--ita-muted` on "architects"), which swaps on hover and focus.

## Footer

- The Experiments group opens [The Observatory](0087-the-observatory.md) and keeps the direct link to The Game of Life.

- `.footer-links` uses `gap: 0` and `margin-block: -0.45rem`, and each link `padding-block: 0.45rem`, so the space between links is clickable and a 0.7rem line box is no longer a 20px target.
- `.wordmark` is `calc((100cqw - var(--gutter) * 2) / 8)` because "MARK LONGDEN" is about eight times its font size wide. Wide screens set `--gutter: 0px` so it runs full measure, and `data-dock-clear` stows the site dock while it is visible.
- `.wordmark` is `pointer-events: none`: at `line-height: 0.8` its hit box still reaches about 50px above the glyphs and, past 1840px, covers the last footer link. It is decorative (`aria-hidden`, `user-select: none`).
- `margin-bottom: -0.067em`, from Cormorant Garamond's metrics, sits the glyphs flush with the page edge.
