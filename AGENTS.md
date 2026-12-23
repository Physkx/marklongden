# marklongden.com

Personal writing site, prerendered with SvelteKit and served by Cloudflare Workers. Read this router, then the references for your task. Use pnpm and the Node version in `.node-version`.

## STOP without explicit approval

- Wrangler deploys, Cloudflare dashboard operations, secrets, bindings, DNS or domain changes.
- Branches, pull requests, merges, rebases or force pushes.
- Deleting anything under the gitignored `art/`, or running `git clean -x` here. It holds the only working copy of the plate and film sources.
- Adding services, pricing or sales copy.

## Shared checkout

1. Check `git status --short --branch`. Work on `main` and preserve other writers' changes.
2. Claim exact files with `agent-workflow --json claim <path> [<path>...]`. If queued, check `agent-workflow --json status` and wait to edit those files. Inspect stale takeovers before editing.
3. Run `pnpm check` and the checks routed below for the change. Use `pnpm verify` for a broader local check. Report unrelated failures separately.
4. Review the diff and confirm the index is empty. `agent-workflow --json commit -m "Message" -- <path> [<path>...]` stages those paths, commits, pushes `main` and releases ownership. If stopping without committing, run `agent-workflow --json release <claim-id>`.

## Hygiene

- Keep source free of explanatory comments. Put meaning in names, types and checks. Find a module's existing ADRs with `rg -l -F '<filename>' docs/adr` and record durable decisions in the owning ADR. Use the [delete-comment procedure](.claude/skills/delete-comment/SKILL.md) for a cleanup.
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
