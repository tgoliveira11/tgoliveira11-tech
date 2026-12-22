import { afterEach, expect, it, vi } from "vitest";
import { replaceObject } from "./catalog-store";

const { head, put } = vi.hoisted(() => ({ head: vi.fn(), put: vi.fn() }));
vi.mock("@vercel/blob", () => ({ head, put }));
vi.mock("./settings-store", () => ({ privateCredentials: () => ({token:"fixture"}) }));
const url = "https://store.private.blob.vercel-storage.com/reader-catalog/test.json";
const target = {url, file:"", namespace:"test"};
afterEach(() => { vi.resetAllMocks(); });

it("fences with the stored ETag and promotes only over its own generation", async () => {
  head.mockResolvedValueOnce({url, etag:'"before"'});
  put.mockResolvedValueOnce({url,etag:'"pending"'}).mockResolvedValueOnce({url,etag:'"ready"'});
  const fence = await replaceObject(target, "pending");
  expect(put).toHaveBeenCalledWith("reader-catalog/test.json","pending",expect.objectContaining({ifMatch:'"before"'}));
  await replaceObject(target,"ready",fence);
  expect(put).toHaveBeenCalledWith("reader-catalog/test.json","ready",expect.objectContaining({ifMatch:'"pending"'}));
  expect(head).toHaveBeenCalledTimes(1);
});

it("rejects weak validators and a different store before writing", async () => {
  head.mockResolvedValueOnce({url,etag:'W/"compressed"'}).mockResolvedValueOnce({url:"https://other.example",etag:'"other"'});
  await expect(replaceObject(target,"pending")).rejects.toThrow("strong");
  await expect(replaceObject(target,"pending")).rejects.toThrow("origin");
  expect(put).not.toHaveBeenCalled();
});
