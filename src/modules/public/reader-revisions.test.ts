import { expect, it, vi } from "vitest";
import { createReaderStore } from "./reader-revisions";

it("coalesces concurrent reads and isolates instances and revisions", async () => {
  const a = createReaderStore(), b = createReaderStore();
  const load = vi.fn(async () => "live");
  await Promise.all(Array.from({ length: 20 }, () => a.read("v1", load)));
  expect(load).toHaveBeenCalledOnce();
  await b.read("v1", load);
  expect(load).toHaveBeenCalledTimes(2);
  const withdrawn = async () => null;
  expect(await a.read("v2", withdrawn)).toBeNull();
  expect(await b.read("v2", withdrawn)).toBeNull();
});

it("does not serve stale data on failed regeneration and permits a retry", async () => {
  const store = createReaderStore();
  await store.read("old", async () => "removed");
  await expect(store.read("new", async () => { throw Error("failed"); })).rejects.toThrow("failed");
  expect(await store.read("new", async () => "replacement")).toBe("replacement");
});
