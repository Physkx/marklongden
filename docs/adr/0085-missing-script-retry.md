# Reloading when a script is missing

While a deploy rolls out, a reader can get the new HTML and a `404` for one of its renamed scripts ([ADR 0084](0084-inline-page-css.md)). SvelteKit then replaced the readable prerendered page with an empty error page, or left it with a dead menu, until the reader refreshed. The page now stays as it was and reloads itself until its scripts arrive.

## Considered options

- Reloading on any failed script or `modulepreload` request: rejected. Browsers often fetch the file again when it is imported and succeed, and hovering a link after a deploy would reload the page being read.
- Vite's `vite:preloadError` event: rejected. It also fires for optional shaders, which already fall back, and does not cover the entry scripts.
- Navigating from the client error hook without checking `navigating`: rejected. SvelteKit calls the same hook when a hover preload fails.

## Details

- `SCRIPT_RETRY` in `src/lib/script-retry.ts` runs inline in `<head>`, sharing the `<!--ml:no-flash-->` placeholder with `NO_FLASH_SCRIPT`, because it has to work when no script file loads. It listens for the unhandled rejection of a missing module, whose message differs in Chromium, Firefox and Safari.
- `handleError` in `src/hooks.client.ts` rethrows a missing file. On a full load that stops SvelteKit before it clears the page and hands the rejection to `SCRIPT_RETRY`. During an in-app navigation the hook opens `navigating.to` with a full load instead, once per navigation. It ignores the URL of the failed request, because a hover preload of another link can fail while the clicked page is still loading.
- Six reloads wait 0.5, 1, 2, 4, 8 and 16 seconds, about 31 seconds in all, longer than the rollouts seen so far. The count is kept in `sessionStorage`. With storage blocked there are no reloads, because nothing would stop the loop.
- Each reload first fetches the page, so an offline reader keeps the readable copy.
- The root layout calls `endScriptRetry` on mount. It clears the count and removes the listener, so a shader that fails later never reloads the page.
