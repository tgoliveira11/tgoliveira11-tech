import { randomUUID } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { db, publisherDb } from "@/db/get-db";
import { assets } from "@/modules/assets/assets.schema";
import { posts } from "@/modules/posts/posts.schema";
import { catalogBinding, replaceObject } from "./catalog-store";
import { parseSnapshot, catalogSchema, digest, encodeCatalog } from "./catalog";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
async function lock(tx: Tx) {
  await tx.execute(sql`select pg_advisory_xact_lock(13744683)`);
}

async function generate() {
  if (process.env.READER_BATCH !== "true") throw Error("Card projection required");
  const repo = await import("./public-posts.repository");
  const [future] = await db.select({ id: posts.id }).from(posts)
    .where(and(eq(posts.status, "published"), gt(posts.publishedAt, new Date()))).limit(1);
  // A future public timestamp may become eligible without another write.
  if (future) return;
  const cards = await repo.listPublishedPostBundles({ limit: 1001 });
  if (cards.length > 1000) return;
  const media = await db.select({
    id: assets.id, postId: assets.postId, storageKey: assets.storageKey,
    storageProvider: assets.storageProvider, mimeType: assets.mimeType, hash: assets.hash,
  }).from(assets).innerJoin(posts, and(eq(posts.id, assets.postId), eq(posts.coverAssetId, assets.id)))
    .where(sql`not exists (select 1 from assets other where other.storage_key = ${assets.storageKey}
      and other.id <> ${assets.id})`);
  const covers = new Map(cards.map(c => [c.post.id, c.coverAsset]));
  const data = catalogSchema.parse({
    cards, tags: await repo.listPublicTags(), categories: await repo.listPublicCategories(),
    media: media.filter(m => {
      const cover = covers.get(m.postId);
      return cover?.id === m.id && cover.publicUrl === "/api/assets/" + m.storageKey &&
        m.storageKey.startsWith("posts/" + m.postId + "/");
    }),
  });
  return JSON.stringify(data);
}

export async function catalogTransaction<T>(write: (tx: Tx) => Promise<T>): Promise<T> {
  if (process.env.READER_CATALOG !== "true") return db.transaction(write);
  const target = catalogBinding();
  if (!target) throw Error("Missing catalog binding");
  const binding = target.url || target.file;
  const generation = randomUUID();
  const header = { schema: 1, namespace: target.namespace, generation };
  const writer = publisherDb();
  const { result, fence } = await writer.transaction(async tx => {
    await lock(tx);
    const [guard] = await tx.execute(sql`
      select count(*)::int as n from pg_trigger where tgname='catalog_guard' and tgenabled='A'
      and tgfoid='reader_pilot.require_fence()'::regprocedure
      and tgrelid in ('public.posts'::regclass,'public.tags'::regclass,'public.categories'::regclass,
        'public.post_tags'::regclass,'public.assets'::regclass)`);
    if (guard.n !== 5) throw Error("Missing catalog guards");
    const [current] = await tx.execute(sql`select binding from reader_pilot.catalog`);
    if (current ? current.binding !== binding : !target.file) throw Error("Catalog binding mismatch");
    const fence = await replaceObject(target, JSON.stringify({ ...header, state: "pending" }));
    if (!target.file) {
      await tx.execute(sql`update reader_pilot.catalog set generation=${generation},writer=pg_current_xact_id()
        where binding=${binding}`);
    } else await tx.execute(sql`insert into reader_pilot.catalog(binding,generation,writer)
      values (${binding},${generation},pg_current_xact_id()) on conflict(singleton)
      do update set generation=excluded.generation, writer=excluded.writer`);
    return { result: await write(tx), fence };
  });
  // Failure after commit must leave readers on SQL, never retry the mutation.
  try {
    const payload = await generate();
    const ready = payload && await writer.transaction(async tx => {
      await lock(tx);
      const [latest] = await tx.execute(sql`select generation from reader_pilot.catalog`);
      if (latest.generation === generation) {
        const body = JSON.stringify({ ...header, state: "ready", payload, digest: digest(payload) });
        await replaceObject(target, target.file ? body : encodeCatalog(body), fence);
        return body;
      }
    });
    // Prepare companions on the existing write path. Each builder rechecks
    // the generation before saving. A failed projection cannot undo a commit.
    if (ready && process.env.READER_CATALOG_READS === "true") {
      const snapshot = parseSnapshot(ready, target.namespace);
      if (snapshot) await Promise.allSettled([
        process.env.READER_ARTICLES !== "off" &&
          import("./article-snapshot").then(m => m.articleRows(snapshot)),
        process.env.READER_REDIRECT_INDEX !== "off" &&
          import("../redirects/redirect-index").then(m => m.loadIndex(generation)),
        process.env.READER_INLINE_MEDIA !== "off" &&
          import("./media-index").then(m => m.prepareMediaIndex(snapshot)),
      ]);
    }
  } catch {
    console.warn("Catalog refresh failed. Live reads remain enabled.");
  }
  return result;
}

export function catalogWrite<T>(write: (client: Pick<Tx,"insert"|"update"|"delete"|"select">) => Promise<T>) {
  return process.env.READER_CATALOG === "true" ? catalogTransaction(write) : write(db);
}
