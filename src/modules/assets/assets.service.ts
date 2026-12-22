import { createHash, randomUUID } from "node:crypto";
import { readUploadMaxFileSizeBytes } from "@/lib/env";
import { NotFoundError, ValidationError } from "@/lib/errors";
import * as postsRepo from "@/modules/posts/posts.repository";
import * as repo from "./assets.repository";
import type { Asset, CreateAssetMetadataInput, UpdateAssetMetadataInput } from "./assets.types";
import {
  assertAllowedUpload,
  assertSafeStorageKey,
  buildUniqueSafeFilename,
  createAssetMetadataSchema,
  sanitizeFilename,
  isAllowedImageMimeType,
  updateAssetMetadataSchema,
} from "./assets.validation";
import { buildAssetDeliveryUrl, buildPostAssetStorageKey } from "./storage-keys";
import { createBlobStorageProvider, createStorageProvider } from "./storage-provider-factory";
import { deleteVariants, ensureVariants, stillImage } from "./derivatives";
import type { StorageProvider } from "./storage-provider";

export { buildImageMarkdown } from "./assets.utils";

let storageProvider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  return storageProvider ?? createStorageProvider();
}

export function setStorageProvider(provider: StorageProvider): void {
  storageProvider = provider;
}

export function resetStorageProvider(): void {
  storageProvider = null;
}

export async function createAssetMetadata(
  input: CreateAssetMetadataInput
): Promise<Asset> {
  const parsed = createAssetMetadataSchema.parse(input);

  if (parsed.fileSizeBytes > readUploadMaxFileSizeBytes()) {
    throw new ValidationError("File exceeds maximum upload size");
  }

  assertSafeStorageKey(parsed.storageKey);

  return repo.createAssetMetadataRecord({
    ...parsed,
    createdBy: input.createdBy,
  });
}

export async function listAssetsByPost(postId: string): Promise<Asset[]> {
  return repo.listAssetsByPostId(postId);
}

export async function getAssetById(id: string): Promise<Asset> {
  const asset = await repo.findAssetById(id);
  if (!asset) {
    throw new NotFoundError("Asset not found");
  }
  return asset;
}

export async function updateAssetMetadata(
  id: string,
  input: UpdateAssetMetadataInput
): Promise<Asset> {
  const parsed = updateAssetMetadataSchema.parse(input);
  const updated = await repo.updateAssetById(id, parsed);

  if (!updated) {
    throw new NotFoundError("Asset not found");
  }

  return updated;
}

async function checkInlineUsage(asset: Asset) {
  const post = await postsRepo.findPostById(asset.postId);
  if (post?.status === "published" || post?.status === "scheduled") {
    const { renderMarkdownToHtml } = await import("@/modules/markdown/markdown-renderer");
    const { load } = await import("cheerio");
    const $ = load(await renderMarkdownToHtml(post.contentMarkdown), null, false);
    const inUse = $("img").toArray().some(image => {
      const src = $(image).attr("src");
      return src && src.split(/[?#]/, 1)[0] === asset.publicUrl.split(/[?#]/, 1)[0];
    });
    if (inUse) throw new ValidationError("Remove this image from the article body before deleting it.");
  }
  return post;
}

export async function deleteAssetMetadata(id: string): Promise<void> {
  const asset = await getAssetById(id);
  await checkInlineUsage(asset);
  await deleteAssetBinary(asset);
  await repo.deleteAssetById(id);
}

async function deleteAssetBinary(asset: Asset): Promise<void> {
  const provider = getAssetStorageProvider(asset.storageProvider);
  if (!provider) return;
  await provider.delete(asset.storageKey);
  await deleteVariants(provider, asset).catch(() => undefined);
}

export function buildSafeFilename(originalFilename: string): string {
  return sanitizeFilename(originalFilename);
}

export async function assertAssetBelongsToPost(assetId: string, postId: string): Promise<Asset> {
  const asset = await getAssetById(assetId);
  if (asset.postId !== postId) {
    throw new ValidationError("Asset does not belong to this post");
  }
  return asset;
}

export type UploadPostAssetInput = {
  postId: string;
  buffer: Buffer;
  originalFilename: string;
  mimeType: string;
  altText?: string | null;
  caption?: string | null;
  userId: string;
};

export async function uploadPostAsset(input: UploadPostAssetInput): Promise<Asset> {
  const post = await postsRepo.findPostById(input.postId);
  if (!post) {
    throw new NotFoundError("Post not found");
  }

  const mimeType = assertAllowedUpload({
    mimeType: input.mimeType,
    originalFilename: input.originalFilename,
    fileSizeBytes: input.buffer.length,
    maxFileSizeBytes: readUploadMaxFileSizeBytes(),
  });

  const provider = getStorageProvider();
  const existingAssets = await repo.listAssetsByPostId(input.postId);
  const safeFilename = buildUniqueSafeFilename(
    input.originalFilename,
    existingAssets.map((asset) => asset.safeFilename)
  );
  const storageKey = buildPostAssetStorageKey(input.postId, `${randomUUID()}-${safeFilename}`);

  const uploaded = await provider.upload({
    storageKey,
    buffer: input.buffer,
    mimeType,
  });

  const hash = createHash("sha256").update(input.buffer).digest("hex");

  try {
    const asset = await createAssetMetadata({
      postId: input.postId,
      storageProvider: provider.name,
      ...await stillImage(input.buffer).catch(() => null),
    storageKey: uploaded.storageKey,
      publicUrl: buildAssetDeliveryUrl(uploaded.storageKey),
      originalFilename: input.originalFilename,
      safeFilename,
      mimeType,
      fileSizeBytes: input.buffer.length,
      altText: input.altText ?? null,
      caption: input.caption ?? null,
      hash,
      createdBy: input.userId,
    });
    await ensureVariants(provider, asset, input.buffer).catch(() => undefined);
    return asset;
  } catch (error) {
    await provider.delete(uploaded.storageKey).catch(() => undefined);
    throw error;
  }
}

export async function deletePostAsset(assetId: string, userId: string): Promise<void> {
  const asset = await getAssetById(assetId);
  const post = await checkInlineUsage(asset);
  await deleteAssetBinary(asset);

  if (post) {
    const updates: Partial<{ coverAssetId: null; ogAssetId: null; updatedBy: string }> = {
      updatedBy: userId,
    };
    if (post.coverAssetId === assetId) updates.coverAssetId = null;
    if (post.ogAssetId === assetId) updates.ogAssetId = null;

    if (updates.coverAssetId !== undefined || updates.ogAssetId !== undefined) {
      await postsRepo.updatePostById(post.id, updates);
    }
  }

  await repo.deleteAssetById(assetId);
}

async function setPostImage(
  postId: string,
  assetId: string | null,
  userId: string,
  field: "coverAssetId" | "ogAssetId"
): Promise<void> {
  if (assetId) await assertAssetBelongsToPost(assetId, postId);
  const post = await postsRepo.findPostById(postId);
  if (!post) throw new NotFoundError("Post not found");
  if (post.status === "published" || post.status === "scheduled") {
    const { requirePublicationImages } = await import("./publication-images");
    await requirePublicationImages({ ...post, [field]: assetId }, undefined, undefined, post);
  }
  const updated = await postsRepo.updatePostById(postId, {
    [field]: assetId,
    updatedBy: userId,
  }, post);
  if (!updated) throw new NotFoundError("Post not found or changed");
}

export function setPostCoverAsset(postId: string, assetId: string | null, userId: string) {
  return setPostImage(postId, assetId, userId, "coverAssetId");
}

export function setPostOgAsset(postId: string, assetId: string | null, userId: string) {
  return setPostImage(postId, assetId, userId, "ogAssetId");
}

export function getAssetStorageProvider(name: string): StorageProvider | undefined {
  if (storageProvider?.name === name) return storageProvider;
  if (name === "local") return createStorageProvider("local");
  if (name === "vercel-blob-private") return createBlobStorageProvider("private");
  if (name === "vercel-blob") return createBlobStorageProvider("public");
}

export async function getAssetDeliveryRecord(path: string[]) {
  const [namespace, postId] = path;
  const storageKey = path.join("/");
  assertSafeStorageKey(storageKey);
  const isPostKey = namespace === "posts" && path.length === 3
    && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(postId);
  if (isPostKey && process.env.READER_CATALOG === "true") {
    const { readSnapshot } = await import("@/modules/public/catalog");
    const snapshot = await readSnapshot();
    const data = snapshot?.data;
    const asset = data?.media.find(item => item.storageKey === storageKey && item.postId === postId);
    if (asset && isAllowedImageMimeType(asset.mimeType) &&
        (asset.storageProvider === "local" || asset.storageProvider === "vercel-blob-private") &&
        data?.cards.some(c => c.post.id === postId && c.post.coverAssetId === asset.id &&
          c.coverAsset?.postId === postId && c.coverAsset.id === asset.id &&
          c.coverAsset.publicUrl === "/api/assets/" + storageKey)) {
      return { asset, published: true, referenced: true };
    }
    if (snapshot && !asset) {
      const { referencedMedia } = await import("@/modules/public/media-index");
      const inline = await referencedMedia(snapshot,postId,storageKey);
      if (inline && isAllowedImageMimeType(inline.mimeType) &&
          (inline.storageProvider === "local" || inline.storageProvider === "vercel-blob-private")) {
        return {asset:inline,published:true,referenced:true};
      }
    }
  }
  const record = await repo.findAssetDeliveryRecord(storageKey, isPostKey ? postId : undefined);
  if (!record || !isAllowedImageMimeType(record.asset.mimeType)) return;
  if (record.asset.storageProvider === "local") return record;
  if (isPostKey && record.asset.storageProvider === "vercel-blob-private") return record;
}

export async function readAssetFile(asset: Pick<Asset, "storageProvider" | "storageKey">): Promise<Buffer | ReadableStream<Uint8Array>> {
  if (asset.storageProvider !== "local" && asset.storageProvider !== "vercel-blob-private") {
    throw new NotFoundError("Asset storage is unavailable through this route");
  }

  const provider = getAssetStorageProvider(asset.storageProvider);
  if (!provider?.read) {
    throw new NotFoundError("Asset storage provider unavailable");
  }
  return provider.read(asset.storageKey);
}

export function guessMimeTypeFromStorageKey(storageKey: string): string {
  const lower = storageKey.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}
