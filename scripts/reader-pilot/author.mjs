// Requires a fresh disposable site_audit_smoke server with console email and no existing admin.
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import postgres from "postgres";
const url = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && url.hostname === "127.0.0.1" && url.pathname === "/site_audit_smoke");
const sql = postgres(url.href,{max:1});
const {chromium} = createRequire(import.meta.url)(process.env.PILOT_PLAYWRIGHT ?? "playwright");
const browser = await chromium.launch({executablePath:process.env.PILOT_CHROME});
const base = "http://127.0.0.1:3199";
const email = "pilotadmin@example.com";
const password = randomBytes(16).toString("hex")+"Az2!";
const slug = "pilot-browser-article";
try {
  const p = await browser.newPage({serviceWorkers:"block"});
  p.setDefaultTimeout(6000);
  p.on("dialog",d=>d.accept());
  await p.route("**/*",r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  assert.equal((await sql`select 1 from users where email=${email}`).length,0);
  await p.goto(base+"/register");
  await p.waitForTimeout(500);
  await p.locator("input[type=email]").fill(email);
  await p.locator("input[type=password]").fill(password);
  await p.locator("form button[type=submit]").first().click();
  await p.waitForTimeout(1700);
  await p.goto(base+"/admin");
  const newPost=p.getByRole("button",{name:"New Post",exact:true}).first();
  await newPost.waitFor();
  let speculative=0;
  p.on("request",r=>{
    if (new URL(r.url()).pathname.startsWith("/admin") && r.headers()["next-router-prefetch"]) speculative++;
  });
  await p.locator('a[href="/admin/posts"]:visible').first().hover();
  await p.waitForTimeout(1000);
  assert.equal(speculative,0);
  await newPost.click();
  await p.waitForURL("**/edit");
  const id=new URL(p.url()).pathname.split("/").at(-2);
  const fill=(name,value)=>p.locator('[name="'+name+'"]:visible').first().fill(value);
  const button=name=>p.getByRole("button",{name,exact:true}).first().click();
  async function verify(status, path, title) {
    const start=Date.now();
    while (true) {
      const [row]=await sql`select status,slug,title from posts where id=${id}`;
      if (row.status===status && row.slug===path && row.title===title) break;
      assert.ok(Date.now()-start<4500,status);
      await p.waitForTimeout(100);
    }
    for(const port of [3199,3200]) {
      const r=await fetch("http://127.0.0.1:"+port+"/blog/"+path);
      assert.equal(r.status,status==="published"?200:404);
      assert.equal((await r.text()).includes(title),status==="published");
    }
    assert.ok(Date.now()-start<5000);
    console.log(status,Date.now()-start);
    await p.waitForTimeout(500);
  }
  await fill("title","Browser fixture");
  await fill("slug",slug);
  await fill("excerpt","Synthetic article");
  await fill("contentMarkdown","Sample **content** for the isolated reader pilot.");
  await button("Save draft");
  await verify("draft",slug,"Browser fixture");
  await fill("scheduledAt",new Date(Date.now()+86400000).toISOString().slice(0,16));
  await button("Schedule post");
  await verify("scheduled",slug,"Browser fixture");
  const publish=()=>p.locator('button[value=publish]').click();
  await publish();
  await verify("published",slug,"Browser fixture");
  await fill("title","Browser revision");
  await fill("slug",slug+"-edited");
  await button("Save changes");
  await verify("published",slug+"-edited","Browser revision");
  await button("Unpublish");
  await verify("unpublished",slug+"-edited","Browser revision");
  await publish();
  await verify("published",slug+"-edited","Browser revision");
  await button("Unpublish");
  await verify("unpublished",slug+"-edited","Browser revision");
  await p.goto(base+"/blog");
  await p.locator('header a[href="/admin"]').first().waitFor();
  const anon = await browser.newPage();
  await anon.route("**/*",r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  await anon.goto(base+"/blog");
  assert.equal(await anon.locator('header a[href="/admin"]').count(),0);
  for (const path of ["/experience","/resume","/projects","/experience"]) {
    for (const [page,admin] of [[anon,false],[p,true]]) {
      await page.goto(base+path);
      await page.locator("main h1").first().waitFor();
      assert.equal((await page.locator('header a[href="/admin"]').count())>0,admin);
    }
  }
  console.log("Separate sessions and admin hover passed");
} finally {
  await browser.close();
  await sql.end();
}
