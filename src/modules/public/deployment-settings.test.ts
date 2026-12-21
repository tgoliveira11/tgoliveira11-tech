import { afterEach, expect, it, vi } from "vitest";
import { getBlogConfig } from "./blog-config";

vi.mock("@/db/get-db", () => ({ db: { select() { throw Error("unexpected SQL"); } } }));
afterEach(() => { vi.unstubAllEnvs(); });

it("resolves pinned public settings without SQL and preserves disabled features", async () => {
  vi.stubEnv("READER_PUBLIC_SETTINGS", JSON.stringify({
    baseUrl: "https://tgoliveira11.tech", analyticsEnabled: "false", rssEnabled: "false", postsPerPage: "7",
  }));
  expect(await getBlogConfig()).toMatchObject({
    baseUrl: "https://www.tgoliveira11.tech", analyticsEnabled: false, rssEnabled: false, postsPerPage: 7,
  });
});

it("rejects incomplete snapshots", async () => {
  vi.stubEnv("READER_PUBLIC_SETTINGS", "{}");
  await expect(getBlogConfig()).rejects.toThrow();
});
