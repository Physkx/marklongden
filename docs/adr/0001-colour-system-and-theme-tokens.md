# Colour tokens and per-route theme

`src/app.css` declares the dark and light palettes once as custom properties, including the five-stop `--dither-*` ramp that every renderer and the plate bake read. Inverted panels and forced-dark subtrees join the existing selector lists instead of restating colours. `src/lib/theme.ts` picks a default theme per route and stamps `data-theme` before stylesheets paint.

## Considered options

- Consulting the OS `prefers-color-scheme`: rejected. Browsers always report a value, so it would decide every visit and the per-route default would never apply.

## Details

- `:root` is dark. `defaultThemeFor` opens `/blog` and `/blog/...` light, because essays read better as ink on paper, and every other route dark.
- `NO_FLASH_SCRIPT` runs inline in `<head>`: `src/hooks.server.ts` swaps it into the `<!--ml:no-flash-->` placeholder in `src/app.html`. Its route regex must match `defaultThemeFor`; `tests/theme.test.mjs` checks this.
- A manual choice persists under `ml-theme` in `localStorage` and wins on every route. `toggleTheme` ignores storage errors, such as private browsing, and still applies the theme for the session.
- `syncRouteTheme`, called from a root layout `$effect`, re-applies the route default after client-side navigation when nothing is stored. `$effect` never runs on the server, so no browser guard is needed.
- `applyTheme` holds `data-theme-swap` on `<html>` while it changes `data-theme`, forces a layout, then removes it. The attribute turns every transition off. Without it the page changed at once while the hover transitions on the dock, reading spine and cards faded over 160ms to 220ms behind it. It returns early when the theme is already set, so moving between two dark pages costs no layout and wakes no renderer.
- `currentTheme` reads the stamped attribute. `observeTheme` wraps the `MutationObserver` on `data-theme` that 2D renderers use to re-read the ramp.
- `.invert` joins the opposite theme's selector list, so an inverted section takes the whole alternate palette, ramp included. Its stop 0 matches its `--bg`, so plates inside it sit edgeless.
- `[data-force-dark]` shares the dark selector list. `/singularity`, its home-page preview and the site dock on that route use it, because the character field is unreadable in the light ramp. Custom properties resolve from the nearest declaring ancestor, so it overrides `:root[data-theme='light']`.
- `--dither-0` is empty space and matches `--bg`; `--dither-4` is the brightest ink. The light ramp inverts polarity: paper `#f4f3f1` at stop 0, dark red `#5c1f1f` at stop 4.
- In the light theme the ITarchitects pair adapts for paper: `--ita-strong` goes from white to `#141414` and `--ita-muted` from `#858585` to `#6f6f6f`.
- Never style `body` or `html` from a route component, even through `:global`. `data-sveltekit-preload-data="hover"` loads a route's stylesheet on link hover without mounting it, so the rule repaints whichever page the reader is on.
