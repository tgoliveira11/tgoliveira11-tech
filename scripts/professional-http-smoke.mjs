import assert from "node:assert/strict";
import { get } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fixture from "./fixtures/professional-http-smoke.json" with { type: "json" };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const seeded = args.includes("--seeded");
const base = args.find((arg) => arg !== "--seeded") ?? "http://127.0.0.1:3011";
const baseUrl = new URL(base);
assert(["127.0.0.1", "localhost"].includes(baseUrl.hostname), `Refusing non-local host ${baseUrl.hostname}`);

assert.equal(baseUrl.protocol, "http:", "Use a loopback HTTP preview");
const expectedOrigin = seeded ? fixture.productionOrigin : baseUrl.origin;

const { load } = createRequire(path.join(root, "package.json"))("cheerio");
const forbidden = new RegExp(fixture.forbiddenPattern, "i");
function request(route, headers = {}) {
  assert(route.startsWith("/") && !route.startsWith("//"), `Expected a local path: ${route}`);
  const url = new URL(route, baseUrl);
  assert.equal(url.origin, baseUrl.origin, "Request must stay on the loopback preview");
  return fetch(url, {
    headers: { "User-Agent": "Twitterbot", ...headers },
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
}

function requireJsonLd(document, types, route) {
  const entries = document('script[type="application/ld+json"]')
    .toArray()
    .flatMap((script) => JSON.parse(document(script).text()));
  for (const type of types) {
    assert(entries.some((entry) => entry["@type"] === type), `${route} missing ${type} JSON-LD`);
  }
  const website = entries.find((entry) => entry["@type"] === "WebSite");
  assert.equal(new URL(website.url).origin, expectedOrigin, route);
  assert.equal(website.publisher?.["@type"], "Person", route);
  return entries;
}

const html = {};
const titles = new Set();

for (const route of fixture.htmlPages) {
  const response = await request(route);
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  const document = load(await response.text());
  const canonical = document('link[rel="canonical"]').attr("href");
  assert(canonical, route);
  assert.equal(new URL(canonical).href, new URL(route, expectedOrigin).href);
  assert(!/noindex/i.test(document('meta[name="robots"]').attr("content") ?? ""), route);
  const title = document("title").text();
  assert(title && !titles.has(title), route);
  titles.add(title);
  const types = route === "/" ? [] :
    route === "/about" ? ["ProfilePage", "BreadcrumbList"] : ["WebPage", "BreadcrumbList"];
  requireJsonLd(document, ["WebSite", ...types], route);
  document("script,style").remove();
  assert(document("h1").text().length > 3, route);
  assert.doesNotMatch(document("main").text(), forbidden, route);
  html[route] = document;
  console.log(route, "200", canonical);
}

assert.equal(html["/resume"]('a[download][href="/resume/pdf"]').length, 1);
const resume = await request("/resume/pdf");
assert.equal(resume.status, 200);
assert.match(resume.headers.get("content-type") ?? "", /^application\/pdf/);
assert.match(resume.headers.get("content-disposition") ?? "", /^attachment/);
assert.equal(Buffer.from(await resume.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
for (const path of ["/experience", "/resume"]) {
  assert.equal(html["/contact"](`main a[href="${path}"]`).length, 1);
}

const profileResponse = await request(fixture.profilePath);
assert.equal(profileResponse.status, 200);
assert.match(profileResponse.headers.get("content-type") ?? "", /application\/json/);
const profile = await profileResponse.json();
assert.equal(profile.id, expectedOrigin + "/#person");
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
  const response = await request(route);
  assert.equal(response.status, 200, route);
  const body = await response.text();
  if (route === "/robots.txt") {
    assert.match(body, /Disallow: \/admin/);
    assert(body.split(/\r?\n/).includes(`Sitemap: ${expectedOrigin}/sitemap.xml`));
  }
  if (route.includes("llms")) {
    for (const page of [...fixture.htmlPages.slice(1), fixture.profilePath]) {
      assert(body.includes(page), `${route} missing ${page}`);
    }
  }
  if (route === "/sitemap.xml") {
    const xml = load(body, { xmlMode: true });
    const paths = xml("loc").map((_, item) => {
      const url = new URL(xml(item).text());
      assert.equal(url.origin, expectedOrigin);
      return url.pathname;
    }).get();
    if (seeded) assert(paths.includes(fixture.seeded.articlePath));
    for (const page of fixture.htmlPages) {
      assert.equal(paths.filter((entry) => entry === page).length, 1, page);
    }
    assert(!paths.includes(fixture.profilePath));
  }
  console.log(route, "200", response.headers.get("content-type"));
}

const admin = await request(fixture.adminPath);
assert(fixture.adminStatuses.includes(admin.status), `Admin returned ${admin.status}`);
console.log(fixture.adminPath, admin.status);

if (seeded) {
  const { articlePath, listingPaths, resultPaths } = fixture.seeded;
  const apex = await new Promise((resolve, reject) => {
    const url = new URL("/about?audit=1", baseUrl);
    const host = new URL(expectedOrigin).hostname.slice(4);
    get(url, { headers: { host }, signal: AbortSignal.timeout(15_000) }, (response) => {
      response.resume();
      resolve(response);
    }).once("error", reject);
  });
  assert.equal(apex.statusCode, 308);
  assert.equal(apex.headers.location, expectedOrigin + "/about?audit=1");

  const legacy = await request(articlePath.slice("/blog".length));
  assert.equal(legacy.status, 308);
  assert.equal(new URL(legacy.headers.get("location"), baseUrl).pathname, articlePath);

  const article = await request(articlePath);
  assert.equal(article.status, 200);
  const articleDocument = load(await article.text());
  assert.equal(articleDocument('link[rel="canonical"]').attr("href"), expectedOrigin + articlePath);
  const articleJsonLd = requireJsonLd(articleDocument, ["WebSite", "BlogPosting", "BreadcrumbList"], articlePath);
  const posting = articleJsonLd.find((entry) => entry["@type"] === "BlogPosting");
  assert.equal(posting.mainEntityOfPage?.["@id"], expectedOrigin + articlePath);

  for (const route of listingPaths) {
    const firstUrl = new URL(route, baseUrl);
    const pageUrl = new URL(firstUrl);
    pageUrl.searchParams.set("page", "2");
    const pagePath = pageUrl.pathname + pageUrl.search;
    const search = pageUrl.searchParams.has("q");

    for (const [path, expectedResults] of [[route, resultPaths.slice(0, 2)], [pagePath, resultPaths.slice(2)]]) {
      const response = await request(path);
      assert.equal(response.status, 200, path);
      const document = load(await response.text());
      const links = document('main a[href^="/blog/"]').map((_, link) => document(link).attr("href")).get();
      assert.deepEqual([...new Set(links)], expectedResults, path);
      assert.equal(document('link[rel="canonical"]').attr("href"),
        expectedOrigin + (search ? "/search" : path), path);
      if (search) assert.match(document('meta[name="robots"]').attr("content") ?? "", /noindex/);
      if (path === route) assert(document(`main a[href="${pagePath}"]`).length, `${path} lacks next page`);
    }

    pageUrl.searchParams.set("page", "999999");
    const missing = await request(pageUrl.pathname + pageUrl.search);
    assert.equal(missing.status, 307, route);
    const location = new URL(missing.headers.get("location"), baseUrl);
    assert.equal(location.pathname + location.search, pagePath, route);
  }
}
