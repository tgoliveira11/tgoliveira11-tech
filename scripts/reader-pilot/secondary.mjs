// Compare two copies of the same build, changing only READER_SECONDARY_PREFETCH.
// Use an emulated slow connection for the tap, including the preceding viewport exposure.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
const {chromium} = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const rounds=Number(process.env.PILOT_ROUNDS ?? 30);
const logs=process.argv.slice(2);
const browser=await chromium.launch({executablePath:process.env.PILOT_CHROME});
const scenarios=[
  ["neighbor","/blog/2025-01-03-audit-smoke-three",'nav[aria-label="Post navigation"] a'],
  ["back","/blog/2025-01-03-audit-smoke-three",'article a[href="/blog"]'],
  ["listing","/search",'main a[href="/blog"]'],
];
try {
  for(const [name,path,selector] of scenarios) {
    const rows=[[],[]];
    for (let i=0;i<rounds;i++) {
      for (const index of [i%2,1-i%2]) {
        const origin="http://127.0.0.1:"+(3205+index);
        const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,
          hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
        page.setDefaultTimeout(10000);
        await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
        await page.route(origin+"/_vercel/speed-insights/script.js",r=>r.fulfill({body:"",contentType:"application/javascript"}));
        const cdp=await page.context().newCDPSession(page);
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:150,
          downloadThroughput:200000,uploadThroughput:95000,connectionType:"cellular3g"});
        const log=logs[index];
        const offset=readFileSync(log,"utf8").length;
        assert.equal((await page.goto(origin+path)).status(),200);
        const link=page.locator(selector).first();
        await link.scrollIntoViewIfNeeded();
        await delay(900);
        const dest=await link.getAttribute("href");
        const events=readFileSync(log,"utf8").slice(offset).split("\n")
          .filter(l=>l.startsWith("PILOT ")).map(l=>JSON.parse(l.slice(6)));
        const speculative=events.filter(e=>e.prefetch).reduce((n,e)=>n+e.queries.length,0);
        const now=performance.now();
        await link.tap();
        await page.waitForURL(origin+dest);
        await page.locator("main h1").waitFor();
        rows[index].push({ms:performance.now()-now,speculative});
        await page.close();
      }
    }
    const [before,after]=rows.map(side=>{
      const sorted=side.map(r=>r.ms).sort((a,b)=>a-b);
      return {n:side.length,sql:side.reduce((n,r)=>n+r.speculative,0),
        p50:sorted[Math.ceil(rounds*.5)-1],p95:sorted[Math.ceil(rounds*.95)-1]};
    });
    console.log(JSON.stringify({name,before,after,hold:after.p95>before.p95*1.05}));
  }
} finally { await browser.close(); }
