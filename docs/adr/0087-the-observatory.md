# The Observatory

The menu and home footer link to `/observatory`. Each lens and its title form a single link to the interactive piece. The book link beside it opens the corresponding section of *The Programmers of the Universe*. The section IDs come from the essay outline, which also supplies the numerals and titles.

The previews share the original renderers and rules. [The Singularity](0059-source-comment-and-html-injection.md) draws the ASCII galaxy layers. [The Aeon Crossing](0086-aeon-crossing.md) runs the Blood module with a square camera. The Game of Life runs `stepConway` on a symmetric 65 by 65 seed. The previews leave pointer and touch controls to the full pages.

The page draws its own star chart when the viewport or colour theme changes and skips the site flow backdrop. Each preview runs only while visible and the pause control stops all three. Each lens has an image under the canvas so a failed renderer leaves the links usable.
