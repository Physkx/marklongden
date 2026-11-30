# Glitch portrait hero

`src/lib/components/GlitchPortrait.svelte` keeps `/mark-longden-hero.webp` in the DOM as the LCP element and the static floor. `glitchPortrait` in `src/lib/attachments/glitch-portrait.svelte.ts` draws a 2D signal-loss canvas (`out`) over it that fades in over 600ms only after a real frame is presented. Without JavaScript, after a failed decode, or without a 2D context, the photograph stays.

## Details

- Stages: channel split, smear, slices, macroblocks, scanline noise and inversion, scaled by a sparse burst envelope so the head's silhouette survives every frame. There is no vignette, because the band's `.portrait-dots`, `.portrait-fade`, `.portrait-bloom` and `.portrait-edge` overlays already sit above the canvas. Hairlines and blocks read the site ramp through `readRamp`; nothing uses acid green, magenta or cyan.
- `TONE` holds the dark and light photographic toning. `toneFilter` builds the `<img>` CSS filter from it and the canvas source reads the same values, so a theme flip cannot split photo and glitch. Without `ctx.filter`, `applyToneManual` applies the CSS filter formulas in the same order: grayscale, sepia, contrast, brightness.
- `currentTheme()` gives the starting tone and `observeTheme` re-tones on a flip.
- At rest the envelope sits at `REST` (0.03): sub-pixel channel drift and faint scanlines, rendered at half rate. Noise bars, the inversion band and the full-frame flash need `burst > 0`, because firing at rest read as a broken image. A burst fires every 3 to 8s and decays in about a second. `pointerenter` (with a 1.5s cooldown) and a theme flip fire it at full strength.
- Buffers use CSS size times `min(devicePixelRatio, 3)`, the longer side capped at `MAX_SIDE` (1024).
- `observeActive` pauses the loop when the band is offscreen or the tab is hidden.
- `onReadyChange` fires `true` once, after the first presented frame. The attachment finds the `<img>` itself and takes no options getter, because nothing in the loop reads component props.
- The `<img>` keeps `alt=""`: the heading after it names Mark.
- There is no `prefers-reduced-motion` guard. Restoring one means stopping this loop and nothing else.
