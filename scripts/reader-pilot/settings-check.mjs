// Exercise the actual writer, guard and two separately running candidate processes.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { load } from "cheerio";
import { fixtureFile, readRevision } from "../../src/modules/public/settings-revision.ts";
import { localPublisher, publish } from "./settings-writer.mjs";

const namespace = process.env.READER_SETTINGS_NAMESPACE;
const path = fixtureFile(namespace);
const store = localPublisher(namespace);
const sql = postgres(process.env.DATABASE_URL, {max:4});
async function verify(origin) {
  for (const port of [3199,3200]) {
    const local = "http://127.0.0.1:"+port;
    const response = await fetch(local+"/robots.txt",{redirect:"error"});
    assert.equal(response.status,200);
    assert.ok((await response.text()).includes("Sitemap: "+origin+"/sitemap.xml"));
    const html = await fetch(local+"/experience",{redirect:"error"});
    const page = load(await html.text());
    assert.equal(page('link[rel="canonical"]').attr("href"),origin+"/experience");
    if (process.env.READER_EDITORIAL_SETTINGS === "true") {
      const blog = await fetch(local+"/blog",{redirect:"error"});
      assert.equal(blog.status,200);
      assert.equal(load(await blog.text())('link[rel="canonical"]').attr("href"),origin+"/blog");
    }
    const profile = await fetch(local+"/profile.json",{redirect:"error"});
    assert.equal(profile.status,200);
    const etag = profile.headers.get("etag");
    assert.ok(etag);
    const recheck = await fetch(local+"/profile.json",{headers:{"if-none-match":etag}});
    assert.equal(recheck.status,304);
  }
}
const canon = "https://www.tgoliveira11.tech";
const a = "https://one.example";
const b = "https://two.example";
const update = baseUrl => publish(sql,namespace,store,{baseUrl});
try {
  await verify(canon);
  await assert.rejects(sql`update blog_settings set value='invalid' where key='baseUrl'`,/coordinated/);
  await assert.rejects(sql`truncate blog_settings`,/coordinated/);
  await assert.rejects(publish(sql,namespace,store,{uploadMaxFileSize:"123"}));
  await assert.rejects(publish(sql,randomUUID(),store),/Namespace mismatch/);
  await assert.rejects(publish(sql,namespace,{...store,objectUrl:"file:///wrong"}),/Store binding/);
  await update(a);
  await verify(a);
  await writeFile(path,"invalid");
  await verify(a);
  await assert.rejects(publish(sql,namespace,{
    ...store, async fence(body) { await store.fence(body); throw Error("rollback"); },
  },{baseUrl:b}),/rollback/);
  await verify(a);
  await assert.rejects(publish(sql,namespace,{
    ...store, async promote() { throw Error("lost event"); },
  },{baseUrl:b}),/lost event/);
  await verify(b);
  await Promise.all([update(a),update(b)]);
  const [row] = await sql`select value from blog_settings where key='baseUrl'`;
  assert.equal(readRevision(await readFile(path,"utf8"),namespace).get("baseUrl"),row.value);
  await verify(row.value);
  await assert.rejects(store.promote("stale","old-fence"),/Superseded/);
  await verify(row.value);
  console.log("Guard, concurrent updates, rollback, missing promotion, corruption and replay passed.");
} finally {
  await update("https://tgoliveira11.tech");
  await verify(canon);
  await sql.end();
}
