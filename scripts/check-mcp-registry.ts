import assert from "node:assert/strict";
import { MCP_SERVERS, registryUrl } from "../src/modules/public/open-source-portfolio";

// Explicit editorial check only. Never fetch registry data during rendering or builds.
async function checkRegistry() {
  const names = new Set<string>();
  for (const { project, server } of MCP_SERVERS) {
    const name = server.registryName;
    const url = registryUrl(server);
    if (!name || !url) continue;
    assert(!names.has(name), `Duplicate MCP Registry name: ${name}`);
    names.add(name);
    try {
      const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(12000) });
      assert(response.ok, `HTTP ${response.status}`);
      const entry = await response.json();
      const status = entry._meta?.["io.modelcontextprotocol.registry/official"];
      assert.equal(status?.status, "active");
      assert.equal(status.isLatest, true);
      assert.equal(entry.server.name, name);
      assert.equal(entry.server.repository.url, project.url);
      if (server.transport === "Local stdio") {
        assert(entry.server.packages?.some((pkg: { transport?: { type: string } }) => pkg.transport?.type === "stdio"),
          "Missing stdio package");
      } else {
        assert(entry.server.remotes?.some((remote: { type: string; url: string }) =>
          remote.type === "streamable-http" && new URL(remote.url).origin === project.website?.replace(/\/$/, "")),
        "Missing Streamable HTTP service on the project origin");
      }
      console.log(`${name} is active (${server.transport})`);
    } catch (error) {
      console.error(name, error instanceof Error ? error.message : "Registry verification failed");
      process.exitCode = 1;
    }
  }
}

void checkRegistry();
