import { discoverySnapshot } from "./catalog-request";
import { gzipSync, gunzipSync } from "node:zlib";
import { readPrimary } from "./catalog-read";
import { cache, cacheSignal } from "react";
import { createHash } from "node:crypto";
import { z } from "zod";
import { buildPaginatedResult, normalizePage } from "@/lib/pagination";
import { catalogBinding, readObject, limit } from "./catalog-store";
import { canonicalizeCategorySlug, canonicalizeTagSlug } from "./editorial-taxonomy";

const dated = z.object({
  id: z.string(), slug: z.string(), name: z.string(),
  createdAt: z.coerce.date(), updatedAt: z.coerce.date(),
}).strict();
const category = dated.extend({ description: z.string().nullable() });
const cover = z.object({
  id: z.string().uuid(), postId: z.string().uuid(), publicUrl: z.string(),
  altText: z.string().nullable(), width: z.number().nullable(), height: z.number().nullable(),
}).strict();
const card = z.object({
  post: z.object({
    id: z.string().uuid(), title: z.string(), slug: z.string(), excerpt: z.string().nullable(),
    publishedAt: z.coerce.date(), updatedAt: z.coerce.date(), featured: z.boolean(), pinned: z.boolean(),
    categoryId: z.string().nullable(), coverAssetId: z.string().nullable(), readingTimeMinutes: z.number().nullable(),
  }).strict(),
  tags: z.array(dated), category, coverAsset: cover.nullable(),
}).strict();
export const media = z.object({
  id: z.string().uuid(), postId: z.string().uuid(), storageKey: z.string(), storageProvider: z.string(),
  mimeType: z.string(), hash: z.string().nullable(),
}).strict();
export const catalogSchema = z.object({
  cards: z.array(card).max(1000),
  tags: z.array(dated.extend({ postCount: z.number() })),
  categories: z.array(category.extend({ postCount: z.number() })),
  media: z.array(media),
}).strict();
const envelope = z.object({
  schema: z.literal(1), namespace: z.string().uuid(), generation: z.string().uuid(),
  state: z.literal("ready"), payload: z.string(), digest: z.string(),
}).strict();

export function digest(payload: string) {
  return createHash("sha256").update(payload).digest("hex");
}

export function encodeCatalog(raw: string) {
  if (Buffer.byteLength(raw) > limit) throw Error("Oversized catalog");
  return "gz1:" + gzipSync(raw).toString("base64");
}

export function parseSnapshot(body: string, namespace: string) {
  if (Buffer.byteLength(body) > limit) return;
  if (body.startsWith("gz1:")) {
    body = gunzipSync(Buffer.from(body.slice(4), "base64"), { maxOutputLength: limit }).toString("utf8");
  }
  const record = envelope.parse(JSON.parse(body));
  if (namespace !== record.namespace || record.digest !== digest(record.payload)) return;
  const data = catalogSchema.parse(JSON.parse(record.payload));
  if (data.cards.some(c => c.post.publishedAt.getTime() > Date.now())) return;
  return { generation: record.generation, data };
}

export function parseCatalog(body: string, namespace: string) {
  return parseSnapshot(body, namespace)?.data;
}

// Coalesce only within the current render. Every new request checks the origin.
const loadSnapshot = cache(async (caller?: AbortSignal) => {
  const retry = process.env.READER_CATALOG_RETRY === "true";
  const signal = caller ?? (retry ? cacheSignal() as AbortSignal | null : null) ?? undefined;
  signal?.throwIfAborted();
  try {
    const reads = process.env.READER_CATALOG_READS;
    if (reads !== "true" && (reads !== undefined || process.env.VERCEL_ENV === "production")) return;
    const target = catalogBinding();
    if (!target) return;
    const body = retry && target.url && reads === "true"
      ? await readPrimary(target, signal)
      : (await readObject(target)).body;
    signal?.throwIfAborted();
    return parseSnapshot(body, target.namespace);
  } catch {
    signal?.throwIfAborted();
    return;
  }
});

export function readSnapshot(signal?: AbortSignal) {
  return discoverySnapshot(loadSnapshot, signal);
}

export async function readCatalog(signal?: AbortSignal) {
  return (await readSnapshot(signal))?.data;
}

function paginate(rows: z.infer<typeof card>[], page: number, pageSize: number) {
  const index = Math.min(normalizePage(page), Math.max(1, Math.ceil(rows.length / pageSize)));
  return buildPaginatedResult(rows.slice((index - 1) * pageSize, index * pageSize),
    { page: index, pageSize, totalItems: rows.length });
}

export async function projected<T>(parts: readonly unknown[], live: () => Promise<T>): Promise<T> {
  const [name, slug, options] = parts;
  if (process.env.READER_CATALOG !== "true") return live();
  const data = await readCatalog();
  if (!data) return live();
  if (name === "listPublicTags") return data.tags as T;
  if (name === "listPublicCategories") return data.categories as T;
  if (name === "home") return data.cards as T;
  if (name === "blog") {
    // The catalog is already in public SQL order. Home sorts a separate copy.
    if (typeof slug !== "number" || typeof options !== "number" || !Number.isSafeInteger(options) || options <= 0) return live();
    return paginate(data.cards, slug, options) as T;
  }
  if (typeof slug !== "string") return live();
  const { page = 1, pageSize } = (options ?? {}) as { page?: number; pageSize?: number };
  if (!pageSize) return live();
  const byTag = name === "listPublishedPostBundlesByTagSlug";
  const tag = byTag && data.tags.find(t => t.slug === canonicalizeTagSlug(slug));
  const category = !byTag && data.categories.find(c => c.slug === canonicalizeCategorySlug(slug));
  if (!tag && !category) return null as T;
  const rows = data.cards.filter(c => tag ? c.tags.some(t => t.slug === tag.slug)
    : category && c.category.slug === category.slug);
  const result = paginate(rows, page, pageSize);
  return (tag ? { tag, result } : { category, result }) as T;
}
