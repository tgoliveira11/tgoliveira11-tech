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

### Feature branches and post-merge cleanup

- Fetch `origin` and create a scoped branch from the current `origin/main` in a
  separate worktree. Use the branch prefixes in [Contributing](docs/contributing.md#branch-strategy)
  and target `main` when opening an authorized PR. Keep the main checkout clean.
- Keep GitHub's **Automatically delete head branches** setting enabled. It
  removes eligible remote head branches after merge. After confirming the
  merge, use `git fetch --prune origin` to refresh local remote-tracking refs.
  For any leftover remote head, confirm its tip still matches the merged PR
  and that no open PR uses it as a head or base before deleting it.
- Before cleaning up a local feature branch, confirm the PR was merged into
  `main` and the local tip is the recorded PR head or is already contained in
  `origin/main`. Check for commits added after review and dependencies from
  other work. Squash merges can leave the PR head outside the ancestry of
  `main`. If `git branch -d` rejects a verified squash-merged branch, use
  `git branch -D` only after those checks and with authorization to clean up.
- Remove a linked worktree before deleting its checked-out branch. Inspect
  tracked changes, untracked files, and ignored files. Preserve local
  configuration such as `.env.local` securely outside the repo before removing
  an otherwise clean worktree. Leave worktrees with pending changes, unknown
  local files, or a tip that has advanced in place. Use `git worktree remove`
  without `--force`.
- Exclude `main` and `pr-assets/editorial-layout` from branch cleanup. The
  latter keeps the review screenshots linked from PR #21 available. Cleanup
  requires no push to `main`, release, or deploy.

For reusable changes, record a PostForge decision in the PR and follow
[the release-based sync workflow](docs/upstream-sync.md). Keep portable fixes
and site-specific configuration in separate diffs.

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

### Vercel builds for internal documentation and PostForge sync metadata

[`vercel.json`](vercel.json) runs the
[Ignored Build Step script](scripts/vercel-ignore-build.mjs). Preview builds
remain skipped. For production, the script skips a build only when every
changed path since the last successful deployment is `AGENTS.md`, `README.md`,
`CONTRIBUTING.md`, a Markdown file under `docs/` (except the public `docs/article-mcp.md`), or `postforge.lock.json`. The policy installation
merge has an exception bound to the exact deployed parent and file set. Until
the next successful deployment, the comparison starts from that metadata-only
merge so its policy files do not trigger later lock-only builds.

The baseline is Vercel's `VERCEL_GIT_PREVIOUS_SHA`. Comparing against that
deployment keeps earlier unshipped changes in scope, even if the latest merge
only touches documentation or the PostForge lockfile. A diff with production changes or an unavailable baseline follows
the normal build path.

Keep automatic builds enabled for documentation and PostForge lock-only merges. GitHub CI still
runs. After merging, check the Vercel status for the exact merge commit and
confirm it reports **Canceled by Ignored Build Step**. The rule can also be
tested locally with `node --test scripts/vercel-ignore-build.test.mjs`.
