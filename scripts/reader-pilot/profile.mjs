// Check the entire professional journey, including speculative work, in a fresh context.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const {chromium,webkit}=createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const [baseLog,pilotLog]=process.argv.slice(2);
for (const [engine,width] of [[webkit,390],[chromium,1280]]) {
  const browser=await engine.launch(engine===chromium && process.env.PILOT_CHROME ?
    {executablePath:process.env.PILOT_CHROME} : {});
  try {
    for (const [port,log] of [[3198,baseLog],[3199,pilotLog]]) {
      const origin="http://127.0.0.1:"+port;
      const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<500,
        isMobile:width<500,serviceWorkers:"block"});
      await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
      await page.route(origin+"/_vercel/speed-insights/script.js", r=>r.fulfill({status:200,contentType:"application/javascript",body:""}));
      const offset=readFileSync(log,"utf8").length;
      for (const path of ["/experience","/projects","/recruiters","/resume","/portfolio"]) {
        assert.equal((await page.goto(origin+path)).status(),200);
        await page.locator("main h1").first().waitFor();
        await page.waitForTimeout(1000);
        await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
        await page.waitForTimeout(800);
      }
      await page.close();
      await new Promise(resolve=>setTimeout(resolve,300));
      const events=readFileSync(log,"utf8").slice(offset).split("\n")
        .filter(line=>line.startsWith("PILOT ")).map(line=>JSON.parse(line.slice(6)));
      assert.ok(events.filter(e=>e.status===2 && !e.prefetch && !e.rsc && e.route!=="/legacy-or-other").length>=5);
      const counts={};
      for(const event of events) {
        if(event.queries.length) counts[event.route]=(counts[event.route]??0)+event.queries.length;
      }
      console.log(JSON.stringify({width,port,counts}));
      if(port===3199) assert.deepEqual(counts,{});
      else assert.ok(Object.keys(counts).length);
    }
  } finally { await browser.close(); }
}
