import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("./vercel-ignore-build.mjs", import.meta.url));

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "vercel-ignore-build-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));

  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "--quiet");

  function commit(files) {
    for (const [path, content] of Object.entries(files)) {
      const target = join(cwd, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content);
    }

    git("add", ".");
    git("-c", "user.name=Test", "-c", "user.email=test@example.test", "-c",
      "commit.gpgsign=false", "commit", "--quiet", "-m", "Test changes");
    return git("rev-parse", "HEAD");
  }

  const previous = commit({ "AGENTS.md": "Original guidance", "src/app.ts": "original" });

  function decide(baseline = previous, source = cwd, environment = "production") {
    const result = spawnSync(process.execPath, [script], {
      cwd: source,
      encoding: "utf8",
      env: { ...process.env, VERCEL_ENV: environment, VERCEL_GIT_PREVIOUS_SHA: baseline },
    });
    assert.ifError(result.error);
    return result.status;
  }

  return { cwd, commit, decide };
}

test("ignores a production change limited to internal Markdown", (t) => {
  const { commit, decide } = fixture(t);
  commit({ "AGENTS.md": "Updated guidance", "docs/workflow.md": "Instructions" });
  assert.equal(decide(), 0);
});

test("builds updates to the public MCP reference", (t) => {
  const { commit, decide } = fixture(t);
  commit({ "docs/article-mcp.md": "New tool" });
  assert.equal(decide(), 1);
});

test("builds a mixed change in production and keeps previews skipped", (t) => {
  const { commit, decide } = fixture(t);
  commit({ "AGENTS.md": "Updated guidance", "src/app.ts": "changed" });
  assert.equal(decide(), 1);
  assert.equal(decide(undefined, undefined, "preview"), 0);
});

test("builds previously unshipped code followed by a docs-only commit", (t) => {
  const { commit, decide } = fixture(t);
  commit({ "src/app.ts": "changed in an earlier commit" });
  commit({ "AGENTS.md": "Latest change only touches docs" });
  assert.equal(decide(), 1);
});

test("builds when the last deployed commit is missing from a shallow clone", (t) => {
  const { cwd, commit, decide } = fixture(t);
  commit({ "AGENTS.md": "Updated guidance" });

  const clone = join(cwd, "shallow");
  execFileSync("git", ["clone", "--quiet", "--depth=1", "--no-local", cwd, clone]);
  assert.equal(decide(undefined, clone), 1);
  assert.equal(decide("", clone), 1);
});

test("ignores a PostForge lock update alone or with internal Markdown", (t) => {
  const { commit, decide } = fixture(t);
  commit({ "postforge.lock.json": '{"version":"v0.1.7"}' });
  assert.equal(decide(), 0);
  commit({ "docs/workflow.md": "Updated sync procedure" });
  assert.equal(decide(), 0);
});

test("builds when an app change precedes a PostForge lock update", (t) => {
  const { commit, decide } = fixture(t);
  commit({ "src/app.ts": "unshipped application change" });
  commit({ "postforge.lock.json": '{"version":"v0.1.7"}' });
  assert.equal(decide(), 1);
});

test("builds unrelated policy and dependency lockfile edits", (t) => {
  const { commit, decide } = fixture(t);
  const policyChange = commit({
    "postforge.lock.json": '{"version":"v0.1.7"}',
    "scripts/vercel-ignore-build.mjs": "// unrelated policy change",
  });
  assert.equal(decide(), 1);
  commit({ "package-lock.json": "{}" });
  assert.equal(decide(policyChange), 1);
});
