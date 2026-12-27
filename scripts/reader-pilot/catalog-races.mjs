import { insertRedirect, deleteRedirectById } from "../../src/modules/redirects/redirects.repository.ts";
// Run only after catalog-check on the synthetic fixture.
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";
import { closeDb } from "../../src/db/get-db.ts";
import { catalogTransaction } from "../../src/modules/public/catalog-writer.ts";
import { readCatalog } from "../../src/modules/public/catalog.ts";
import { catalogBinding, readObject, replaceObject } from "../../src/modules/public/catalog-store.ts";

const url = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && url.hostname==="127.0.0.1" && url.pathname==="/site_audit_smoke");
assert.equal(process.env.READER_SETTINGS_STORE,"fixture");
assert.equal(process.env.READER_CATALOG,"true");
const target=catalogBinding();
const paths=["/","/blog","/blog?tag=audit-smoke","/blog?category=ai-engineering","/tags/audit-smoke","/categories/ai-engineering"];
const slug="2025-01-03-audit-smoke-three";
async function verify(path,expected,status=200) {
  for (const port of [3199,3200]) {
    const response=await fetch("http://127.0.0.1:"+port+path,{redirect:"manual"});
    assert.equal(response.status,status,path);
    if(expected) assert.ok((await response.text()).includes(expected),path);
  }
}
try {
  await verify("/absent-fixture",null,404);
  const redirect=await insertRedirect({sourcePath:"/absent-fixture",targetPath:"/blog",statusCode:308});
  for(const port of [3199,3200]) {
    const response=await fetch("http://127.0.0.1:"+port+"/absent-fixture",{redirect:"manual"});
    assert.equal(response.status,308);
    assert.equal(new URL(response.headers.get("location"),response.url).pathname,"/blog");
  }
  assert.ok(await deleteRedirectById(redirect.id));
  await verify("/absent-fixture",null,404);
  // Negative publication evidence must not hide a redirect on the same slug.
  const path = "/blog/catalog-lifecycle";
  const alias = await insertRedirect({sourcePath:path,targetPath:"/blog",statusCode:308});
  await verify(path,null,308);
  assert.ok(await deleteRedirectById(alias.id));
  await verify(path,null,404);
  await catalogTransaction(tx=>tx.execute(sql`insert into posts
    (title,slug,content_markdown,status,category_id,published_at,created_by,updated_by)
    select 'Lifecycle proof','catalog-lifecycle','Fixture body','published',
      category_id,now()-interval '1 day',created_by,updated_by from posts where slug=${slug}`));
  await verify(path,"Lifecycle proof",200);
  await catalogTransaction(tx=>tx.execute(sql`delete from posts where slug='catalog-lifecycle'`));
  await verify(path,null,404);
  const old=await readObject(target);
  const edit=title=>catalogTransaction(tx=>tx.execute(sql`update posts set title=${title} where slug=${slug}`));
  await Promise.all([edit("Audit smoke A"),edit("Audit smoke B")]);
  const title=(await readCatalog()).cards.find(c=>c.post.slug===slug).post.title;
  assert.ok(["Audit smoke A","Audit smoke B"].includes(title));
  for(const path of paths) await verify(path,title);
  await assert.rejects(replaceObject(target,old.body,old.etag),/Superseded/);
  await catalogTransaction(tx=>tx.execute(sql`update tags set name='Moved',slug='moved' where slug='audit-smoke'`));
  await verify("/tags/audit-smoke",null,404);
  await verify("/tags/moved",title);
  await catalogTransaction(tx=>tx.execute(sql`update tags set name='audit-smoke',slug='audit-smoke' where slug='moved'`));
  await edit("Audit smoke three");
  await catalogTransaction(tx=>tx.execute(sql`update posts set category_id=null where slug=${slug}`));
  await verify("/categories/software-solution-architecture","Audit smoke three");
  await catalogTransaction(tx=>tx.execute(sql`update posts set category_id='00000000-0000-4000-8000-000000000002' where slug=${slug}`));
  await verify("/categories/ai-engineering","Audit smoke three");
  console.log("Concurrent edits, stale promotion, tag rename and category move passed");
} finally { await closeDb(); }
