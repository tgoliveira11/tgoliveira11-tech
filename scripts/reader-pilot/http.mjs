import { strict as assert } from "node:assert";
import { load } from "cheerio";
import { createHash } from "node:crypto";

const routes = ["/", "/about", "/experience", "/projects", "/recruiters", "/resume",
  "/case-studies", "/portfolio", "/blog", "/blog/2025-01-03-audit-smoke-three",
  "/blog?tag=audit-smoke", "/tags", "/tags/audit-smoke", "/categories", "/categories/ai-engineering",
  "/search", "/search?q=observability", "/search?q=observabilit%C3%A9", "/search?q=engineering+teams",
  "/llms.txt", "/llms-full.txt", "/robots.txt", "/rss.xml", "/sitemap.xml",
  "/2025-01-03-audit-smoke-three", "/pilot-old", "/pilot-unknown", "/admin", "/api/mcp",
  "/blog?category=ai-engineering", "/profile.json", "/blog?page=2", "/tags/audit-smoke?page=2"];
const hash = s => createHash("sha256").update(s).digest("hex");
async function visit(port, path) {
  const origin = "http://127.0.0.1:" + port;
  const start = performance.now();
  const response = await fetch(origin + path, { redirect: "manual" });
  const body = await response.text();
  const ms = performance.now() - start;
  const type = response.headers.get("content-type")?.split(";")[0];
  const location = response.headers.get("location")?.replace(origin, "");
  const doc = load(body);
  const text = type === "text/html" ? JSON.stringify([
    doc("main").clone().find("script,style").remove().end().text().replace(/\s+/g, " ").trim(),
    doc("title").text(),
    doc("a,link[rel=canonical],img").map((_,e) => doc(e).attr("href") ?? doc(e).attr("src")).get(),
    doc('meta[property^="og:"],meta[name="description"]').map((_,e) => doc(e).attr("content")).get(),
    doc('script[type="application/ld+json"]').map((_,e) => doc(e).text()).get(),
  ]) : path === "/sitemap.xml" ? body.replace(/<loc>https?:\/\/[^/]+\/(?:blog|search|tags(?:\/[^<]+)?|categories(?:\/[^<]+)?)?<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g,
    (all, value) => Math.abs(Date.now() - Date.parse(value)) < 90_000 ? all.replace(value, "generated") : all) : body;
  return { status: response.status, type, location, digest: hash(text), ms };
}
const n = Number(process.argv[2] ?? 2);
const selected = process.argv.slice(3).map(Number);
assert.ok(selected.every(i => Number.isInteger(i) && routes[i]));
const timings = routes.map(() => [[], []]);
for (let i=0; i<n; i++) {
  for (const [index,path] of routes.entries()) {
    if (selected.length && !selected.includes(index)) continue;
    const pair = [];
    const first = (i + Number(selected.length > 0)) % 2;
    for (const side of [first,1-first]) {
      const {ms, ...observation} = await visit(side === 0 && process.env.PILOT_SHADOW === "true" ? 3201 : 3198+side,path);
      pair[side] = observation;
      timings[index][side].push(ms);
    }
    assert.ok(pair[0].status < 500, "baseline failure " + index);
    assert.deepEqual(pair[1],pair[0],"response mismatch " + index);
  }
}
for (const [index,times] of timings.entries()) {
  if (!times[0].length) continue;
  const quantiles = times.map(series => {
    series.sort((a,b)=>a-b);
    return [0.50,0.75,0.95].map(p=>Number(series[Math.ceil(n*p)-1].toFixed(2)));
  });
  console.log(JSON.stringify({index, n, quantiles}));
}
