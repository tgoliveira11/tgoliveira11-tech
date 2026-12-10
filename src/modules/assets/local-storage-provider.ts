import { mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { readUploadLocalDir, readUploadPublicBaseUrl } from "@/lib/env";
import { assertSafeStorageKey } from "@/modules/assets/assets.validation";
import { buildPostAssetStorageKey } from "@/modules/assets/storage-keys";
import type { StorageProvider, StorageUploadInput, StorageUploadResult } from "./storage-provider";

export class LocalStorageProvider implements StorageProvider {
  readonly name = "local";

  constructor(
    private readonly rootDir = readUploadLocalDir(),
    private readonly publicBaseUrl = readUploadPublicBaseUrl()
  ) {}

  private resolvePath(storageKey: string): string {
    assertSafeStorageKey(storageKey);
    const resolved = path.resolve(this.rootDir, storageKey);
    const root = path.resolve(this.rootDir);

    if (!resolved.startsWith(root + path.sep) && resolved !== root) {
      throw new Error("Path traversal detected");
    }

    return resolved;
  }

  async upload(input: StorageUploadInput): Promise<StorageUploadResult> {
    assertSafeStorageKey(input.storageKey);
    const filePath = this.resolvePath(input.storageKey);
    const parent = path.dirname(filePath);
    await mkdir(parent, { recursive: true });
    const publicDir = path.resolve("public");
    const publicRoot = await realpath(publicDir).catch(() => publicDir);
    const resolvedParent = await realpath(parent);
    if (resolvedParent === publicRoot || resolvedParent.startsWith(publicRoot + path.sep)) {
      throw new Error("Uploads require a local directory outside the public web root");
    }
    await writeFile(filePath, input.buffer, { flag: "wx" });

    return {
      storageKey: input.storageKey,
      publicUrl: this.getPublicUrl(input.storageKey),
    };
  }

  async delete(storageKey: string): Promise<void> {
    const filePath = this.resolvePath(storageKey);
    await rm(filePath, { force: true });
  }

  async read(storageKey: string): Promise<Buffer> {
    const filePath = this.resolvePath(storageKey);
    return readFile(filePath);
  }

  getPublicUrl(storageKey: string): string {
    assertSafeStorageKey(storageKey);
    const encoded = storageKey.split("/").map(encodeURIComponent).join("/");
    return `${this.publicBaseUrl.replace(/\/$/, "")}/${encoded}`;
  }

  buildStorageKey(postId: string, safeFilename: string): string {
    return buildPostAssetStorageKey(postId, safeFilename);
  }
}
