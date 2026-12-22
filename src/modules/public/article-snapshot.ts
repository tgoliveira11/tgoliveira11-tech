import { cache } from "react";
import { gunzipSync } from "node:zlib";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { assets } from "@/modules/assets/assets.schema";
import { db } from "@/db/get-db";
import { posts } from "@/modules/posts/posts.schema";
import { publishedPostFilter } from "@/modules/posts/posts.repository";
import { catalogBinding, readObject, replaceObject, limit } from "./catalog-store";
import { digest, encodeCatalog, parseSnapshot, readSnapshot } from "./catalog";

type Snapshot = NonNullable<Awaited<ReturnType<typeof readSnapshot>>>;
const text = z.string().nullable();
const articles = z.array(z.object({
  id: z.string().uuid(), slug: z.string(), updatedAt: z.coerce.date(),
  images: z.array(z.object({
    id:z.string().uuid(), publicUrl:z.string(), width:z.number().nullable(), height:z.number().nullable(),
  }).strict()).default([]),
  contentMarkdown: z.string(), canonicalUrl: text, seoTitle: text, seoDescription: text,
  ogTitle: text, ogDescription: text, ogAssetId: z.string().uuid().nullable(),
}).strict()).max(1000);
type Rows = z.infer<typeof articles>;

function matches(rows: Rows, snapshot: Snapshot) {
  const byId = new Map(rows.map(row => [row.id, row]));
  return rows.length === snapshot.data.cards.length && snapshot.data.cards.every(({post}) => {
    const row = byId.get(post.id);
    return row?.slug === post.slug && row.updatedAt.getTime() === post.updatedAt.getTime();
  });
}

export function decodeArticles(body: string, snapshot: Snapshot, namespace: string) {
  if (!body.startsWith("gz1:") || Buffer.byteLength(body) > limit) return;
  const raw = gunzipSync(Buffer.from(body.slice(4), "base64"), {maxOutputLength:limit});
  const record = JSON.parse(raw.toString("utf8"));
  if (record.namespace !== namespace || record.generation !== snapshot.generation ||
      record.digest !== digest(record.payload)) return;
  const rows = articles.parse(JSON.parse(record.payload));
  if (matches(rows, snapshot)) return rows;
}

// This single replaceable object never authorizes reads. Every request first
// checks the uncached publication fence, including on a warm process.
async function load(snapshot: Snapshot) {
  const target = catalogBinding();
  if (!target) return;
  const side = target.file ? {...target, file:target.file + ".articles"} :
    {...target, url:target.url.replace("/reader-catalog/", "/reader-articles/")};
  if (target.url && side.url === target.url) return;
  const { namespace } = target;
  const existing = await readObject(side).catch(() => undefined);
  if (existing) {
    const rows = decodeArticles(existing.body, snapshot, namespace);
    if (rows) return rows;
  }
  const rows = articles.parse(await db.select({
    id: posts.id, slug: posts.slug, updatedAt: posts.updatedAt,
    contentMarkdown: posts.contentMarkdown, canonicalUrl: posts.canonicalUrl,
    seoTitle: posts.seoTitle, seoDescription: posts.seoDescription,
    ogTitle: posts.ogTitle, ogDescription: posts.ogDescription, ogAssetId: posts.ogAssetId,
  }).from(posts).where(publishedPostFilter()).limit(1001));
  if (!matches(rows, snapshot)) return;
  const byId = new Map(rows.map(row => [row.id,row]));
  const images = await db.select({
    id:assets.id, postId:assets.postId, publicUrl:assets.publicUrl, width:assets.width, height:assets.height,
  }).from(assets).innerJoin(posts,eq(posts.id,assets.postId)).where(publishedPostFilter()).limit(5001);
  if (images.length > 5000) return;
  for (const {postId, ...image} of images) {
    const row = byId.get(postId);
    if (row && image.publicUrl.startsWith("/api/assets/posts/" + postId + "/") &&
        (row.ogAssetId === image.id || row.contentMarkdown.includes(image.publicUrl))) row.images.push(image);
  }
  const payload = JSON.stringify(rows);
  const body = encodeCatalog(JSON.stringify({namespace,generation:snapshot.generation,payload,digest:digest(payload)}));
  const latest = parseSnapshot((await readObject(target)).body, namespace);
  if (latest?.generation !== snapshot.generation) return;
  if (existing || side.file) await replaceObject(side, body);
  else {
    const { put } = await import("@vercel/blob");
    const { privateCredentials } = await import("./settings-store");
    await put(new URL(side.url).pathname.slice(1), body, {
      ...privateCredentials(), access:"private", addRandomSuffix:false, allowOverwrite:false,
      abortSignal:AbortSignal.timeout(2500),
    });
  }
  return rows;
}

const building = new Map<string, Promise<Rows | undefined>>();
export const articleRows = cache(async (snapshot: Snapshot) => {
  if (process.env.READER_ARTICLES === "off") return;

  const key = snapshot.generation;
  const pending = building.get(key);
  if (pending) return pending;
  const task = load(snapshot).catch(() => undefined).finally(() => building.delete(key));
  building.set(key, task);
  return task;
});

export async function articlePage(slug: string) {
  const snapshot = await readSnapshot();
  if (!snapshot || process.env.READER_ARTICLES === "off") return;
  const cards = snapshot.data.cards;
  const index = cards.findIndex(card => card.post.slug === slug);
  if (index < 0) return;
  const card = cards[index];
  const row = (await articleRows(snapshot))?.find(item => item.id === card.post.id);
  if (!row) return;
  const tags = new Set(card.tags.map(t => t.slug));
  const related = cards.filter(c => c !== card && (card.category.slug === "career-reflections" ||
    c.category.slug !== "career-reflections")).map(c => ({
      card:c, score:(c.category.slug === card.category.slug ? 100 : 0) +
        10 * new Set(c.tags.filter(t => tags.has(t.slug)).map(t => t.slug)).size,
    })).sort((a,b) => b.score-a.score).slice(0,3).map(item => item.card);
  const { images, ...detail } = row;
  return {
    images,
    bundle:{...card,post:{...card.post,...detail,contentHtmlCache:null},
      socialAsset:images.find(image => image.id === row.ogAssetId)},
    neighbors:{previous:cards[index-1]?.post ?? null,next:cards[index+1]?.post ?? null},
    related,
  };
}
