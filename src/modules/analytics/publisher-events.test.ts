import { afterEach, expect, it, vi } from "vitest";
import { countPublisherEvent } from "./publisher-events";

const insert = vi.hoisted(() => vi.fn());
vi.mock("@/db/client", () => ({ db: { insert } }));
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

it("requires an enabled service and a known event, respects opt-out and isolates write failures", async () => {
  vi.stubEnv("ARTICLE_MCP_ENABLED", "false");
  vi.stubEnv("AUTH_API_KEYS_ENABLED", "true");
  await countPublisherEvent("articles_create");
  vi.stubEnv("ARTICLE_MCP_ENABLED", "true");
  vi.stubEnv("ARTICLE_MCP_METRICS_ENABLED", "false");
  await countPublisherEvent("articles_create");
  vi.stubEnv("ARTICLE_MCP_METRICS_ENABLED", "true");
  await countPublisherEvent("unexpected client input");
  expect(insert).not.toHaveBeenCalled();
  const upsert = vi.fn().mockRejectedValue(new Error("unavailable"));
  const values = vi.fn().mockReturnValue({ onConflictDoUpdate: upsert });
  insert.mockReturnValue({ values });
  await expect(countPublisherEvent("articles_create", "error")).resolves.toBeUndefined();
  expect(values).toHaveBeenCalledWith({day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), event: "articles_create", outcome: "error"});
});
