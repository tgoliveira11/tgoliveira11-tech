// Intentionally omit application invalidation to simulate an external import or failed hook.
import assert from "node:assert/strict";
import postgres from "postgres";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

const url = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && url.hostname === "127.0.0.1" && url.pathname === "/site_audit_smoke");
const sql = postgres(url.href, { max: 1 });
const id = randomUUID();
const original = "pilot-" + id;
const renamed = original + "-new";
const ports = [3199,3200];
const paths = ["/", "/blog", "/tags/audit-smoke", "/categories/ai-engineering",
  "/rss.xml", "/llms.txt", "/llms-full.txt", "/sitemap.xml"];
const epoch = async () => (await sql`select revision from reader_pilot.epoch`)[0].revision;
async function read(port, path, status = 200, headers = {}) {
  const r = await fetch("http://127.0.0.1:" + port + path, {redirect:"manual", headers});
  const body = await r.text();
  assert.equal(r.status, status, path);
  return body;
}
async function check(slug, visible, label) {
  const start = performance.now();
  await Promise.all(ports.map(async port => {
    for (const path of paths) {
      const body = await read(port,path);
      assert.equal(body.includes("/blog/" + slug),visible,label + " " + path);
      if (slug === renamed) assert.ok(!body.includes("/blog/" + original + '"'));
    }
    for (const headers of [{},{cookie:"pilot=fixture"}]) {
      const body = await read(port,"/blog/"+slug,visible ? 200 : 404,headers);
      assert.equal(body.includes("Revision fixture"),visible);
    }
  }));
  const elapsed = Math.ceil(performance.now()-start);
  assert.ok(elapsed <= 5000);
  console.log(label,elapsed);
}
try {
  await epoch();
  await sql.begin(async tx => {
    await tx`insert into posts(id,title,slug,excerpt,content_markdown,status,category_id,created_by,updated_by)
      select ${id},'Revision fixture',${original},'Synthetic','Test body','draft',category_id,created_by,updated_by
      from posts where slug='2025-01-01-audit-smoke-one'`;
    await tx`insert into post_tags(post_id,tag_id) select ${id},id from tags where slug='audit-smoke'`;
  });
  await check(original,false,"draft");
  await sql`update posts set status='published',published_at=now()+interval '3 seconds' where id=${id}`;
  await check(original,false,"future");
  await wait(3050);
  await check(original,true,"due");
  const before = await epoch();
  await assert.rejects(sql.begin(async tx => {
    await tx`update posts set status='unpublished' where id=${id}`;
    throw new Error("abort fixture");
  }),/abort fixture/);
  assert.equal(await epoch(),before);
  await check(original,true,"rollback");
  await sql`update posts set title='Revision fixture edited',slug=${renamed} where id=${id}`;
  await check(renamed,true,"rename");
  for (const port of ports) {
    await read(port,"/blog/"+original,404);
    assert.ok((await read(port,"/blog/"+renamed)).includes("Revision fixture edited"));
  }
  await sql`update posts set status='unpublished' where id=${id}`;
  await check(renamed,false,"withdraw");
  await sql`update posts set status='published' where id=${id}`;
  await Promise.all(Array.from({length:20},async () => {
    assert.ok((await read(3199,"/blog")).includes(renamed));
  }));
  await check(renamed,true,"restore");
} finally {
  await sql`delete from posts where id=${id}`;
  await sql.end();
}
