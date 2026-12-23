# Film encoding

`scripts/encode-films.mjs` (`pnpm films <name>`) encodes figure films from gitignored clips in `art/raw/` into committed H.264 files in `static/films/` and generates `src/lib/content/film-meta.ts`. Films ship undithered; `plateFilm` quantises them in screen space and colour films play as they are.

## Considered options

- AV1 or VP9: rejected for `libx264`, which every target decodes in hardware and which looks the same behind the quantiser.
- Re-encoding everything on every run: rejected. x264 is not bit-reproducible, so an unscoped run rewrites every `.mp4` with equivalent but unequal bytes, and it fails on any host missing a raw clip. Name the films to encode; the manifest always rebuilds in full because it is deterministic from the config and stills.

## Details

- `film-meta.ts` is generated; never edit it by hand. It exports a `FilmMeta` union, `PlateFilmMeta | ColourFilmMeta`, where colour entries carry `w` and `h`.
- `codec` uses CRF 21, `yuv420p` and `+faststart`, about 1 MB for a four-second clip. A per-film `crf` is for long clips with motion across the frame.
- `colourCodec` defaults to CRF 18 with `aq-mode=3`, because glow on black is where H.264 bands first and nothing re-textures colour frames.
- A dithered film's framing must match its still in `art/src/`, because the baked still is the poster the canvas fades over. `crop` uses ffmpeg `w:h:x:y`; recropping one side means recropping both, then `pnpm plates` and `pnpm films <name>`.
- `scale` resizes to the plate width so texture and render target agree.
- Matching still: a `hold` film's still is its final frame. A `loop` film uses the frame at its start offset. A `loop: 0` film is already cyclic, so without an `offset` its still is frame 0 and it encodes plain.
- `loop` builds a self-loop with `xfade`: output starts at `offset ?? loop` seconds and the last `loop` seconds fade into the skipped head. `offset` must be at least `loop`. When larger, on an already cyclic clip, the fade sits mid-file in a rest and the loop can open on its strongest frame. With `loop: 0`, an `offset` rotates the clip with a plain `concat` cut, because the clip's own seam is already continuous.
- `hold` seconds append `tpad=stop_mode=clone`, so the final frame rests on film time before the wrap dissolve ([ADR 0042](0042-film-shader-plate-parity.md)) with no runtime timer.
- `colour` films get `static/films/<name>-poster.webp` at `posterAt` seconds and record their own `w` and `h`. The default poster is frame zero.

## Per-film settings

- `fig-conway`: `crop` from the Life draft, `hold: 3`.
- `fig-metamorphosis`: `scale: 1200`, `mode: 'once'`, which encodes like `hold` and stops after one pass at runtime ([ADR 0045](0045-film-playback-and-lifecycle.md)).
- `fig-cycle`: `crop`, `loop: 0.8`.
- `fig-regression` (Inheritance): the clip arrives at the bake geometry (1200x504), so no `crop` or `scale`. Its return leg mirrors the outward leg, so the one fade (`loop: 0.6`) sits in the closing rest, and `offset: 48 / 24` opens on the plate frame.
- `fig-painter`, `fig-tribar`: procedural and cyclic, `loop: 0`.
- `fig-scales`: a 60 fps screen capture retimed to 30 fps and cropped square, `loop: 0`. `offset: 228 / 30` opens on the spool ring, just above the atom, so the zoom outward runs first and the dive from the tree back to the atom closes the loop; `art/src/fig-scales.png` is raw frame 228. Full-frame motion over 52s costs about 80 MB at the defaults; the dither keeps 400 cells across, so `scale: 800` at `crf: 29` loses nothing visible.
- `fig-hypergraph` (First Light) takes a finished 960 x 960 copy from `art/raw/first-light-site.mp4`. The two-pass encode targets 2940 kb/s H.264 and the stereo score uses 160 kb/s AAC. The film keeps all 1965 frames at 30 fps. It opens and closes on black, so `loop: 0` preserves both ends and `posterAt: 23.2` selects the gold and violet flower.
- `scored: true` accepts a pre-encoded H.264/AAC pair below 25 MiB and copies it intact. The normal colour encoder discards sound. The generated flag enables the sound control. For a rebuild, use the score bundle in `Synced/marklongden/20261224-first-light-score/source`, copy the site output to the raw path, then run `pnpm films fig-hypergraph`.
- `fig-wave`, `fig-hopf` (colour): every cycle completes on the last frame, `loop: 0`.
