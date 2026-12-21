import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { measure } from "./observe.mjs";
import postgres from "postgres";
import { closeDb } from "../../src/db/get-db.ts";
import * as repo from "../../src/modules/public/public-posts.repository.ts";
import { invalidateReaderCache } from "../../src/modules/public/reader-cache.ts";

assert.equal(new URL(process.env.DATABASE_URL).pathname, "/reader_pilot");
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const batch = process.env.READER_BATCH === "true";
const feeds = process.env.READER_FEEDS === "true";
const hash = x => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const run = async (name, size, work) => {
  invalidateReaderCache();
  const { result, ...metrics } = await measure(work);
  const items = result.items ?? result;
  assert.equal(items.length, size);
  assert.equal(new Set(items.map(x => x.post.id)).size, size);
  for (const { post, category, tags, coverAsset } of items) {
    assert.equal(category.slug, "ai-engineering");
    assert.deepEqual(tags.map(t => t.slug), ["audit-smoke"]);
    if (name === "full") assert.equal(post.contentMarkdown.length, 8192);
    if (!["full", "rss"].includes(name)) assert.equal(coverAsset.postId, post.id);
  }
  const digest = hash(items.map(({post, category, tags, coverAsset}) =>
    [post.slug, post.excerpt, post.title, post.publishedAt, category.slug, tags.map(t => t.slug),
      name === "full" ? post.contentMarkdown : name === "rss" ? null : coverAsset.publicUrl]));
  console.log(JSON.stringify({ name, size, batch, feeds, digest, ...metrics }));
  assert.ok(metrics.queries >= 1);
  const feed = ["rss", "full"].includes(name);
  if (feed ? feeds : batch) {
    assert.equal(metrics.queries, feed ? 3 : name === "search" ? (size <= 50 ? 1 : 4) : 4);
    if (name !== "full") assert.ok(!("contentMarkdown" in items[0].post));
    assert.ok(!("contentHtmlCache" in items[0].post));
  }
};
try {
  const [count] = await sql`select count(*)::int n from posts`;
  if (!count.n) {
    await sql.begin(async tx => {
      await tx`insert into users (id,email,auth_provider) values ('00000000-0000-4000-8000-000000000001','pilot@example.test','credentials')`;
      await tx`insert into categories (name,slug) values ('AI Engineering','ai-engineering')`;
      await tx`insert into tags (name,slug) values ('audit-smoke','audit-smoke')`;
      await tx`insert into posts (title,slug,excerpt,content_markdown,content_html_cache,status,category_id,published_at,created_by,updated_by,public_order)
       select 'Article '||i,'pilot-'||i,'Observability',repeat('example ',1024),repeat('example ',1024),'published',c.id,
       '2025-01-01'::timestamptz + i * interval '1 minute',u.id,u.id,i
       from generate_series(1,200) i cross join categories c cross join users u`;
      await tx`insert into post_tags (post_id,tag_id) select p.id,t.id from posts p cross join tags t`;
      await tx`insert into assets (post_id,storage_provider,storage_key,public_url,original_filename,safe_filename,mime_type,file_size_bytes,created_by)
        select id,'local',slug,'/fixture/'||slug,'cover.png','cover.png','image/png',64,created_by from posts`;
      await tx`update posts set cover_asset_id=a.id from assets a where a.post_id=posts.id`;
    });
  } else assert.equal(count.n,200);
  await Promise.all(Array.from({length:5}, () => repo.countPublishedPosts()));
  for (const n of [1, 10, 50, 200]) {
    await run("cards", n, () => repo.listPublishedPostBundles({limit:n}));
    await run("search", n, () => repo.searchPublishedPostBundles("observability", {page:1,pageSize:n}));
    await run("rss", n, () => repo.listPublishedPostsForFeed(n,"index"));
    await run("full", n, () => repo.listPublishedPostsForFeed(n,"full"));
  }
  // Joining tags must never shrink the page, inflate totals or duplicate results.
  const [extra] = await sql`insert into tags(name,slug) values ('second','second') returning id`;
  try {
    await sql`insert into post_tags(post_id,tag_id) select id,${extra.id} from posts where slug='pilot-200'`;
    invalidateReaderCache();
    const first = await repo.searchPublishedPostBundles("observability", { page: 1, pageSize: 2 });
    assert.equal(first.totalItems, 200);
    assert.deepEqual(first.items.map(x=>x.post.slug), ["pilot-200","pilot-199"]);
    assert.deepEqual(first.items[0].tags.map(x=>x.slug), ["audit-smoke","second"]);
    assert.equal(first.items[1].tags.length, 1);
  } finally {
    await sql`delete from post_tags where tag_id=${extra.id}`;
    await sql`delete from tags where id=${extra.id}`;
    invalidateReaderCache();
  }
  const last = await repo.searchPublishedPostBundles("observability", { page: 1000, pageSize: 12 });
  assert.equal(last.totalItems, 200);
  assert.equal(last.page, 17);
  assert.equal(last.items.length, 8);
  assert.equal((await repo.searchPublishedPostBundles("nosuchfixture")).totalItems, 0);
} finally {
  await closeDb();
  await sql.end();
}
