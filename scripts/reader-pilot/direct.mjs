// Isolate one direct route at a time and release the context after each sample.
// The extended journey remains the primary test for history, RSC and prefetch.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, webkit } = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const [device, ...keys] = process.argv.slice(2);
const rounds = Number(process.env.PILOT_ROUNDS ?? 120);
const mobile = device === "mobile";
assert.ok(["mobile","desktop"].includes(device) && keys.length && Number.isInteger(rounds) && rounds>=20);
const browser = await (mobile ? webkit : chromium).launch(mobile ? {} : {executablePath:process.env.PILOT_CHROME});
try {
  for (const key of keys) {
    assert.ok(["home","experience","projects","resume","recruiters","blog","tags","search"].includes(key));
    const times = [[],[]];
    const servers = [[],[]];
    for (let i=0;i<rounds;i++) {
      for (const side of [i%2,1-i%2]) {
        const origin="http://127.0.0.1:"+(3198+side);
        const page=await browser.newPage({viewport:{width:mobile?390:1280,height:844},isMobile:mobile,
          hasTouch:mobile,serviceWorkers:"block",reducedMotion:"reduce"});
        try {
          await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
          await page.route(origin+"/_vercel/speed-insights/script.js", r=>r.fulfill({status:200,contentType:"application/javascript",body:""}));
          const start=performance.now();
          const response=await page.goto(origin+"/"+(key==="home"?"":key));
          assert.equal(response.status(),200);
          await page.evaluate(()=>document.fonts.ready);
          times[side].push(performance.now()-start);
          servers[side].push(await page.evaluate(()=>performance.getEntriesByType("navigation")[0].responseStart));
        } finally { await page.close(); }
      }
    }
    const percentiles=a=>{
      a.sort((x,y)=>x-y);
      return [.75,.95].map(q=>Number(a[Math.ceil(q*rounds)-1].toFixed(2)));
    };
    const [before,after]=times.map(percentiles);
    console.log(JSON.stringify({device,key,rounds,before,after,ttfb:servers.map(percentiles),hold:after[1]>before[1]*1.05}));
  }
} finally { await browser.close(); }
