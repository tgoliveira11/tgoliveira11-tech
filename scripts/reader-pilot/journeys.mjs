// Run serially against fresh, otherwise idle loopback builds. No connection to hosted systems.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { model } from "./windows.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const browser = await chromium.launch({executablePath:process.env.PILOT_CHROME});
const [reference,candidate] = process.argv.slice(2);
const article = "/blog/2025-01-03-audit-smoke-three";
const flows = {
  recruiter:["/","/experience","/projects","/recruiters","/resume"],
  institutional:["/experience","/projects","/recruiters","/resume","/portfolio"],
  reader:[article,"/tags/audit-smoke","/categories/ai-engineering","/categories/ai-engineering?page=2","/search"],
  permanent:["/robots.txt","/profile.json"],
  discovery:["/rss.xml","/sitemap.xml","/llms.txt","/llms-full.txt"],
};
try {
  for (const [port,log] of [[3198,reference],[3199,candidate]]) {
    const origin = "http://127.0.0.1:"+port;
    for (const [flow,paths] of Object.entries(flows)) {
      for (const javaScriptEnabled of [false,true]) {
        const bot = ["permanent","discovery"].includes(flow);
        const page = await browser.newPage({javaScriptEnabled,serviceWorkers:"block",
          ...(bot ? {userAgent:javaScriptEnabled?"Googlebot":"Twitterbot"} : {})});
        page.setDefaultTimeout(8000);
        await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
        await page.route(origin+"/_vercel/speed-insights/script.js",r=>r.fulfill({body:"",contentType:"application/javascript"}));
        let images=0,broken=0;
        page.on("response",r=>{
          if (r.request().resourceType()==="image") {
            images++;
            if (!r.ok() && r.status()!==304) broken++;
          }
        });
        for (const pass of ["fresh","repeat"]) {
          const offset=readFileSync(log,"utf8").length;
          images=broken=0;
          for (const [index,path] of paths.entries()) {
            const link=page.locator('a[href="'+path+'"]:visible').first();
            if (index && !bot && await link.count()) {
              await link.hover();
              await link.focus();
              await page.keyboard.press("Enter");
              await page.waitForURL(origin+path);
            } else {
              assert.equal((await page.goto(origin+path)).status(),200);
            }
            if (bot) continue;
            await page.locator("main h1").first().waitFor();
            await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
            await delay(550);
            if (path.endsWith("?page=2")) assert.equal(await page.locator("main article").count(),1);
            if (path==="/search") {
              const field=page.locator("main input[type=search]").first();
              await field.fill("observability");
              await field.press("Enter");
              await page.waitForURL(origin+"/search?q=observability");
              await page.locator("main article").first().waitFor();
              assert.equal(await page.locator("main article").count(),2);
              await page.goBack();
              await page.waitForURL(origin+"/search");
              await page.goForward();
              await page.waitForURL(origin+"/search?q=observability");
            }
          }
          await delay(450);
          assert.equal(broken,0);
          const events=readFileSync(log,"utf8").slice(offset).split("\n")
            .filter(line=>line.startsWith("PILOT ")).map(line=>JSON.parse(line.slice(6)));
          assert.ok(events.some(e=>e.status===2));
          const {sql,bytes,windows,activeMs,byTime,byBytes,matrix}=model(events,300);
          console.log(JSON.stringify({flow,port,javaScriptEnabled,pass,images,sql,bytes,windows,activeMs,byTime,byBytes,matrix}));
          if (port===3199 && process.env.READER_EDITORIAL_SETTINGS==="true") {
            assert.ok(!matrix.some(row=>row.op==="select:blog_settings"),flow);
          }
          if (port===3199 && ["institutional","permanent"].includes(flow)) assert.equal(sql,0);
        }
        await page.close();
      }
    }
  }
} finally { await browser.close(); }
