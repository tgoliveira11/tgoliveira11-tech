import { getVercelOidcTokenSync } from "@vercel/oidc";
import {
  readBlobReadWriteToken,
  readEnv,
  readBlobStoreId,
  readUploadProvider,
  type UploadProviderName,
} from "@/lib/env";
import { LocalStorageProvider } from "./local-storage-provider";
import type { StorageProvider } from "./storage-provider";
import { VercelBlobStorageProvider } from "./vercel-blob-storage-provider";

export function resolveUploadProviderName(
  raw = readUploadProvider()
): UploadProviderName {
  const value = (raw ?? "local").toLowerCase();
  if (value === "local" || value === "vercel-blob") {
    return value;
  }
  throw new Error(
    `Unsupported UPLOAD_PROVIDER "${raw}". Expected "local" or "vercel-blob".`
  );
}

export function createStorageProvider(providerName?: UploadProviderName): StorageProvider {
  const name = providerName ?? resolveUploadProviderName();

  if (name === "local") {
    return new LocalStorageProvider();
  }

  return createBlobStorageProvider("private");
}

export function createBlobStorageProvider(access: "public" | "private") {
  const storeId = access === "private" ? readEnv("BLOB_PRIVATE_STORE_ID") : readBlobStoreId();
  if (storeId) {
    const oidcToken = resolveOidcToken();
    if (oidcToken) return new VercelBlobStorageProvider({ oidcToken, storeId }, access);
  }

  const token = access === "private"
    ? readEnv("BLOB_PRIVATE_READ_WRITE_TOKEN")
    : readBlobReadWriteToken();
  if (token && token !== "[SENSITIVE]") {
    return new VercelBlobStorageProvider({ token }, access);
  }

  throw new Error(
    access === "private"
      ? "Vercel Blob credentials are required for uploads: set BLOB_PRIVATE_STORE_ID with Vercel OIDC or BLOB_PRIVATE_READ_WRITE_TOKEN"
      : "Legacy public Vercel Blob credentials are unavailable"
  );
}

function resolveOidcToken(): string | undefined {
  try {
    return getVercelOidcTokenSync().trim() || undefined;
  } catch {
    // Outside a Vercel request, use only the explicitly configured store-specific fallback.
    return undefined;
  }
}
