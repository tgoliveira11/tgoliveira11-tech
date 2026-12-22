// Run serially against the same build with catalog disabled on 3198 and enabled on 3199.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";

const { chromium,webkit }=createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const comparePrefetch=process.env.PILOT_COMPARE_PREFETCH==="true";
const routes=["/","/blog","/blog?page=2","/blog?tag=audit-smoke","/blog?category=ai-engineering","/tags","/categories","/tags/audit-smoke","/tags/audit-smoke?page=2",
  "/categories/ai-engineering","/categories/ai-engineering?page=2"];
for (const [engine,width] of [[webkit,390],[chromium,1280]]) {
  const browser=await engine.launch(engine===chromium && process.env.PILOT_CHROME ?
    {executablePath:process.env.PILOT_CHROME} : {});
  try {
    for(const javaScriptEnabled of [false,true]) {
      const reference=[];
      let baselineReads;
      for(const port of [3198,3199]) {
        const origin="http://127.0.0.1:"+port;
        const log=process.argv[port-3196];
        const start=readFileSync(log,"utf8").length;
        const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<500,
          isMobile:width<500,javaScriptEnabled,serviceWorkers:"block"});
        await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
        await page.route(origin+"/_vercel/speed-insights/script.js",r=>r.fulfill({body:"",contentType:"application/javascript"}));
        const broken=[];
        page.on("response",r=>{if(r.status()>=400)broken.push(new URL(r.url()).pathname);});
        for (const [index,path] of routes.entries()) {
          assert.equal((await page.goto(origin+path)).status(),200);
          await page.locator("main h1").first().waitFor();
          await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
          await wait(500);
          const content=await page.locator("main").innerText();
          if(port===3198) reference.push(content);
          else assert.equal(content,reference[index],path);
        }
        await page.close();
        await wait(300);
        const events=readFileSync(log,"utf8").slice(start).split("\n").filter(l=>l.startsWith("PILOT "))
          .map(l=>JSON.parse(l.slice(6)));
        const sql=events.reduce((n,e)=>n+e.queries.length,0);
        const count = key => events.reduce((n,e)=>n+(e[key]??0),0);
        const settings=count("settingsReads");
        const catalog=count("catalogReads");
        const rsc=events.filter(e=>e.rsc).length;
        console.log(JSON.stringify({width,javaScriptEnabled,port,sql,settings,catalog,rsc}));
        if(comparePrefetch) {
          assert.ok(settings >= routes.length && catalog >= routes.length);
          if(port===3198) baselineReads=settings;
          else if(javaScriptEnabled) assert.ok(settings < baselineReads);
        }
        assert.ok(events.filter(e=>e.status===2 && !e.rsc && !e.prefetch).length>=routes.length);
        assert.deepEqual(broken,[]);
        if(port===3199 || comparePrefetch)assert.equal(sql,0);
        else assert.ok(sql>0);
      }
    }
  } finally {await browser.close();}
}
