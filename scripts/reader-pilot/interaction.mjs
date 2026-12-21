// Separate browser input dispatch from driver actionability checks and URL observation.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, webkit } = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const rounds=Number(process.env.PILOT_ROUNDS ?? 120);
for (const [device,engine,width] of [["mobile",webkit,390],["desktop",chromium,1280]]) {
  const browser=await engine.launch(engine===chromium?{executablePath:process.env.PILOT_CHROME}:{});
  try {
    const runs=[[],[]];
    for (let i=0;i<rounds;i++) {
      for (const side of [i%2,1-i%2]) {
        const origin="http://127.0.0.1:"+(3198+side);
        const page=await browser.newPage({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500,
          serviceWorkers:"block",reducedMotion:"reduce"});
        try {
          await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
          await page.route(origin+"/_vercel/speed-insights/script.js",r=>r.fulfill({status:200,contentType:"application/javascript",body:""}));
          assert.equal((await page.goto(origin+"/tags")).status(),200);
          await page.evaluate(()=>document.fonts.ready);
          await page.waitForTimeout(200);
          await page.evaluate(()=>{
            window.addEventListener("click",()=>{
              const start=performance.now();
              const observer=new MutationObserver(()=>{
                if (document.querySelector("main article")) {
                  observer.disconnect();
                  window.tagElapsed=performance.now()-start;
                }
              });
              observer.observe(document.body,{subtree:true,childList:true});
            },{once:true,capture:true});
          });
          const target=page.locator('main a[href="/tags/audit-smoke"]').first();
          const start=performance.now();
          if (width<500) await target.tap();
          else await target.click();
          await page.waitForURL(origin+"/tags/audit-smoke");
          await page.locator("main article").first().waitFor();
          const driver=performance.now()-start;
          const browserTime=await page.evaluate(()=>window.tagElapsed);
          assert.ok(Number.isFinite(browserTime));
          runs[side].push({driver,browserTime});
        } finally { await page.close(); }
      }
    }
    for (const metric of ["driver","browserTime"]) {
      const [before,after]=runs.map(rows=>{
        const values=rows.map(row=>row[metric]).sort((a,b)=>a-b);
        return [.75,.95].map(p=>Number(values[Math.ceil(rounds*p)-1].toFixed(2)));
      });
      console.log(JSON.stringify({device,metric,rounds,before,after,hold:after[1]>1.05*before[1]}));
    }
  } finally { await browser.close(); }
}
