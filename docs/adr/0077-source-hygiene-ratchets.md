# Source hygiene ratchets

Two ratchets run in `pnpm check` and inspect tracked files plus unignored new
files. Each baseline records debt by file so a fix in one file cannot fund a
regression in another.

| Rule | What it checks | How to fix a rise |
| --- | --- | --- |
| `any` | Explicit TypeScript `any` types in script and Svelte syntax | Use the actual type or narrow `unknown` |
| `unknown-cast` | Assertions chained through `unknown` | Check the input at its boundary or type it at the source |
| `oversize` | Lines above 1,500 in implementation files | Remove dead code or extract a coherent module |
| `comment` | New or edited comments in source and supported config | Use a name, type or check for the meaning, and an ADR for a decision |

The weed scan covers `.js`, `.mjs`, `.ts` and `.svelte`, including Svelte
template expressions. Tests count toward the type rules. The size rule skips
`tests/` and essay page components, where line count reflects prose and markup.
The initial weed baseline is empty. `pnpm weeds:update` records reductions and
refuses to write while any count has risen. Removing the last weed in a file
removes its entry.

The [comment baseline](../../scripts/comment-baseline.json) preserves exact
text and occurrence counts for the two prerender placeholders in
[ADR 0059](0059-source-comment-and-html-injection.md).
Type and lint suppression comments are subject to the same rule. Run
`pnpm lint:comments --prune` to lock in removals. The router governs approval
for increases. Generated assets under `static/` are outside both scans.

The lint finds comments in JavaScript, TypeScript and JSONC with
[scripts/comment-scanner](../../scripts/comment-scanner/README.md), a copy of the
scanner home-hub shares between repositories. It replaced the TypeScript server,
which took about a quarter of the lint's run time. Svelte's parser reads
components. It also reads any module that looks like it holds GLSL, because the
rule covers comments inside shader templates and the scanner returns no syntax
tree. A file that does not parse fails the lint, which names it. In a module that
looks like GLSL, `using`, `import defer`, a hashbang and a literal `</script>`
also fail, because Svelte's parser rejects them.
