# Shared motion easing token

`src/app.css` defines `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` on `:root`. Transform and opacity transitions on interface chrome use it instead of the built-in `ease`, so things entering, leaving or responding to the reader move on one strong curve across the site.

## Considered options

- Keeping per-component built-in `ease`: rejected because it is too soft for elements entering or leaving, and each component drifted to its own near-miss timing.
- Converting every transition, colour hovers and content crossfades included: rejected. Colour and border hovers stay on `ease`, the curve suited to a colour change. The 600ms canvas-ready crossfades (`DitherGalaxy`, `FlowBackdrop`, `GlitchPortrait`, `Film`) and the gallery `.slide` dimming blend matching images rather than moving chrome, so they also keep `ease`.
- Adding `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement at the same time: deferred until something moves or morphs in place and needs it.

## Details

- Users: the `SiteDock` stow (240ms) and Brass Colophon panel morph ([ADR 0080](0080-site-dock-and-command-palette.md)), the `ReadingSpine` unfurl and the plate morph (ADR 0081), `Film` `.control` opacity and scale, the gallery `.bar` fade (ADR 0036), the lift on the benchmark tier cards, and the `/game-of-life` `.strip` and seed `.drawer`.
- Tier cards lift only under `@media (hover: hover) and (pointer: fine)`. A tap leaves `:hover` set, so on a phone the card jumped after the reader had chosen it. Keyboard focus changes the colours and ring without moving the card.
- Web Animations calls cannot read CSS custom properties, so `PlateGallery.svelte` repeats the `--ease-out` curve literally in `RETURN` and `SiteDock.svelte` in `EASE_OUT`.
- Exits and responses are faster than entrances. The `/game-of-life` `.strip` returns over 160ms when the reader moves but fades over 600ms when going idle. The seed `.drawer` opens over 200ms from `scale(0.96) translateY(-4px)` with `transform-origin: top right` and closes over 140ms. The dock frame opens over 340ms and closes over 220ms. The panel groups rise over 240ms, the Menu hamburger turns into a cross over 220ms, and closed bar changes settle over 200ms. The plate morph answers a click, so it is a response and runs on `--ease-out` too.
