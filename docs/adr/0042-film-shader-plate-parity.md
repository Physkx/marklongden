# Film shader, hold-film wrap and device recovery

The plate lifecycle in `src/lib/components/Film.svelte` quantises undithered H.264 footage live through the same 8x8 Bayer order and five-stop ramp as the plate bake, so a moving figure is the same material as the engraving it replaces. The GPU canvas is progressive enhancement over the baked plate. `RendererCanvas.svelte` supplies a fresh canvas for each backend attempt, and Film releases it on failure, loss or unmount.

## Considered options

- Pre-dithered video: rejected. Ordered dither is a worst case for motion-compensated codecs, and baking the ramp in would lock a file to one theme. Live quantisation reads the ramp from the container, so dark, light and `.invert` share one `.mp4` and recolour on a theme switch.
- Native `<video loop>` for hold films: rejected. First and last frames differ by 12 to 16 dB PSNR, a visible jump.
- Blending after quantisation: rejected because the fade would show greys between the five stops.
- A wall-clock dissolve: rejected for film time (`video.currentTime`), so a tab backgrounded across the wrap returns past the fade instead of dissolving a stale frame.

## Shader and playback

- A visible decoded frame triggers the import of `src/lib/shaders/film.ts`. Only a fallback imports `film-webgl2.ts`. Both shaders snap each sample to a baked-size cell centre, blend the held frame before quantisation, and apply the metadata's `inkMin` and `inkMax` plus the shared `INK_GAMMA` and `PAPER_FLOOR`. Both APIs upload decoded video directly. The canvas dimensions match the baked plate at every device pixel ratio.
- The five CSS stops are read from the film container. `--fig-page` supplies the dark ground. A theme switch redraws a paused, visible film using the retained texture. The plate remains visible until a decoded frame has drawn and playback time has advanced.
- `requestVideoFrameCallback` schedules visible playback draws at the decoder's cadence. Browsers without it use decoded-frame counts, with `timeupdate` as a fallback. The media gate can start playback 200 px ahead of the viewport. The drawing gate waits for the film to intersect, cancels frame requests while hidden, and releases pending surface initialization when the figure leaves.

## Hold-film wrap

A hold film captures its final frame once in a canvas at the baked dimensions. On wrap, it seeks to zero and blends the held frame into the new pass over 0.9 seconds of video time with smoothstep. A failed capture gives a plain cut. Loop films use native looping. Once-mode films rest on the final frame. [Playback modes and controls](0045-film-playback-and-lifecycle.md)

## Failure and recovery

The native surface constructor leases the shared low-power device for the film. It releases a failed WebGPU setup before trying WebGL2 on a fresh canvas. A lost surface clears readiness, exposes the plate and releases its resources. After a second loss, `playback.rest()` pauses the decoder and restores the Play action. One click retries playback. Teardown also cancels playback callbacks and severs the media source. `?webgl` skips WebGPU for every film. The plate's `data-backend` reads `webgpu` or `webgl2` while the canvas shows, and is absent while the baked plate shows. The three undithered colour films use a separate WebGPU pass over the native video. [Colour film presentation](0045-film-playback-and-lifecycle.md#colour-film-presentation)
