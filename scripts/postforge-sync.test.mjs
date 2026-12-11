import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("./postforge-sync.mjs", import.meta.url));
const shared = "scripts/postforge/docs-only.mjs";

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function write(cwd, path, content) {
  const target = join(cwd, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function commit(cwd, files) {
  for (const [path, content] of Object.entries(files)) write(cwd, path, content);
  git(cwd, "add", ".");
  git(cwd, "commit", "-qm", "fixture change");
  return git(cwd, "rev-parse", "HEAD");
}

function fixture(t, existingExport = false) {
  const root = mkdtempSync(join(tmpdir(), "postforge-sync-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const upstream = join(root, "upstream");
  const consumer = join(root, "consumer");
  for (const path of [upstream, consumer]) {
    mkdirSync(path);
    git(path, "init", "-q");
    git(path, "config", "user.name", "PostForge test");
    git(path, "config", "user.email", "test@example.test");
    git(path, "config", "commit.gpgsign", "false");
  }

  const baseline = commit(upstream, {
    "branding.txt": "upstream branding",
    ...(existingExport ? { [shared]: "upstream original\n" } : {}),
  });
  commit(consumer, {
    "branding.txt": "consumer branding",
    "postforge.lock.json": JSON.stringify({
      schema: 1, source: "tgoliveira11/postforge", version: "v0.1.2",
      sha: baseline, allowedPaths: [shared],
    }),
    ...(existingExport ? { [shared]: "consumer customized\n" } : {}),
  });

  function release(files, paths = [shared]) {
    const sha = commit(upstream, {
      "postforge-sync.json": JSON.stringify({ schema: 1, sharedPaths: paths }),
      ...files,
    });
    git(consumer, "fetch", "--no-tags", upstream, sha);
    return sha;
  }

  function run(sha, version = "v0.1.3") {
    const result = spawnSync(process.execPath, [script, version, sha], { cwd: consumer, encoding: "utf8" });
    assert.ifError(result.error);
    return result;
  }

  return { consumer, baseline, release, run };
}

test("imports an exported change into an independent Git history without changing site files", (t) => {
  const { consumer, release, run } = fixture(t);
  const sha = release({ [shared]: "export const portable = true;\n", "branding.txt": "new upstream branding" });
  const result = run(sha);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(consumer, "branding.txt"), "utf8"), "consumer branding");
  assert.equal(readFileSync(join(consumer, shared), "utf8"), "export const portable = true;\n");
  assert.equal(JSON.parse(readFileSync(join(consumer, "postforge.lock.json"), "utf8")).sha, sha);

  git(consumer, "commit", "-qm", "adopt release");
  assert.equal(run(sha).status, 0);
  assert.equal(git(consumer, "status", "--porcelain"), "");
});

test("rejects a release attempting to export a migration or another unapproved path", (t) => {
  const { consumer, release, run } = fixture(t);
  const migration = release({ [shared]: "", "drizzle/0001.sql": "-- migration" }, [shared, "drizzle/0001.sql"]);
  assert.match(run(migration).stderr, /Invalid shared paths/);
  const extra = "scripts/postforge/other.mjs";
  const unapproved = release({ [extra]: "" }, [extra]);
  assert.match(run(unapproved).stderr, /outside this site's approved policy/);
  assert.equal(git(consumer, "status", "--porcelain"), "");
});

test("a conflict stops the import without recording a newer release", (t) => {
  const { consumer, baseline, release, run } = fixture(t, true);
  const sha = release({ [shared]: "upstream change\n" });
  assert.equal(run(sha).status, 1);
  assert.equal(JSON.parse(readFileSync(join(consumer, "postforge.lock.json"), "utf8")).sha, baseline);
  assert.match(git(consumer, "status", "--porcelain"), /UU scripts\/postforge\/docs-only\.mjs/);
});

test("rejects moved release tags and downgrades", (t) => {
  const { consumer, release, run } = fixture(t);
  const sha = release({ [shared]: "new export" });
  assert.match(run(sha, "v0.1.2").stderr, /release must advance/);
  assert.match(run(sha, "v0.1.1").stderr, /release must advance/);
  assert.equal(git(consumer, "status", "--porcelain"), "");
});
