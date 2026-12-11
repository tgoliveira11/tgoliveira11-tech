import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const LOCK = "postforge.lock.json";
const SOURCE = "tgoliveira11/postforge";
const SHA = /^[0-9a-f]{40}$/;
const VERSION = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const PORTABLE_PATH = /^scripts\/postforge\/[a-z0-9][a-z0-9-]*\.mjs$/;

function git(args, options = {}) {
  return execFileSync("git", args, { ...options, stdio: ["pipe", "pipe", "pipe"] });
}

function versionAfter(next, previous) {
  const nextParts = VERSION.exec(next).slice(1).map(BigInt);
  const previousParts = VERSION.exec(previous).slice(1).map(BigInt);
  const index = nextParts.findIndex((part, index) => part !== previousParts[index]);
  return index >= 0 && nextParts[index] > previousParts[index];
}

function checkedPaths(paths) {
  if (!Array.isArray(paths) || !paths.length || paths.some((path) =>
    typeof path !== "string" || !PORTABLE_PATH.test(path),
  ) || new Set(paths).size !== paths.length) {
    throw new Error("Invalid shared paths. The pilot only imports portable scripts.");
  }
  return paths;
}

function sync(version, sha) {
  const lock = JSON.parse(readFileSync(LOCK, "utf8"));
  if (lock.schema !== 1 || lock.source !== SOURCE || !VERSION.test(lock.version) || !SHA.test(lock.sha)) {
    throw new Error("Invalid PostForge lock.");
  }
  if (!VERSION.test(version ?? "") || !SHA.test(sha ?? "")) {
    throw new Error("Pass a stable release tag and its exact commit SHA.");
  }
  if (version === lock.version && sha === lock.sha) {
    console.log("PostForge is already at the requested release.");
    return;
  }
  if (!versionAfter(version, lock.version)) {
    throw new Error("PostForge release must advance; verify moved tags or downgrades manually.");
  }
  if (git(["status", "--porcelain", "--untracked-files=normal"]).length) {
    throw new Error("Use a clean consumer checkout.");
  }

  const allowed = new Set(checkedPaths(lock.allowedPaths));
  git(["merge-base", "--is-ancestor", lock.sha, sha]);
  const manifest = JSON.parse(git(["show", `${sha}:postforge-sync.json`], { encoding: "utf8" }));
  if (manifest.schema !== 1) throw new Error("Unsupported PostForge manifest schema.");
  const paths = checkedPaths(manifest.sharedPaths);
  if (paths.some((path) => !allowed.has(path))) {
    throw new Error("Release exports a path outside this site's approved policy.");
  }
  // Review a removal or type change explicitly instead of taking it from upstream.
  for (const path of paths) {
    const entry = git(["ls-tree", sha, "--", path], { encoding: "utf8" });
    if (!entry.startsWith("100644 blob ")) {
      throw new Error(`Export removed or is not a regular file: ${path}`);
    }
  }

  const patch = git(["diff", "--no-ext-diff", "--no-renames", "--binary", lock.sha, sha, "--", ...paths]);
  if (patch.length) git(["apply", "--3way", "--index", "-"], { input: patch });
  writeFileSync(LOCK, JSON.stringify({ ...lock, version, sha }, null, 2) + "\n");
  git(["add", "--", LOCK]);
  console.log(`Prepared PostForge ${version} (${sha}) from ${lock.version} (${lock.sha}).`);
}

try {
  sync(process.argv[2], process.argv[3]);
} catch (error) {
  console.error(error.stderr?.toString().trim() || error.message);
  process.exitCode = 1;
}
