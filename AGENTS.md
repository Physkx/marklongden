# marklongden.com

Personal writing site, prerendered with SvelteKit and served by Cloudflare Workers. Read this router, then the references for your task. Use pnpm and the Node version in `.node-version`.

## STOP without explicit approval

- Wrangler deploys, Cloudflare dashboard operations, secrets, bindings, DNS or domain changes.
- Branches, pull requests, merges, rebases or force pushes.
- Deleting anything under the gitignored `art/`, or running `git clean -x` here. It holds the only working copy of the plate and film sources.
- Adding services, pricing or sales copy.

## Shared checkout

For Mark's agents, read home-hub/skills/duo/publishing.md before editing.
For shared repos, start in the approved private task worktree from current
`origin/main`. Commit locally there. Use `duo-publish` for authorised work.
It updates `main` without a PR when open. When closed, stage and report
pending. Only the Duo worktree and staging branch have a standing exception.

1. Check `git status --short --branch`. Preserve other writers' changes.
2. In a private task worktree skip shared claims. If you must edit shared files, use `agent-workflow --json claim <path> [<path>...]` first. If queued, check `agent-workflow --json status` and wait. Inspect stale takeovers. Isolate your diff in the private worktree and release with `agent-workflow --json release <claim-id>` when you stop editing the shared paths.
3. Run `pnpm check` and the checks routed below for the change. Use `pnpm verify` for a broader local check. Report unrelated failures separately.
4. In the private worktree confirm an empty index, stage only your paths and review the staged diff. Commit locally. Skip the helper's `commit` command because it also pushes. Publish through Duo and verify the build and live result if published.

## Hygiene

- Keep source free of explanatory comments. Put meaning in names, types and checks. Find a module's existing ADRs with `rg -l -F '<filename>' docs/adr` and record durable decisions in the owning ADR. For cleanup, see [ADR 0059](docs/adr/0059-source-comment-and-html-injection.md) and read `.claude/skills/delete-comment/SKILL.md` in the primary `marklongden` checkout. Git ignores that local skill, so a task worktree omits it.
- `pnpm check` runs both ratchets. Use `pnpm lint:comments --prune` after removing grandfathered comments and `pnpm weeds:update` when weed counts fall. Raising either baseline requires Mark's approval. [Ratchet scope](docs/adr/0077-source-hygiene-ratchets.md)

## Task router

| When | Read or edit | Check |
| --- | --- | --- |
| Home, theme or palette | `src/routes/+page.svelte`, `src/app.css`, relevant ADRs | `pnpm test:unit` for shared logic, relevant `pnpm test:e2e` spec for browser behaviour |
| Essay, metadata or discovery output | The route under `src/routes/`, `src/lib/content/essays.ts`, `src/lib/seo.ts`, [content and SEO ADR](docs/adr/0007-content-and-seo-schema-conventions.md) | `pnpm test:seo` |
| Stills, dither ramp or plate bake | `art/src/`, `src/app.css`, `scripts/dither-plates.mjs`, [plate bake ADR](docs/adr/0027-plate-bake-and-normalisation.md) | `pnpm plates` to regenerate `static/plates/` and generated dimensions |
| Figure film or encode | `scripts/encode-films.mjs`, relevant film ADRs | `pnpm films <name>` to regenerate that film in `static/films/` |
| Tests | [test invariants ADR](docs/adr/0008-test-suite-invariants.md), existing tests | Run the smallest relevant check |
| Operational facts and constraints | [Live state](docs/agents/state.md) | Verify the fact at its source and update it in place |

Report **Changed**, **Validation**, **Git** and **Not done**. Distinguish a push from deployment and live verification.
