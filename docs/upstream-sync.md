# PostForge upstream sync

PostForge is the shared template. This site is an independent consumer with its
own releases and local behavior. `postforge.lock.json` records the audited
PostForge release and exact commit, as the [minimum for the next site release](releasing.md#minimum-site-version).

## Changes from this site

For PRs touching reusable modules, the documentation-build rule, or shared
scripts, add one line to the PR body:

- `PostForge: local` for changes specific to this site.
- `PostForge: already-shared` for behavior already in the upstream base.
- `PostForge: candidate - <reason>` when the change should be reviewed upstream.

For a candidate, create a separate branch from PostForge's main and open a PR
with the reusable behavior, tests and source reference. Track the upstream PR
from the site PR. Keep site configuration, content, credentials, branding and
deployment policy here. The CI check records that a decision was made. A
maintainer still reviews whether the decision and the exported diff are correct.

## Updates from PostForge

The [sync workflow](../.github/workflows/postforge-release-sync.yml) checks the latest
stable PostForge release every day at 12:23 UTC, on manual dispatch, and on a
`postforge-release` repository dispatch. A versioned notification tag
(`postforge-release/vX.Y.Z`) provides a second trigger when GitHub accepts
the dispatch without starting Actions. It fetches only that upstream tag
without overwriting local tags and processes the exact commit. The update uses
a three-way patch from the locked commit and requires the release manifest
and consumer allowlist to agree on every exported path. It opens or updates
the single `sync/postforge-upstream` PR without force pushing, merging, or
deploying. Conflicts and unapproved exports stop before push.

Only the portable scripts listed by both sides are imported in this pilot.
Site identity, auth configuration, dependency manifests, schema migrations,
stored uploads and publishing configuration stay outside its import scope.
A shared dependency that must accompany an export needs explicit policy review.

For unattended CI on bot PRs, configure a GitHub App scoped to this consumer,
with Contents and Pull requests write permissions, the repository variable
`POSTFORGE_SYNC_APP_ID`, and secret `POSTFORGE_SYNC_APP_PRIVATE_KEY`. With no
App ID, the workflow uses `GITHUB_TOKEN`; repository policy must permit creation
of PRs and workflow-created PR checks may need human approval. A branch left
behind without a PR, for instance after a permission failure, is surfaced
for review before the next attempt. The pilot does not install an App or
change repository settings.

Use a clean isolated worktree to reproduce an update locally. After verifying
the tag on the official PostForge release, fetch it directly and invoke the
same script as CI:

```bash
tag=vX.Y.Z
git fetch --no-tags https://github.com/tgoliveira11/postforge.git "refs/tags/$tag"
node scripts/postforge-sync.mjs "$tag" "$(git rev-parse 'FETCH_HEAD^{commit}')"
git diff --cached
node --test scripts/postforge-sync.test.mjs
```

The script stages an update and lock together. A conflict can leave unmerged
entries in the isolated checkout; inspect or discard that worktree through the
normal cleanup process. Review the diff and migration implications before
merging a sync PR. Existing upstream history is useful for audit, and a
new unrelated template checkout can use the same release-based importer once
its baseline is verified. See [consumer onboarding](UPGRADING_FROM_POSTFORGE.md)
for the earlier template history.

## Baseline for this site

PostForge v0.1.2 at `af7ebc1` is already in this site's history. The earlier
audit deliberately kept the site's SEO, analytics and AI-discovery
implementations. Preserve the site-specific app URLs, cookie prefix, port
3011, and local PostgreSQL isolation when reviewing future exports. The
pilot leaves the site's Vercel classifier in use; importing the portable
helper does not automatically opt the site into another implementation.
