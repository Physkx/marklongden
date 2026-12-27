# The Observatory

The menu and home footer link to `/observatory`. The page heading is Experiments, with The Observatory as the eyebrow above it. Each lens and its title form a single link to the interactive piece. The essay keeps its own links to The Game of Life and The Aeon Crossing.

The previews share the original renderers and rules. [The Singularity](0059-source-comment-and-html-injection.md) draws the ASCII galaxy layers. [The Aeon Crossing](0086-aeon-crossing.md) runs the Blood module with a square camera. The Game of Life runs `stepConway` on a symmetric 65 by 65 seed. [The Oldest Machine](0088-oldest-machine-in-blood.md) runs its Blood module with 1,400 drops from the moment the crescent starts to close, about 120 cells across at any lens size. The previews leave pointer and touch controls to the full pages.

The page draws its own star chart when the viewport or colour theme changes and skips the site flow backdrop. Each preview runs only while visible and the pause control stops them all. Each lens has an image under the canvas so a failed renderer leaves the links usable.

The number of pieces sets the layout. Landscape screens show one row, squarer and portrait screens show two rows with the shorter one centred, and phones show two columns. A new piece needs an entry in `pieces`, a fallback image rule and a branch in `createLens`.
