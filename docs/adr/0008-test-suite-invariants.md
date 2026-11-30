# Test suite invariants

Playwright runs against the production build, SEO tests read dates from the built output, and gallery tests target the layout-singleton lifecycle. Node unit tests never diff large arrays.

## Considered options

- The Vite dev server as the E2E target: rejected so a passing run reflects what ships.
- Testing only the first gallery open: rejected. `PlateGallery` persists in the layout while `<dialog>` remounts per open, which hid a stale close-guard bug (`f22b30c`).
- Waiting on `scrollend` in `glideEnds()`: rejected because headless Chromium fires it unreliably.
- Asserting only `.is-entering` or canvas visibility in `openWithDissolve()`: rejected. Both pass even when the canvas mounts too late and stays at the default 300x150 without dissolving.
- Asserting `window.__flights === 0` right after `glideEnds()`: rejected. It can resolve before `snapTrack`'s 120ms settle writes history, missing the re-entry bug the check targets.

## Details

- `playwright.config.ts` starts `pnpm build && wrangler dev --port 4173`. Setting `E2E_BASE_URL` runs the suite against a deployed origin instead.
- `tests/e2e/smoke.test.ts` ignores console errors containing `'WebGL'`, because driver chatter varies by machine.
- `tests/seo-output.test.mjs` derives the published date from the built `BlogPosting` JSON-LD, then checks ISO 8601 datetime-with-zone format, `dateModified >= datePublished`, and agreement with the visible `<time>`. Only `datePublished` is visible on the page; `dateModified` is checked in structured data alone.
- `glideEnds()` polls until the current slide's centre is within 2px of the track centre. `openWithDissolve()` polls for `canvas.width === Math.max(1, Math.ceil(canvas.clientWidth / 3))` and the matching height, one backing pixel per 3px cell. Stepping and swipe tests wait for `.counter` to change before reading `window.__flights`.
- Never pass a large typed array, field or pixel buffer to `assert.deepEqual`. On a mismatch Node renders and diffs both sides in full and the diff allocates without bound; one such failure grew a test process to 59 GB before the kernel killed it. Count mismatches in a loop and fail with one line. Run a suspect test under `systemd-run --user --scope -p MemoryMax=2G -p MemorySwapMax=0 timeout 60 node --test <file>` before running it uncapped.
