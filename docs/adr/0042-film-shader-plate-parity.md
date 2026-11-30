# Film shader, hold-film wrap and device recovery

`plateFilm` in `src/lib/attachments/plate-film.svelte.ts` quantises undithered H.264 footage live through the same 8x8 Bayer order and five-stop ramp as the plate bake, so a moving figure is the same material as the engraving it replaces. The GPU canvas is progressive enhancement over the baked plate.

## Considered options

- Pre-dithered video: rejected. Ordered dither is a worst case for motion-compensated codecs, and baking the ramp in would lock a file to one theme. Live quantisation reads the ramp from the container, so dark, light and `.invert` share one `.mp4` and recolour on a theme switch.
- Native `<video loop>` for hold films: rejected. First and last frames differ by 12 to 16 dB PSNR, a visible jump.
- Blending after quantisation: rejected because the fade would show greys between the five stops.
- A wall-clock dissolve: rejected for film time (`video.currentTime`), so a tab backgrounded across the wrap returns past the fade instead of dissolving a stale frame.

## Shader

- The TSL fragment snaps UVs to the cell centre before sampling `film` and `seam`, so each cell is one flat colour on the bake's grid.
- The drawing buffer is fixed to the baked plate's pixel size with `setPixelRatio(1)` and `setSize(width, height, false)`. Canvas and `.plate` both use `image-rendering: pixelated`, so CSS scales film and plate alike.
- The live shader cannot normalise a stream it has not seen, so `scripts/encode-films.mjs` measures each still's 1st to 99th percentile band and publishes `inkMin` and `inkMax` in `film-meta.ts`. The shader applies that stretch, inverts (`1.0 - n`) and runs the bake's `INK_GAMMA` and `PAPER_FLOOR` transfer.
- Output is `LinearSRGBColorSpace` with `NoColorSpace` textures, so authored hex reaches the screen unchanged. `antialias: false` because every fragment snaps to the grid.
- `createPaletteBinding` gets `darkStop0: '--fig-page'`, matching the bake, and `onChange: () => repaint()`, because a paused film stops its loop while still visible.
- The quantiser re-textures every cell, so codec noise never reaches the screen and the encodes hold up at low bitrates.
- Arguments are read once at attach time; a changed `name` re-runs the attachment.

## Hold-film wrap

- A `hold` film's final frame is its baked plate. On wrap, a `SEAM_FADE` (0.9s) dissolve blends the held frame into the new pass before the tone curve and quantiser, so blended frames stay on the five stops. `SEAM_FADE` must stay shorter than the shortest hold film.
- `holdSeam` copies the final frame once into an offscreen `seamCanvas` behind a `CanvasTexture`; every wrap reuses it. The canvas is sized to `(width, height)` at creation, because three.js allocates immutable storage on first upload and the default 300x150 gave a solid-ink seam. It is prefilled `#ffffff` so an uncaptured read quantises to paper.
- `wrap` sets `video.currentTime = 0` explicitly, because `play()` may not rewind before the next frame draws. While seeking, `seamMix` stays 1; `advanceSeam` then decays it over `SEAM_FADE` with smoothstep. `seam` is sampled unconditionally because a branch costs more than the fetch.
- `onEnded` captures the seam before any early return. `start()` calls `wrap()` when `video.ended`, so a film that finished offscreen or paused still dissolves. If capture fails, the wrap degrades to a plain cut.

## Failure and recovery

- `withThree` and `createShaderSurface` in `src/lib/shaders/surface.ts` own the import, device lease, renderer, quad and teardown for both `plateFilm` and the hero. If the `#lib/three-gpu.js` import rejects or the surface cannot be built (no WebGPU adapter and no WebGL 2, or `init()` rejects), the baked plate stays and a DEV-only `console.error` reports it.
- Video frames reach the shader through a 2D relay canvas at the video's native size, uploaded as a plain `Texture`. three's WebGL 2 fallback uploads a `<video>` only from a `VideoTexture`, and warns when a video texture is not sRGB, which the authored-hex path needs it not to be. `requestVideoFrameCallback` flags a decoded frame and the next draw copies it; without that API every draw copies.
- The eight films share the `'low-power'` device, so a device loss takes them down together. The surface listens to `renderer.onDeviceLost` and to the device's own `lost` promise, because three r187 does not forward a loss whose reason is `destroyed`. On loss `plateFilm` stops playback, calls `setReady(false)` so the dead canvas fades out over the plate, and disposes its stage; the next `run()` from `filmPlayback` (viewport re-entry or play) builds a new one.
- `repaint()` flags the film frame for relay before rendering, because a paused or ended video pushes no frames and the quantiser would recolour an empty texture as solid ink. It is guarded on `video.readyState >= 2` so a theme toggle before load uploads no empty frame. It is a hoisted function so the palette `onChange` closure can call it; teardown disconnects that observer first.
- Teardown disposes the textures and palette binding, then the surface, which releases the device lease after `renderer.dispose()`, as the hero does ([ADR 0018](0018-hero-dither-architecture.md)).
