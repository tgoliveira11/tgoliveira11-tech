// Two processes, one disposable database and a real private local image.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import sharp from "sharp";
import { db,closeDb } from "../../src/db/get-db.ts";
import { catalogTransaction } from "../../src/modules/public/catalog-writer.ts";
import { readCatalog } from "../../src/modules/public/catalog.ts";
import { LocalStorageProvider } from "../../src/modules/assets/local-storage-provider.ts";

const url = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && url.hostname==="127.0.0.1" && url.pathname==="/site_audit_smoke");
assert.equal(process.env.READER_SETTINGS_STORE,"fixture");
assert.equal(process.env.READER_CATALOG,"true");
const slug = "2025-01-03-audit-smoke-three";
const ports = [3199,3200];
const paths = ["/llms-full.txt","/sitemap.xml","/llms.txt","/rss.xml","/","/blog","/blog?tag=audit-smoke","/blog?category=ai-engineering","/tags/audit-smoke","/categories/ai-engineering"];
async function check(visible) {
  for (const port of ports) {
    const page=await fetch("http://127.0.0.1:"+port+"/blog/"+slug);
    const html=await page.text();
    assert.equal(html.includes("Audit smoke three"),visible,"article withdrawal");
  }
  for (const port of ports) for (const path of paths) {
    const r=await fetch("http://127.0.0.1:"+port+path);
    assert.equal(r.status,200);
    assert.equal((await r.text()).includes("/blog/"+slug),visible,path);
  }
}
try {
  const [row] = await db.execute(sql`select id from posts where slug=${slug}`);
  const id=randomUUID();
  const key="posts/"+row.id+"/"+id+".png";
  const image=await sharp({create:{width:640,height:400,channels:3,background:"blue"}}).png().toBuffer();
  await new LocalStorageProvider().upload({storageKey:key,buffer:image,mimeType:"image/png"});
  await assert.rejects(db.execute(sql`update posts set title='blocked' where id=${row.id}`));
  await catalogTransaction(async tx=>{
    await tx.execute(sql`insert into assets(id,post_id,storage_provider,storage_key,public_url,original_filename,
      safe_filename,mime_type,file_size_bytes,created_by) values (${id},${row.id},'local',${key},
      ${"/api/assets/"+key},'test.png','test.png','image/png',${image.length},'00000000-0000-4000-8000-000000000001')`);
    await tx.execute(sql`update posts set cover_asset_id=${id} where id=${row.id}`);
  });
  assert.equal((await readCatalog()).media.length,1);
  const media="/api/media/v1/480/"+key;
  const imageUrl=(port,path)=>"http://127.0.0.1:"+port+path;
  const response=await fetch(imageUrl(3199,media));
  assert.equal(response.status,200);
  const etag=response.headers.get("etag");
  assert.ok(etag);
  const headers={"If-None-Match":etag};
  assert.equal((await fetch(imageUrl(3200,media),{headers})).status,304);
  await check(true);
  await assert.rejects(catalogTransaction(async tx=>{
    await tx.execute(sql`update posts set status='unpublished' where id=${row.id}`);
    throw Error("rollback");
  }),/rollback/);
  assert.equal(await readCatalog(),undefined);
  await check(true);
  await catalogTransaction(tx=>tx.execute(sql`update posts set status='unpublished' where id=${row.id}`));
  await check(false);
  for (const port of ports) for (const path of [media,"/api/assets/"+key]) {
    assert.equal((await fetch(imageUrl(port,path),{headers})).status,404);
  }
  await catalogTransaction(tx=>tx.execute(sql`update posts set status='published',published_at=now()+interval '1 day' where id=${row.id}`));
  assert.equal(await readCatalog(),undefined);
  await check(false);
  await catalogTransaction(tx=>tx.execute(sql`update posts set published_at='2025-01-03T00:00:00Z' where id=${row.id}`));
  await check(true);
  assert.equal((await readCatalog()).media.length,1);
  const inlineKey="posts/"+row.id+"/inline.png";
  const inlineUrl="/api/assets/"+inlineKey;
  await new LocalStorageProvider().upload({storageKey:inlineKey,buffer:image,mimeType:"image/png"});
  await catalogTransaction(async tx=>{
    await tx.execute(sql`insert into assets(id,post_id,storage_provider,storage_key,public_url,original_filename,
      safe_filename,mime_type,file_size_bytes,created_by) values (${randomUUID()},${row.id},'local',${inlineKey},
      ${inlineUrl},'inline.png','inline.png','image/png',${image.length},'00000000-0000-4000-8000-000000000001')`);
    await tx.execute(sql`update posts set content_html_cache=${'<img src="'+inlineUrl+'">'} where id=${row.id}`);
  });
  const variant="/api/media/v1/480/"+inlineKey;
  const before=await fetch(imageUrl(3199,variant));
  assert.equal(before.status,200);
  const validator=before.headers.get("etag");
  assert.ok(validator);
  await catalogTransaction(tx=>tx.execute(sql`update posts set content_html_cache=${'<div data-src="'+inlineUrl+'">Detached</div>'} where id=${row.id}`));
  for (const path of [variant,inlineUrl]) {
    const detached=await fetch(imageUrl(3200,path),{headers:{"If-None-Match":validator}});
    assert.equal(detached.status,404);
  }
  await catalogTransaction(tx=>tx.execute(sql`update posts set content_html_cache=null,
    content_markdown=${"![Inline]("+inlineUrl+")"} where id=${row.id}`));
  assert.equal((await fetch(imageUrl(3200,inlineUrl))).status,200);
  console.log("Guard, cover, ETag, rollback, withdrawal, future date and restoration passed");
} finally {await closeDb();}
