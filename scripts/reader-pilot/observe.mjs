// Load explicitly in an isolated Next production build. Never import from application code.
import { AsyncLocalStorage } from "node:async_hooks";
import { channel } from "node:diagnostics_channel";
import fs from "node:fs/promises";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const url = new URL(process.env.DATABASE_URL);
if (process.env.VERCEL || !["127.0.0.1", "localhost"].includes(url.hostname) ||
    !/^\/(site_audit_smoke|reader_pilot)$/.test(url.pathname)) throw new Error("Local fixtures only");
const contexts = new AsyncLocalStorage();
// Count private fixture reads without logging object names or contents.
if (process.env.READER_SETTINGS_STORE === "fixture") {
  const originalRead = fs.readFile;
  fs.readFile = function(file, ...args) {
    const event = contexts.getStore();
    if (event && typeof file === "string" && file.startsWith(".reader-fixture/")) {
      const key = file.endsWith(".catalog") ? "catalogReads" : "settingsReads";
      event[key] = (event[key] ?? 0) + 1;
    }
    return originalRead.call(this,file,...args);
  };
  syncBuiltinESMExports();
}
const rate = Number(process.env.PILOT_SAMPLE_RATE ?? 1);
const paths = new Set(["/", "/blog", "/about", "/experience", "/projects", "/recruiters",
  "/portfolio", "/resume", "/search", "/case-studies", "/tags", "/categories", "/admin",
  "/api/analytics/post-view", "/api/analytics/event", "/api/mcp", "/api/auth/session", "/rss.xml", "/llms.txt", "/llms-full.txt", "/robots.txt",
  "/profile.json", "/sitemap.xml", "/login", "/contact", "/skills", "/open-source"]);
function route(url) {
  const path = url.split("?")[0];
  if (paths.has(path)) return path;
  for (const prefix of ["/blog/", "/tags/", "/categories/", "/portfolio/", "/projects/",
    "/admin/", "/api/assets/", "/api/media/", "/api/auth/", "/api/"]) {
    if (path.startsWith(prefix)) return prefix + "*";
  }
  return "/legacy-or-other";
}
function operation(statement) {
  if (statement.includes("select revision, exists")) return "select:epoch";
  if (statement.includes("pg_catalog.pg_type")) return "driver:types";
  const kind = /^\s*(insert|update|delete|select)\b/i.exec(statement)?.[1]?.toLowerCase() ?? "other";
  const table = /\b(?:from|into|update)\s+"?([a-z_]+)\b/i.exec(statement)?.[1];
  const scope = ["posts","post_tags","tags","categories","assets","blog_settings","redirects",
    "sessions","users","post_views","analytics_events","api_keys"].includes(table) ? table : "other";
  return kind + ":" + scope;
}
const log = data => process.stdout.write("PILOT " + JSON.stringify(data) + "\n");
channel("http.server.request.start").subscribe(({request, response}) => {
  if (Math.random() >= rate) return contexts.enterWith(null);
  const start = performance.now();
  const data = { at: Date.now(), route: route(request.url), method: ["GET","POST","HEAD","PUT","PATCH","DELETE","OPTIONS"].includes(request.method) ? request.method : "other",
    conditional: !!(request.headers["if-none-match"] || request.headers["if-modified-since"]),
    metadata: request.method === "HEAD" || /bot|crawler|spider|facebookexternalhit/i.test(request.headers["user-agent"] ?? ""),
    prefetch: !!request.headers["next-router-prefetch"] || request.headers.purpose === "prefetch",
    rsc: !!request.headers.rsc, queries: [] };
  contexts.enterWith(data);
  function finish() {
    if (data.closed) return;
    const cache = response.getHeader("x-nextjs-cache");
    log({ ...data, status: response.writableFinished ? Math.floor(response.statusCode / 100) : 0,
      cache: ["HIT","MISS","STALE","REVALIDATED"].includes(cache) ? cache : "none",
      ms: performance.now() - start });
    data.closed = true;
  }
  response.once("finish", finish);
  response.once("close", finish);
});

// postgres.js 3.x executes lazily. Capture the initiating context before pool scheduling.
// No SQL, bind values, request headers, IDs or response bodies leave this process.
const require = createRequire(import.meta.url);
for (const file of ["src/query.js", "cjs/src/query.js"]) {
  const path = resolve("node_modules/postgres", file);
  const { Query } = file.startsWith("cjs") ? require(path) : await import(pathToFileURL(path));
  const original = Query.prototype.handle;
  Query.prototype.handle = function (...args) {
    const request = contexts.getStore();
    if (!this.executed && request !== null) {
      const start = performance.now();
      const item = { at: Date.now(), op: operation(this.strings[0] ?? ""), rows: 0, bytes: 0 };
      const late = request?.closed;
      if (!late) request?.queries.push(item);
      for (const key of ["resolve", "reject"]) {
        const done = this[key];
        this[key] = result => {
          item.ms = performance.now() - start;
          if (key === "resolve" && Array.isArray(result)) {
            item.rows = result.length;
            for (const row of result) item.bytes += Buffer.byteLength(JSON.stringify(row, (_, x) =>
              typeof x === "bigint" ? String(x) : x));
          } else if (key === "reject") item.failed = true;
          if (!request || late) log({ at: item.at, route: request?.route ?? "background", late, queries: [item] });
          return done(result);
        };
      }
    }
    return original.apply(this, args);
  };
}

export async function measure(work) {
  const data = { queries: [] };
  const start = performance.now();
  const result = await contexts.run(data, work);
  const sum = key => data.queries.reduce((n, q) => n + q[key], 0);
  return { result, queries: data.queries.length, rows: sum("rows"), bytes: sum("bytes"),
    ms: performance.now() - start };
}
