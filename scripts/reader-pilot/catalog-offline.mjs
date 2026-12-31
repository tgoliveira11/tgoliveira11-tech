// Refuse every database connection and fail even if the application hides an error.
import assert from "node:assert/strict";
import { createServer } from "node:net";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { readCatalog } from "../../src/modules/public/catalog.ts";

const url = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && url.hostname==="127.0.0.1" && url.pathname==="/site_audit_smoke");
assert.equal(process.env.READER_SETTINGS_STORE,"fixture");
const data=await readCatalog();
assert.equal(data.media.length,1);
const inlineKey="posts/"+data.media[0].postId+"/inline.png";
const inlineUrl="/api/assets/"+inlineKey;
// Do not populate derived objects from a visitor before checking cold reads.
const article="/blog/"+data.cards[0].post.slug;
let attempts=0;
const trap=createServer(socket=>{ attempts++; socket.destroy(); });
trap.listen(0,"127.0.0.1");
await once(trap,"listening");
url.port=String(trap.address().port);
const origin="http://127.0.0.1:3209";
const app=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3209"],{
  env:{...process.env,DATABASE_URL:url.href,APP_BASE_URL:origin,NEXTAUTH_URL:origin},stdio:["ignore","pipe","inherit"],
});
try {
  let output="";
  app.stdout.setEncoding("utf8");
  app.stdout.on("data",chunk=>{output=(output+chunk).slice(-4096);});
  for(let n=0;n<80 && !output.includes("Ready in");n++) {
    assert.equal(app.exitCode,null);
    await wait(250);
  }
  assert.match(output,/Ready in/);
  for (const probe of ["/privacy","/terms","/not-a-real-page","/.env","/.env.local","/.git/config","/wp-includes/js/json2.js"]) {
    const response=await fetch(origin+probe,{redirect:"manual"});
    assert.equal(response.status,404,probe);
    assert.equal(attempts,0,probe);
  }
  for (const method of ["GET", "HEAD"]) {
    for (const [path, status] of [
      ["/", 200], ["/tags/audit-smoke", 200], ["/categories/ai-engineering", 200],
      ["/consulting", 200], ["/consulting/cloud-migration", 200], ["/sitemaps/services.xml", 200], ["/sitemaps/articles.xml", 200],
      ["/sitemaps/topics.xml", 200], ["/sitemaps/unknown.xml", 404],
      [article, 200], ["/blog/missing-article", 404],
      ["/blog/software-solution-system-architecture", 308],
    ]) {
      const response = await fetch(origin + path, {method, redirect:"manual"});
      await response.arrayBuffer();
      assert.equal(response.status, status, method + " " + path);
      assert.equal(attempts, 0, path);
    }
  }
  const key=data.media[0].storageKey;
  for(const path of [inlineUrl,"/api/media/v1/480/"+inlineKey,article,"/llms.txt","/llms-full.txt","/sitemap.xml","/rss.xml","/search","/","/blog","/blog?page=2","/blog?tag=audit-smoke","/blog?category=ai-engineering","/tags","/categories","/tags/audit-smoke","/tags/audit-smoke?page=2",
    "/categories/ai-engineering","/categories/ai-engineering?page=2","/api/assets/"+key,
    ...[480,768,1200].map(width=>"/api/media/v1/"+width+"/"+key)]) {
    const response=await fetch(origin+path,{redirect:"error",signal:AbortSignal.timeout(8000)});
    assert.equal(response.status,200,path);
    if (path.startsWith("/api/")) {
      assert.ok(response.headers.get("content-type").startsWith("image/"));
      assert.ok((await response.arrayBuffer()).byteLength);
    } else {
      const body=await response.text();
      assert.ok(body.includes(data.cards[0].post.slug) || body.includes("audit-smoke") || body.includes("ai-engineering"),path);
    }
    assert.equal(attempts,0,path);
  }
  if (process.env.PF_VIEWER_TEST === "1") {
    const { checkViewer } = await import("../../e2e/article-image-viewer.mjs");
    await checkViewer(origin, process.env.PF_VIEWER_BASELINE === "1");
    assert.equal(attempts, 0, "Image viewer attempted a database connection");
  }
  console.log("Public documents and six image responses, zero database connection attempts");
} finally {
  app.kill();
  trap.close();
}
