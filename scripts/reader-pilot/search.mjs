// Verify progressive enhancement, superseded navigation and browser history.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, webkit } = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const origin="http://127.0.0.1:3199";
for (const engine of [webkit,chromium]) {
  const browser=await engine.launch(engine===chromium?{executablePath:process.env.PILOT_CHROME}:{});
  try {
    for (const javaScriptEnabled of [false,true]) {
      const page=await browser.newPage({javaScriptEnabled,serviceWorkers:"block"});
      let sessions=0;
      await page.route("**/*",async r=>{
        const url=new URL(r.request().url());
        if (url.origin!==origin) return r.abort();
        if (url.pathname==="/api/auth/session") sessions++;
        if (url.pathname==="/_vercel/speed-insights/script.js") return r.fulfill({body:"",contentType:"application/javascript"});
        if (url.searchParams.get("q")==="nomatchfixture") await new Promise(resolve=>setTimeout(resolve,600));
        return r.continue();
      });
      await page.goto(origin+"/search");
      const input=page.locator("main input[type=search]").first();
      await page.waitForTimeout(400);
      if(javaScriptEnabled) {
        await input.fill("nomatchfixture");
        await Promise.all([page.waitForRequest(r=>new URL(r.url()).searchParams.get("q")==="nomatchfixture"),input.press("Enter")]);
      }
      await input.fill("observability");
      await input.press("Enter");
      await page.waitForURL(origin+"/search?q=observability");
      await page.locator("main article").first().waitFor();
      await page.waitForTimeout(750);
      assert.equal(new URL(page.url()).searchParams.get("q"),"observability");
      assert.equal(await page.locator("main article").count(),2);
      await page.goBack();
      await page.waitForURL(origin+"/search");
      await page.goForward();
      await page.waitForURL(origin+"/search?q=observability");
      await page.locator("main article").first().waitFor();
      assert.equal(sessions,0);
      console.log(engine.name(),javaScriptEnabled?"enhanced":"native","passed");
      await page.close();
    }
  } finally { await browser.close(); }
}
