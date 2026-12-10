import { del, get, put } from "@vercel/blob";
import { assertSafeStorageKey } from "@/modules/assets/assets.validation";
import { buildAssetDeliveryUrl } from "./storage-keys";
import type { StorageProvider, StorageUploadInput, StorageUploadResult } from "./storage-provider";

export type VercelBlobCredentials =
  | { token: string }
  | { oidcToken: string; storeId: string };

export class VercelBlobStorageProvider implements StorageProvider {
  readonly name: "vercel-blob" | "vercel-blob-private";
  private readonly credentials: VercelBlobCredentials;

  constructor(
    credentials: string | VercelBlobCredentials,
    private readonly access: "public" | "private" = "private"
  ) {
    this.name = access === "private" ? "vercel-blob-private" : "vercel-blob";
    if (typeof credentials === "string") {
      const token = credentials.trim();
      if (token) {
        this.credentials = { token };
        return;
      }
    } else if ("token" in credentials) {
      const token = credentials.token.trim();
      if (token) {
        this.credentials = { token };
        return;
      }
    } else {
      const oidcToken = credentials.oidcToken.trim();
      const storeId = credentials.storeId.trim();
      if (oidcToken && storeId) {
        this.credentials = { oidcToken, storeId };
        return;
      }
    }

    throw new Error(
      "Vercel Blob credentials are required when UPLOAD_PROVIDER=vercel-blob; configure the credentials for the selected Blob store"
    );
  }

  async upload(input: StorageUploadInput): Promise<StorageUploadResult> {
    assertSafeStorageKey(input.storageKey);
    if (this.access !== "private") {
      throw new Error("Uploads require a private Blob store");
    }

    const blob = await put(input.storageKey, input.buffer, {
      access: "private",
      contentType: input.mimeType,
      addRandomSuffix: false,
      allowOverwrite: false,
      ...this.credentials,
    });

    return {
      storageKey: blob.pathname,
      publicUrl: buildAssetDeliveryUrl(blob.pathname),
    };
  }

  async read(storageKey: string): Promise<ReadableStream<Uint8Array>> {
    assertSafeStorageKey(storageKey);
    if (this.access !== "private") {
      throw new Error("This route only reads private blobs");
    }
    const result = await get(storageKey, {
      access: "private",
      useCache: false,
      ...this.credentials,
    });
    if (!result?.stream) {
      throw new Error("Blob not found");
    }
    return result.stream;
  }

  async delete(storageKey: string): Promise<void> {
    assertSafeStorageKey(storageKey);
    await del(storageKey, this.credentials);
  }

  getPublicUrl(): string {
    throw new Error(
      "Vercel Blob public URLs are assigned at upload time; use the stored asset publicUrl"
    );
  }
}
