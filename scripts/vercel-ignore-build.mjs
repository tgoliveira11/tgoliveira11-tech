import { spawnSync } from "node:child_process";

const internalDocs = new Set(["AGENTS.md", "README.md", "CONTRIBUTING.md"]);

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

function buildDecision({ VERCEL_ENV, VERCEL_GIT_PREVIOUS_SHA, VERCEL_GIT_COMMIT_REF }) {
  if (VERCEL_ENV === "preview" || VERCEL_ENV === "development") {
    return { skip: true, reason: "Preserving production-only builds." };
  }

  // Use the last successful deploy so earlier unshipped changes stay in scope.
  if (VERCEL_ENV !== "production" || !/^[a-f0-9]{40}$/i.test(VERCEL_GIT_PREVIOUS_SHA ?? "")) {
    return { skip: false, reason: "No verified production deployment baseline." };
  }

  // Disable rename detection so paths on both sides of a move are evaluated.
  const diff = spawnSync(
    "git",
    ["diff", "--no-ext-diff", "--no-renames", "--name-only", "-z", VERCEL_GIT_PREVIOUS_SHA, "HEAD", "--"],
    { encoding: "utf8" },
  );
  if (diff.status !== 0) {
    return { skip: false, reason: "Cannot compare against the deployment baseline." };
  }

  const paths = diff.stdout.split("\0").filter(Boolean);
  if (isPostForgePilotMerge(VERCEL_GIT_COMMIT_REF, VERCEL_GIT_PREVIOUS_SHA, paths)) {
    return { skip: true, reason: "Skipping production once for the PostForge pilot merge (#40)." };
  }

  const docsOnly = paths.length > 0 && paths.every(
    (path) => internalDocs.has(path) || (path.startsWith("docs/") && path.endsWith(".md")),
  );

  return docsOnly
    ? { skip: true, reason: "Only internal documentation changed since the last deployment." }
    : { skip: false, reason: "Production changes or an empty diff require the normal build path." };
}

const { skip, reason } = buildDecision(process.env);
console.log(reason);
process.exitCode = skip ? 0 : 1;
