# Releasing tgoliveira11-tech

This repository is **not** an npm package. A release means cutting a **versioned snapshot** in git and publishing **GitHub Release notes** (and optionally artifacts later). Production deploy (Vercel) is a **separate manual step**.

---

Before a production merge or redeploy for this site, run the [open-source portfolio review](open-source-portfolio.md#before-production-publishing).

## Version invariant

For every release `X.Y.Z`:

```text
VERSION (file)  =  X.Y.Z
git tag           =  vX.Y.Z
GitHub Release    =  vX.Y.Z
```

| Source | Path |
|--------|------|
| Canonical version | [`VERSION`](../VERSION) |
| Synced metadata | [`package.json`](../package.json) `version` field (internal only; not published) |
| Release notes source | [`CHANGELOG.md`](../CHANGELOG.md) |

The release workflow enforces all three in one run, or completes missing pieces in **recovery mode** without double-bumping.

---

## Minimum site version

Every new site release must be at least the stable PostForge version pinned in [postforge.lock.json](../postforge.lock.json). The release script compares major, minor and patch numerically. Named bumps, including auto, advance to the greater of the requested bump and the upstream minimum. An exact target below that minimum fails before any files change. Recovery also fails if VERSION is too low. Add release notes and prepare a new version in that case. Missing or malformed lock metadata stops the release.

For example, a site at 0.1.4 based on PostForge v0.2.0 proposes 0.2.0 for a patch bump and rejects an explicit 0.1.5. A sync or deployment alone does not retag previous releases. Check with `node scripts/prepare-release.mjs --bump auto --dry-run`.

## Manual only

| Action | Automatic? |
|--------|------------|
| GitHub Release | **No** — `workflow_dispatch` only |
| Version bump commit on `main` | **No** — same manual workflow |
| `npm publish` | **N/A** — app repo, `private: true` |
| Vercel deploy | **No** — external / dashboard or separate process |

**Agents:** do not run [`.github/workflows/release.yml`](../.github/workflows/release.yml) or create tags without explicit owner approval.

---

## Workflow

**File:** `.github/workflows/release.yml`  
**Trigger:** Actions → **Release** → **Run workflow**

### Publishing with a protected main branch

The Release workflow uses the PostForge version rules. Its `version` input
accepts `auto` (the default), `patch`, `minor`, `major`, or an exact `X.Y.Z`.
An empty `[Unreleased]` with `auto` reuses the current version and completes
a missing tag or GitHub Release.

1. Confirm `[Unreleased]` has notes and the intended code has passed CI.
2. Prepare the version in a release branch with
   `node scripts/prepare-release.mjs --bump patch`. Review the version,
   package metadata and changelog in a PR.
3. After the metadata PR is merged and CI passes, dispatch **Release** on
   `main` with `version: auto`. The workflow creates the annotated tag and
   the GitHub Release for the already prepared version.
4. Verify that the tag points to the intended commit and the GitHub Release
   contains the corresponding changelog section.

For an unprotected branch configuration, the workflow can also prepare
and commit new metadata itself. Keep the site deployment procedure
separate from recording a version.

For a read-only preview, run:

```bash
node scripts/prepare-release.mjs --bump auto --dry-run
```

---

## After release

1. Verify on GitHub: tag `vX.Y.Z` and Release notes match `CHANGELOG.md`.
2. Deploy to production manually (Vercel) if desired — not triggered by this workflow.
3. Continue development on feature branches; accumulate changes under `## [Unreleased]`.

---

## Optional future extensions

Not implemented unless requested:

- Attach build artifacts (`.next` export, etc.)
- `production` GitHub Environment with required reviewers for deploy workflow
- `CODEOWNERS`
