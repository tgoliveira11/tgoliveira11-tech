// Run from an isolated candidate production build. Disconnect only this child's local relay.
import assert from "node:assert/strict";
import { createServer, connect } from "node:net";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

const db = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && db.hostname === "127.0.0.1" && db.pathname === "/site_audit_smoke");
const port = Number(db.port || 5432);
const live = new Set();
let offline = false;
const relay = createServer(client => {
  if (offline) return client.destroy();
  const upstream = connect(port,"127.0.0.1");
  for (const socket of [client,upstream]) {
    live.add(socket);
    socket.on("error",()=>socket.destroy());
    socket.on("close",()=>{
      live.delete(socket);
      client.destroy();
      upstream.destroy();
    });
  }
  client.pipe(upstream).pipe(client);
});
relay.listen(0,"127.0.0.1");
await once(relay,"listening");
db.port = String(relay.address().port);
const base = "http://127.0.0.1:3204";
const app = spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3204"],{
  stdio:"ignore",
  env:{...process.env, DATABASE_URL:db.href, APP_BASE_URL:base, NEXTAUTH_URL:base, NEXTAUTH_SECRET:randomUUID()},
});
async function request(path) {
  const start=performance.now();
  const response=await fetch(base+path,{signal:AbortSignal.timeout(Number(process.env.PILOT_OUTAGE_TIMEOUT_MS ?? 15000)),redirect:"manual"});
  const body=await response.text();
  console.log(offline?"offline":"online",path,response.status,Math.round(performance.now()-start));
  return {status:response.status,body};
}
try {
  for(let i=0;i<50;i++){
    assert.equal(app.exitCode,null);
    if(await request("/experience").catch(()=>null)) break;
    await wait(200);
  }
  const mutable=["/","/blog","/blog/2025-01-03-audit-smoke-three","/llms-full.txt","/rss.xml"];
  const visible=/Audit smoke three/i;
  for(const path of mutable) assert.match((await request(path)).body,visible);
  assert.ok(live.size>0);
  offline=true;
  for(const socket of live) socket.destroy();
  await wait(200);
  for(const path of ["/experience","/projects","/portfolio","/recruiters","/resume","/robots.txt"])
    assert.equal((await request(path)).status,200);
  async function verifyUnavailable(path) {
    const r=await request(path);
    assert.doesNotMatch(r.body,visible);
    assert.ok(r.status>=500 || r.body.includes("NEXT_HTTP_ERROR") || r.body.includes("digest"));
  }
  if(process.env.PILOT_OUTAGE_BATCH==="true") {
    await Promise.all(mutable.map(verifyUnavailable));
  } else {
    for (const path of mutable) await verifyUnavailable(path);
  }
  offline=false;
  for(const path of mutable) assert.match((await request(path)).body,visible);
} finally {
  app.kill();
  relay.close();
  for(const socket of live) socket.destroy();
}
