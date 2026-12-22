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

it("avoids SQL only for a ready public settings revision and falls back on a miss", async () => {
  const store = await import("./settings-revision");
  const read = vi.spyOn(store, "readSharedSettings");
  try {
    vi.stubEnv("READER_SETTINGS_NAMESPACE", "dc0892b0-e6a6-415d-a837-309b893e45d7");
    vi.stubEnv("READER_EDITORIAL_SETTINGS", "true");
    read.mockResolvedValueOnce(new Map([["analyticsEnabled", "false"], ["rssEnabled", "false"]]));
    await expect(getBlogConfig()).resolves.toMatchObject({ analyticsEnabled: false, rssEnabled: false });
    read.mockResolvedValueOnce(null);
    await expect(getBlogConfig()).rejects.toThrow("unexpected SQL");
  } finally {
    read.mockRestore();
  }
});
