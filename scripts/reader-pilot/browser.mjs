// Run with Playwright installed outside the application. Only loopback requests are permitted.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
const { chromium, webkit } = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const rounds = Number(process.argv[2] ?? 3);
const hash = x => createHash("sha256").update(x).digest("hex");
for (const [device, engine, width] of [["mobile", webkit, 390], ["desktop", chromium, 1280]]) {
  if (process.env.PILOT_DEVICE && process.env.PILOT_DEVICE !== device) continue;
  const startRound = Number(process.env.PILOT_START ?? (device === "mobile" ? process.env.PILOT_MOBILE_START : 0) ?? 0);
  const launch = () => engine.launch(engine === chromium && process.env.PILOT_CHROME ?
    { executablePath: process.env.PILOT_CHROME } : {});
  let browser = await launch();
  try {
    for (let round=startRound;round<rounds;round++) {
      if (round > startRound && (round-startRound)%15===0) {
        await browser.close();
        browser = await launch();
      }
      for (const port of round % 2 ? [3199,3198] : [3198,3199]) {
        const origin = "http://127.0.0.1:" + port;
        const p = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500,
          hasTouch: width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
        try {
          p.setDefaultTimeout(10000);
          await p.route("**/*", r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
          await p.route(origin+"/_vercel/speed-insights/script.js", r=>r.fulfill({status:200,contentType:"application/javascript",body:""}));
          await p.addInitScript(() => {
            window.paint = { lcp: null, cls: PerformanceObserver.supportedEntryTypes.includes("layout-shift") ? 0 : null };
            const types = PerformanceObserver.supportedEntryTypes;
            if (types.includes("largest-contentful-paint")) new PerformanceObserver(list => {
              window.paint.lcp = list.getEntries().at(-1).startTime;
            }).observe({type:"largest-contentful-paint", buffered:true});
            if (types.includes("layout-shift")) new PerformanceObserver(list => {
              window.paint.cls ??= 0;
              for (const e of list.getEntries()) if (!e.hadRecentInput) window.paint.cls += e.value;
            }).observe({type:"layout-shift", buffered:true});
          });
          const start = Date.now();
          let prefetch = 0, images = 0;
          p.on("request", r => {
            if (r.headers()["next-router-prefetch"]) prefetch++;
            if (r.resourceType()==="image") images++;
          });
          const visit = async (path, key) => {
            const before = performance.now();
            const res = await p.goto(origin+path);
            assert.equal(res.status(), 200);
            await p.evaluate(()=>document.fonts.ready);
            const ms = performance.now()-before;
            await p.waitForTimeout(round===0 ? 950 : 200);
            const stats = await p.evaluate(()=>({ ...window.paint, overflow: document.documentElement.scrollWidth>innerWidth }));
            assert.ok(!stats.overflow, key);
            let screenshot, tree;
            if (round===0) {
              const shot=await p.screenshot({animations:"disabled"});
              screenshot=hash(shot);
              if (process.env.PILOT_SHOTS) writeFileSync(process.env.PILOT_SHOTS+"/"+device+"-"+port+"-"+key+".png",shot);
              tree=hash(await p.locator("main").ariaSnapshot());
            }
            console.log(JSON.stringify({device,port,round,key,ms,...stats,screenshot,tree}));
          };
          await visit("/", "home");
          const target=p.locator('main a[href="/experience"]').first();
          await target.focus();
          const nav=performance.now();
          await p.keyboard.press("Enter");
          await p.waitForURL(origin+"/experience");
          await p.locator("main h1").waitFor();
          const navigation=performance.now()-nav;
          await p.goBack();
          await p.waitForURL(origin+"/");
          if (round===0 || process.env.PILOT_EXTENDED) {
            for (const page of ["experience","projects","resume","recruiters","blog","tags"]) await visit("/"+page,page);
          }
          let topic;
          if (process.env.PILOT_EXTENDED) {
            const link = p.locator('main a[href="/tags/audit-smoke"]').first();
            const begin = performance.now();
            if (width < 500) await link.tap();
            else await link.click();
            await p.waitForURL(origin+"/tags/audit-smoke");
            await p.locator("main article").first().waitFor();
            topic = performance.now()-begin;
          }
          await visit("/search", "search");
          const box=p.locator("main input[type=search]").first();
          await box.fill("observability");
          const enter=performance.now();
          await box.press("Enter");
          await p.waitForURL(/search\?q=/);
          await p.locator("main article").first().waitFor();
          const search=performance.now()-enter;
          await p.goBack();
          await p.waitForURL(origin+"/search");
          await p.goForward();
          await p.waitForURL(/search\?q=/);
          console.log(JSON.stringify({device,port,round,key:"actions",start,end:Date.now(),prefetch,images,navigation,search,topic}));
        } finally { await p.close(); }
      }
    }
  } finally { await browser.close(); }
}
