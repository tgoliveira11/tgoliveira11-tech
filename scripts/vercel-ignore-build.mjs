import { spawnSync } from "node:child_process";

const internalDocs = new Set(["AGENTS.md", "README.md", "CONTRIBUTING.md"]);

function buildDecision({ VERCEL_ENV, VERCEL_GIT_PREVIOUS_SHA }) {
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
