import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { expect, it } from "vitest";

it("stages fresh central builds with a restored dependency cache", () => {
  const cwd = mkdtempSync(join(tmpdir(), "mail-stage-test-"));
  const put = (file: string, text: string) => {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), text);
  };
  const cached = "node_modules/.hosted-source-backup/marker";
  try {
    put(cached, "previous build");
    put("package.json", '{"dependencies":{}}');
    put("package-lock.json", '{"packages":{"":{"dependencies":{}}}}');
    put("docs/article-mcp.md", "Publisher");
    for (const build of ["first", "second"]) {
      put("src/app/page.ts", build);
      put("src/app/api/outpost/route.ts", "retired");
      put("src/lib/email/central-email-provider.ts", "central");
      put("scripts/outpost-worker.ts", "retired");
      execFileSync(process.execPath, [resolve("scripts/stage-central-mail.mjs"), "--hosted-build"], {
        cwd,
        env: {
          TMPDIR: cwd, TMP: cwd, TEMP: cwd,
          VERCEL: "1", VERCEL_ENV: "production", EMAIL_PROVIDER: "outpost-server",
          OUTPOST_SERVER_KEY: "test", OUTPOST_EVENT_KEY: "test", NEXTAUTH_SECRET: "test",
        },
      });
      expect(readFileSync(join(cwd, cached), "utf8")).toBe("previous build");
      expect(readFileSync(join(cwd, "src/app/page.ts"), "utf8")).toBe(build);
      expect(existsSync(join(cwd, "src/app/api/outpost/route.ts"))).toBe(false);
      expect(existsSync(join(cwd, "scripts/outpost-worker.ts"))).toBe(false);
    }
    expect(readdirSync(join(cwd, "vendor"))).toHaveLength(2);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
