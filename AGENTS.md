<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository workflow

This fork (**tgoliveira11-tech**) uses a conservative branch/PR/release model. Read before making changes:

| Topic | Document |
|-------|----------|
| Contributing (branch, PR, commits, checklist) | [docs/contributing.md](docs/contributing.md) |
| Manual releases & version invariant | [docs/releasing.md](docs/releasing.md) |
| GitHub branch protection | [docs/repo-settings.md](docs/repo-settings.md) |
| Product surface inventory | [docs/CURRENT_PRODUCT_SURFACE.md](docs/CURRENT_PRODUCT_SURFACE.md) |
| Cursor agent guardrails | [.cursor/rules/branch-pr-release.mdc](.cursor/rules/branch-pr-release.mdc) |

**Quick rules for agents:** branch before substantive edits; no commits/pushes/PRs/merges/releases unless asked; run `npm run validate` before claiming code work is done; update `CHANGELOG.md` `[Unreleased]` and `CURRENT_PRODUCT_SURFACE.md` when behavior or routes change.

## Project agents

See [Engineering agents](docs/engineering-agents.md) for responsibilities and task routing.
Use the project agents when the user requests delegation or the task warrants independent implementation and review under the applicable client instructions. Keep assignments bounded and avoid overlapping file ownership. Small, single-area changes can stay with the primary agent.


## Before publishing the site

Before a production-triggering merge, a direct production deploy, or a manual
Vercel redeploy, run the read-only `open-source-curator` agent. Review its
evidence and integrate substantiated portfolio updates into the authorized
release scope. Record partial or unavailable GitHub coverage in the deploy
handoff. The [curation procedure](docs/open-source-portfolio.md) includes the
candidate scan and the fallback when custom agents are unavailable.
