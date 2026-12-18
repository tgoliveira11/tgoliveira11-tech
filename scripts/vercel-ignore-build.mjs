import { spawnSync } from "node:child_process";

const internalDocs = new Set(["AGENTS.md", "README.md", "CONTRIBUTING.md"]);

const syncPolicyBaseline = "46e9a838f92c5a8ae77058f27c9270c82560f76a";
const syncPolicySubject = "chore: skip PostForge metadata-only production builds (#47)";
const syncPolicyPaths = new Set([
  "AGENTS.md",
  "postforge.lock.json",
  "scripts/vercel-ignore-build.mjs",
  "scripts/vercel-ignore-build.test.mjs",
]);

// PR #40 adds GitHub synchronization without publishing the site. Matching the
// exact squash parent makes the exception inapplicable to subsequent commits.
const pilotParent = "f1b118c5d760288107de985e6d0be3bcc10f9a3b";
const pilotProduction = "d16475b83f1a63403905e86644a3abe11d6f8b8a";
const pilotSubject = "chore: pilot release-based PostForge synchronization (#40)";
const pilotPaths = new Set([
  ".github/workflows/ci.yml",
  ".github/workflows/postforge-contribution.yml",
  ".github/workflows/sync-upstream.yml",
  "AGENTS.md",
  "docs/upstream-sync.md",
  "postforge.lock.json",
  "scripts/postforge-sync.mjs",
  "scripts/postforge-sync.test.mjs",
  "scripts/sync-upstream-merge.sh",
  "scripts/vercel-ignore-build.mjs",
]);

function isPostForgePilotMerge(ref, previous, paths) {
  if (ref !== "main" || previous !== pilotProduction ||
      paths.length !== pilotPaths.size || !paths.every((path) => pilotPaths.has(path))) {
    return false;
  }

  const commit = spawnSync("git", ["show", "-s", "--format=%P%x00%s", "HEAD"], { encoding: "utf8" });
  return commit.status === 0 && commit.stdout.trimEnd() === `${pilotParent}\0${pilotSubject}`;
}

function changedPaths(from, to) {
  // Disable rename detection so paths on both sides of a move are evaluated.
  const diff = spawnSync(
    "git", ["diff", "--no-ext-diff", "--no-renames", "--name-only", "-z", from, to, "--"],
    { encoding: "utf8" },
  );
  return diff.status === 0 ? diff.stdout.split("\0").filter(Boolean) : null;
}

function findSyncPolicyMerge() {
  const history = spawnSync(
    "git", ["rev-list", "--first-parent", "--reverse", syncPolicyBaseline + "..HEAD"],
    { encoding: "utf8" },
  );
  const first = history.status === 0 ? history.stdout.trim().split("\n")[0] : "";
  if (!/^[a-f0-9]{40}$/.test(first)) return null;
  const commit = spawnSync("git", ["show", "-s", "--format=%P%x00%s", first], { encoding: "utf8" });
  if (commit.status !== 0 || commit.stdout.trimEnd() !== syncPolicyBaseline + "\0" + syncPolicySubject) {
    return null;
  }
  const paths = changedPaths(syncPolicyBaseline, first);
  return paths?.length === syncPolicyPaths.size && paths.every((path) => syncPolicyPaths.has(path)) ? first : null;
}

function buildDecision({ VERCEL_ENV, VERCEL_GIT_PREVIOUS_SHA, VERCEL_GIT_COMMIT_REF }) {
  if (VERCEL_ENV === "preview" || VERCEL_ENV === "development") {
    return { skip: true, reason: "Preserving production-only builds." };
  }

  // Use the last successful deploy so earlier unshipped changes stay in scope.
  if (VERCEL_ENV !== "production" || !/^[a-f0-9]{40}$/i.test(VERCEL_GIT_PREVIOUS_SHA ?? "")) {
    return { skip: false, reason: "No verified production deployment baseline." };
  }

  let paths = changedPaths(VERCEL_GIT_PREVIOUS_SHA, "HEAD");
  if (!paths) {
    return { skip: false, reason: "Cannot compare against the deployment baseline." };
  }

  if (isPostForgePilotMerge(VERCEL_GIT_COMMIT_REF, VERCEL_GIT_PREVIOUS_SHA, paths)) {
    return { skip: true, reason: "Skipping production once for the PostForge pilot merge (#40)." };
  }

  // The reviewed policy merge contains no runtime changes. When it was skipped,
  // compare from its tree until Vercel records a newer successful deployment.
  const policyCommit = VERCEL_GIT_COMMIT_REF === "main" &&
    VERCEL_GIT_PREVIOUS_SHA === syncPolicyBaseline && findSyncPolicyMerge();
  if (policyCommit) {
    paths = changedPaths(policyCommit, "HEAD");
    if (!paths) return { skip: false, reason: "Cannot compare against the PostForge policy merge." };
  }

  const metadataOnly = (paths.length > 0 || Boolean(policyCommit)) && paths.every(
    (path) => path === "postforge.lock.json" || internalDocs.has(path) ||
      (path !== "docs/article-mcp.md" && path.startsWith("docs/") && path.endsWith(".md")),
  );
  return metadataOnly
    ? { skip: true, reason: "Only internal documentation or PostForge sync metadata changed since the last deployment." }
    : { skip: false, reason: "Production changes or an empty diff require the normal build path." };
}

const { skip, reason } = buildDecision(process.env);
console.log(reason);
process.exitCode = skip ? 0 : 1;
