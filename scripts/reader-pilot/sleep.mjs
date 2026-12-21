// A sleeping endpoint accepts no work until the first TCP connection.
// Delay that connection locally. This does not measure provider start latency.
import { createServer, connect } from "node:net";
import { once } from "node:events";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { createRequire } from "node:module";

const db = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && db.hostname === "127.0.0.1" && db.pathname === "/site_audit_smoke");
const {chromium}=createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const port=Number(db.port || 5432);
const sockets=new Set();
let ready=0,connections=0;
const relay=createServer(async client=>{
  connections++;
  if (!ready) ready=Date.now()+750;
  function track(socket) {
    sockets.add(socket);
    socket.on("error",()=>socket.destroy());
    socket.on("close",()=>sockets.delete(socket));
  }
  track(client);
  await wait(Math.max(0,ready-Date.now()));
  if (client.destroyed) return;
  const upstream=connect(port,"127.0.0.1");
  track(upstream);
  upstream.once("close",()=>client.destroy());
  client.once("close",()=>upstream.destroy());
  client.pipe(upstream).pipe(client);
});
relay.listen(0,"127.0.0.1");
await once(relay,"listening");
db.port=String(relay.address().port);
const origin="http://127.0.0.1:3207";
const app=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3207"],{
  stdio:"ignore",env:{...process.env,DATABASE_URL:db.href,APP_BASE_URL:origin,NEXTAUTH_URL:origin,NEXTAUTH_SECRET:randomUUID()},
});
let browser;
try {
  await wait(2000);
  assert.equal(app.exitCode,null);
  browser=await chromium.launch({executablePath:process.env.PILOT_CHROME});
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await page.route(origin+"/_vercel/speed-insights/script.js",r=>r.fulfill({body:"",contentType:"application/javascript"}));
  for(const path of ["/experience","/projects","/recruiters","/resume","/portfolio","/contact","/skills","/products","/open-source","/mcp/postforge-publisher"]) {
    assert.equal((await page.goto(origin+path)).status(),200);
    await page.locator("main h1").first().waitFor();
    await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    await wait(800);
    assert.equal(connections,0,path);
  }
  for(const path of ["/robots.txt","/profile.json","/resume/pdf"]) {
    const response=await fetch(origin+path,{redirect:"error"});
    assert.equal(response.status,200);
    assert.ok((await response.arrayBuffer()).byteLength>0);
    assert.equal(connections,0,path);
  }
  console.log("Independent journey and documents opened zero SQL connections");
  const catalog = process.env.READER_CATALOG === "true";
  if (catalog) {
    let covers = 0;
    const errors = [];
    page.on("response", r => {
      if (new URL(r.url()).pathname.startsWith("/api/media/")) {
        covers++;
        if (!r.ok() && r.status() !== 304) errors.push(r.status());
      }
    });
    for(const path of ["/","/blog","/blog?page=2","/tags","/categories","/tags/audit-smoke","/tags/audit-smoke?page=2",
      "/categories/ai-engineering","/categories/ai-engineering?page=2"]) {
      assert.equal((await page.goto(origin+path)).status(),200);
      await page.locator("main h1").first().waitFor();
      await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
      await wait(800);
      console.log(path, connections, covers);
      assert.equal(connections,0,path);
    }
    assert.ok(covers>0);
    assert.deepEqual(errors,[]);
  }
  for(const path of catalog ? ["/blog/2025-01-03-audit-smoke-three"] : ["/","/blog","/tags/audit-smoke"]) {
    const start=performance.now();
    const response=await fetch(origin+path,{redirect:"error"});
    assert.equal(response.status,200);
    assert.match(await response.text(),/Audit smoke three/i);
    assert.ok(connections>0);
    console.log(path,Math.round(performance.now()-start),connections);
  }
} finally {
  await browser?.close();
  app.kill();
  relay.close();
  for(const socket of sockets) socket.destroy();
}
