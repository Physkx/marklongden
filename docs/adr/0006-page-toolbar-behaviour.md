# Page chrome: Back control and floating toolbar

Superseded by [ADR 0080](0080-site-dock-and-command-palette.md). `PageChrome.svelte` rendered a Back pill at the bottom left and a toolbar with the theme toggle and Back to top at the bottom right. `SiteDock.svelte` replaced both and kept their Back semantics, stow thresholds and clearance behaviour.

## Considered options

- Shrinking the home footer wordmark to leave room for the toolbar: rejected in favour of stowing chrome while a clearance element is in view. ADR 0080 keeps this as `[data-dock-clear]`.
- Unmounting the toolbar when stowed: rejected. It would tear down the clearance `IntersectionObserver`, and the chrome would reappear and flicker against the watched element. The dock still stows in place.
