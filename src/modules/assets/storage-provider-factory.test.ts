import { get } from "@vercel/blob";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocalStorageProvider } from "@/modules/assets/local-storage-provider";
import {
  createStorageProvider,
  resolveUploadProviderName,
} from "@/modules/assets/storage-provider-factory";
import { VercelBlobStorageProvider } from "@/modules/assets/vercel-blob-storage-provider";

vi.mock("@vercel/blob", () => ({ get: vi.fn() }));

describe("storage provider factory", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.BLOB_PRIVATE_READ_WRITE_TOKEN;
    delete process.env.BLOB_PRIVATE_STORE_ID;
    delete process.env.BLOB_STORE_ID;
    delete process.env.VERCEL_OIDC_TOKEN;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    process.env = originalEnv;
  });

  it("defaults to local provider", () => {
    delete process.env.UPLOAD_PROVIDER;
    const provider = createStorageProvider();
    expect(provider).toBeInstanceOf(LocalStorageProvider);
    expect(provider.name).toBe("local");
  });

  it("returns LocalStorageProvider for UPLOAD_PROVIDER=local", () => {
    process.env.UPLOAD_PROVIDER = "local";
    delete process.env.BLOB_READ_WRITE_TOKEN;
    const provider = createStorageProvider("local");
    expect(provider).toBeInstanceOf(LocalStorageProvider);
  });

  it("returns VercelBlobStorageProvider for UPLOAD_PROVIDER=vercel-blob", () => {
    process.env.BLOB_PRIVATE_READ_WRITE_TOKEN = "test-token";
    const provider = createStorageProvider("vercel-blob");
    expect(provider).toBeInstanceOf(VercelBlobStorageProvider);
    expect(provider.name).toBe("vercel-blob-private");
  });

  it("returns VercelBlobStorageProvider for Vercel OIDC credentials", () => {
    process.env.VERCEL_OIDC_TOKEN = "test-oidc-token";
    process.env.BLOB_PRIVATE_STORE_ID = "store-1";

    const provider = createStorageProvider("vercel-blob");

    expect(provider).toBeInstanceOf(VercelBlobStorageProvider);
    expect(provider.name).toBe("vercel-blob-private");
  });

  it("uses each request's runtime OIDC token with the private store", async () => {
    process.env.BLOB_PRIVATE_STORE_ID = "store-private";
    process.env.BLOB_STORE_ID = "store-public";
    process.env.BLOB_PRIVATE_READ_WRITE_TOKEN = "explicit-fallback";
    const context = Symbol.for("@vercel/request-context");
    const key = "posts/post-id/cover.jpeg";

    vi.mocked(get).mockImplementation(async () => null);
    vi.stubGlobal(context, { get: () => ({ headers: { "x-vercel-oidc-token": "runtime-one" } }) });
    await expect(createStorageProvider("vercel-blob").read?.(key)).rejects.toThrow("Blob not found");
    vi.stubGlobal(context, { get: () => ({ headers: { "x-vercel-oidc-token": "runtime-two" } }) });
    await expect(createStorageProvider("vercel-blob").read?.(key)).rejects.toThrow("Blob not found");

    expect(get).toHaveBeenNthCalledWith(1, key, {
      access: "private", useCache: false, oidcToken: "runtime-one", storeId: "store-private",
    });
    expect(get).toHaveBeenNthCalledWith(2, key, {
      access: "private", useCache: false, oidcToken: "runtime-two", storeId: "store-private",
    });
  });

  it("does not use the public token if a private store has no OIDC context", () => {
    process.env.BLOB_PRIVATE_STORE_ID = "store-private";
    process.env.BLOB_READ_WRITE_TOKEN = "public-token";
    expect(() => createStorageProvider("vercel-blob")).toThrow(/BLOB_PRIVATE_READ_WRITE_TOKEN/);
  });

  it("rejects a legacy public store as the upload destination", () => {
    process.env.BLOB_READ_WRITE_TOKEN = "public-token";
    process.env.BLOB_STORE_ID = "public-store";
    process.env.VERCEL_OIDC_TOKEN = "test-oidc-token";
    expect(() => createStorageProvider("vercel-blob")).toThrow(/BLOB_PRIVATE_STORE_ID/);
  });

  it("requires Blob credentials only for vercel-blob", () => {
    expect(() => createStorageProvider("vercel-blob")).toThrow(/Vercel Blob credentials/);
    expect(() => createStorageProvider("local")).not.toThrow();
  });

  it("rejects unknown UPLOAD_PROVIDER values", () => {
    expect(() => resolveUploadProviderName("s3")).toThrow(/Unsupported UPLOAD_PROVIDER/);
  });
});
