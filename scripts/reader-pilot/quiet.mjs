// Use separate loopback processes. The timers below never contact the application or PostgreSQL.
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
const db = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && db.hostname === "127.0.0.1" && db.pathname === "/site_audit_smoke");
const {chromium} = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const minute = 60_000;
const events = [[],[]];
const children = [3201,3202].map((port,index) => {
  const child = spawn(process.execPath,["--import","./scripts/reader-pilot/observe.mjs",
    "node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],
    {env:{...process.env,PILOT_SAMPLE_RATE:"1"},stdio:["ignore","pipe","inherit"]});
  let partial = "";
  child.stdout.setEncoding("utf8");
  child.stdout.on("data",chunk=>{
    const lines = (partial+chunk).split("\n");
    partial = lines.pop();
    for(const line of lines) if(line.startsWith("PILOT ")) events[index].push(JSON.parse(line.slice(6)));
  });
  return child;
});
let browser;
try {
  await delay(2000);
  for(const child of children) assert.equal(child.exitCode,null);
  const start=Date.now();
  browser=await chromium.launch({executablePath:process.env.PILOT_CHROME});
  const context=await browser.newContext({serviceWorkers:"block"});
  const page=await context.newPage();
  const origin="http://127.0.0.1:3202";
  await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  assert.equal((await page.goto(origin+"/experience")).status(),200);
  const loaded=Date.now();
  await delay(15*minute);
  await (await context.newPage()).bringToFront();
  await delay(15*minute);
  await browser.close();
  await delay(Math.max(0,start+60*minute-Date.now()));
  for(const child of children) assert.equal(child.exitCode,null);
  const sql=rows=>rows.reduce((n,row)=>n+row.queries.length,0);
  assert.ok(events[1].some(row=>row.route==="/experience"));
  const idle=sql(events[0]);
  const late=sql(events[1].filter(row=>row.at>=loaded+minute));
  console.log({duration:Date.now()-start,idle,openTab:sql(events[1]),late});
  assert.equal(events[0].length,0);
  assert.equal(late,0);
} finally {
  for(const child of children) child.kill();
  await browser?.close();
}
