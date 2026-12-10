import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixture = JSON.parse(readFileSync(path.join(root, "scripts/fixtures/professional-http-smoke.json"), "utf8"));
const base = process.argv[2] ?? "http://127.0.0.1:3011";
const baseUrl = new URL(base);
assert(fixture.allowedHosts.includes(baseUrl.hostname), `Refusing non-local host ${baseUrl.hostname}`);

const { load } = createRequire(path.join(root, "package.json"))("cheerio");
const forbidden = new RegExp(fixture.forbiddenPattern, "i");
const html = {};
const titles = new Set();

for (const route of fixture.htmlPages) {
  const response = await fetch(baseUrl.origin + route, {
    headers: { "User-Agent": "Googlebot" },
    redirect: "manual",
  });
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  const document = load(await response.text());
  const canonical = document('link[rel="canonical"]').attr("href");
  assert(canonical, route);
  assert.equal(new URL(canonical).pathname, route === "/" ? "/" : route);
  assert(!/noindex/i.test(document('meta[name="robots"]').attr("content") ?? ""), route);
  const title = document("title").text();
  assert(title && !titles.has(title), route);
  titles.add(title);
  for (const script of document('script[type="application/ld+json"]').toArray()) {
    JSON.parse(document(script).text());
  }
  document("script,style").remove();
  assert(document("h1").text().length > 3, route);
  assert.doesNotMatch(document("main").text(), forbidden, route);
  html[route] = document;
  console.log(route, "200", canonical);
}

const profileResponse = await fetch(baseUrl.origin + fixture.profilePath, { redirect: "manual" });
assert.equal(profileResponse.status, 200);
assert.match(profileResponse.headers.get("content-type") ?? "", /application\/json/);
const profile = await profileResponse.json();
assert.match(profile.schemaVersion, /^1\./);
assert.equal(profile.experience.length, fixture.experienceCount);
assert.doesNotMatch(JSON.stringify(profile), forbidden);
for (const { title, organization, start } of profile.experience) {
  assert(html["/experience"]("main").text().includes(title), title);
  assert(html["/resume"]("main").text().includes(organization), organization);
  assert(html["/experience"](`time[datetime="${start}"]`).length, start);
}
console.log(fixture.profilePath, "200", profile.experience.length, "roles");

for (const route of fixture.textRoutes) {
  const response = await fetch(baseUrl.origin + route, { redirect: "manual" });
  assert.equal(response.status, 200, route);
  const body = await response.text();
  if (route === "/robots.txt") assert.match(body, /Disallow: \/admin/);
  if (route.includes("llms")) {
    for (const page of [...fixture.htmlPages.slice(1), fixture.profilePath]) {
      assert(body.includes(page), `${route} missing ${page}`);
    }
  }
  if (route === "/sitemap.xml") {
    const xml = load(body, { xmlMode: true });
    const paths = xml("loc").map((_, item) => new URL(xml(item).text()).pathname).get();
    for (const page of fixture.htmlPages) {
      assert.equal(paths.filter((entry) => entry === page).length, 1, page);
    }
    assert(!paths.includes(fixture.profilePath));
  }
  console.log(route, "200", response.headers.get("content-type"));
}

const admin = await fetch(baseUrl.origin + fixture.adminPath, { redirect: "manual" });
assert(fixture.adminStatuses.includes(admin.status), `Admin returned ${admin.status}`);
console.log(fixture.adminPath, admin.status);
