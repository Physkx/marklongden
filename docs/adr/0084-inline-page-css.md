# Page CSS inlined in the HTML

`inlineStyleThreshold: Infinity` in `vite.config.ts` puts each page's CSS in a `<style>` block, so a full page load never waits on a stylesheet file. After a deploy, Cloudflare locations switch to the new version at different times. A reader could get the new HTML from one location and a `404` for its renamed CSS from another that still served the old version, and the page stayed unstyled until they refreshed ([version skew](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/#deployment-propagation)).

## Considered options

- Linked stylesheets, the SvelteKit default: rejected for the unstyled pages above. They compress to 7 KB for the home HTML against 14 KB inlined, and are cached across full page loads.
- Keeping old and new assets available together, through R2 or a two-step deploy: rejected as too much machinery for this site.

## Details

- SvelteKit still writes the CSS files and leaves `disabled` links to them in the HTML, which browsers do not fetch. In-app navigation and lazily loaded components still request their own CSS files.
- Missing scripts are handled by reloading ([ADR 0085](0085-missing-script-retry.md)).
