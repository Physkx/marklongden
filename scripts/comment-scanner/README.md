# comment-scanner

Finds the comments in JavaScript and TypeScript source.

`scanComments(file, source)` returns `{ start, end, line, column }` for each comment. `start` and `end`
work with `source.slice`. Invalid source throws a `SyntaxError` naming the file, line and column.

With `{ recover: true }` it reads on after each error instead. It still throws for source nested about a
thousand levels deep, or if getting past the errors takes more than ten seconds.

This folder is a copy. Its source is `scripts/comment-scanner` in Physkx/home-hub: make changes there
and copy the whole folder again. `index.mjs` will not load if a file here differs from `SHA256SUMS`.
