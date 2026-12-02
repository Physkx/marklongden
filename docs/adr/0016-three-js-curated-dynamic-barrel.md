# Three.js barrel retirement

The site previously loaded `three/webgpu` and `three/tsl` through a curated dynamic barrel. That kept the renderer off the first-paint path, but each consumer still fetched both backends and the node system. The Home pilot measured the shared chunk at 817,012 bytes raw and 219,232 bytes compressed on its original production route.

Home now imports its native hero renderer. The essay imports the liquid renderer on mount and the film renderer when visible decoded footage needs a surface. Each effect has authored WGSL and GLSL ES 3.00 sources. Removing the barrel and its dependencies followed the migration of the final film and liquid consumers. [Hero](0018-hero-dither-architecture.md) | [Films](0042-film-shader-plate-parity.md) | [Liquid](0079-liquid-heightfield-overlay.md)

`src/lib/gpu-device.ts` leases a device per power preference. Films share the low-power device. The hero and liquid request high performance. Releasing the last lease destroys its device. WebGL2 fallback uses a fresh canvas because a canvas that has acquired a WebGPU context cannot acquire a different context type.
