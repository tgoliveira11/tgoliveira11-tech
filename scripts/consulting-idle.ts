// Run against a local production build only. Count connection attempts without a real database.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { consultingPaths } from "../src/modules/public/consulting-paths";

async function main() {
  assert(!process.env.VERCEL);
  let attempts = 0;
  const trap = createServer(socket => { attempts++; socket.destroy(); });
  trap.listen(0, "127.0.0.1");
  await once(trap, "listening");
  const address = trap.address();
  assert(address && typeof address !== "string");
  const base = "http://127.0.0.1:3197";
  function localRequest(path: string) {
    const url = new URL(path, base);
    assert.equal(url.origin, base);
    return fetch(url, { redirect: "error", signal: AbortSignal.timeout(8000) });
  }
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3197", "-H", "127.0.0.1"], {
    env: {
      PATH: process.env.PATH, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
      APP_BASE_URL: base, NEXTAUTH_URL: base, NEXTAUTH_SECRET: "disposable-test-secret-only-for-local-checks",
      DATABASE_URL: `postgres://test:test@127.0.0.1:${address.port}/site_audit_smoke`,
      READER_LAZY_ADMIN: "true", READER_SETTINGS_NAMESPACE: "00000000-0000-4000-8000-000000000001",
      READER_SETTINGS_STORE: "fixture", EMAIL_PROVIDER: "console", UPLOAD_PROVIDER: "local",
    }, stdio: ["ignore", "pipe", "inherit"],
  });
  try {
    for (let i = 0; i < 50; i++) {
      assert.equal(app.exitCode, null);
      if (await localRequest("/services.json").catch(() => null)) break;
      await delay(200);
    }
    for (const pass of ["cold", "repeat"]) {
      for (const path of [...consultingPaths, "/services.json"]) {
        const res = await localRequest(path);
        assert.equal(res.status, 200, path);
        const text = await res.text();
        assert(text.includes("OfferCatalog") || text.includes("Related work"), path);
        assert.equal(attempts, 0, path);
      }
      console.log(pass, consultingPaths.length + 1, "routes,", attempts, "SQL connection attempts");
    }
    await delay(500);
    assert.equal(attempts, 0);
  } finally {
    app.kill();
    trap.close();
  }
}
void main();
