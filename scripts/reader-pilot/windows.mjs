// Local model only. Use consecutive unsampled PILOT events and an explicit
// timeout. Include the tail after the final query. No database connection.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function family(e) {
  if (e.late || e.route === "background") return "background";
  if (e.route.startsWith("/api/analytics/")) return "telemetry";
  if (e.route.startsWith("/api/auth/")) return "session";
  if (/^\/api\/(assets|media)\//.test(e.route)) return "media";
  if (e.prefetch) return "prefetch";
  if (e.rsc) return "rsc";
  // A bot or HEAD request is only a proxy. Metadata can share HTML reads.
  if (e.metadata || e.method === "HEAD") return "metadata-proxy";
  if (e.route.endsWith(".xml") || e.route.endsWith(".txt")) return "document";
  if (e.route.startsWith("/api/")) return "api";
  return "html";
}

function union(ops, timeout) {
  let activeMs = 0, windows = 0, end = -Infinity;
  const idle = [];
  for (const op of ops) {
    if (op.at > end) {
      if (windows) idle.push(op.at - end);
      windows++;
    }
    const next = Math.max(end, op.at + op.ms + timeout);
    activeMs += next - Math.max(end, op.at);
    end = next;
  }
  idle.sort((a,b)=>a-b);
  const mid = Math.floor(idle.length / 2);
  return { activeMs, windows, internalIdleMs: idle.reduce((sum,n)=>sum+n,0),
    longestIdleMs: idle.at(-1) ?? null,
    medianIdleMs: idle.length ? (idle[mid] + idle[Math.floor((idle.length-1)/2)]) / 2 : null };
}

export function model(events, timeoutSeconds) {
  const timeout = timeoutSeconds * 1000;
  if (!Number.isFinite(timeout) || timeout <= 0) throw new Error("Provide a positive timeout in seconds");
  let approximateStarts = 0, unfinished = 0;
  const ops = events.flatMap(e => e.queries.map((q,i) => {
    const at = q.at ?? e.at;
    if (!Number.isFinite(at)) throw new Error("Missing query timestamp");
    if (q.at == null) approximateStarts++;
    if (q.ms == null) unfinished++;
    const scope = q.op.split(":")[1];
    const cause = q.op === "driver:types" ? "driver" : scope === "epoch" ? "revision" : scope === "blog_settings" ? "settings" : family(e);
    return { at, ms: q.ms ?? 0, bytes: q.bytes, first: !i && !e.late, cause,
      route: e.route, transport: family(e), op: q.op };
  })).sort((a,b)=>a.at-b.at);
  const routes = new Map();
  for (const e of events) {
    const row = routes.get(e.route) ?? {route:e.route,requests:0,withSql:0,sql:0,bytes:0};
    if (!e.late && e.route !== "background") {
      row.requests++;
      row.withSql += Number(e.queries.length > 0);
    }
    row.sql += e.queries.length;
    row.bytes += e.queries.reduce((sum,q)=>sum+q.bytes,0);
    routes.set(e.route,row);
  }
  const total = union(ops, timeout);
  const groups = new Map(), matrix = new Map();
  for (const q of ops) {
    const key = JSON.stringify([q.route,q.transport,q.op]);
    const row = matrix.get(key) ?? {route:q.route,transport:q.transport,op:q.op,sql:0,first:0,bytes:0};
    row.sql++;
    row.first += Number(q.first);
    row.bytes += q.bytes;
    matrix.set(key,row);
    const group = groups.get(q.cause) ?? {cause:q.cause,sql:0,bytes:0};
    group.sql++;
    group.bytes += q.bytes;
    groups.set(q.cause,group);
  }
  const byTime = [...groups.values()].map(group => {
    const without = union(ops.filter(q=>q.cause !== group.cause),timeout);
    return {...group,avoidableMs:total.activeMs-without.activeMs,remainingWindows:without.windows};
  }).sort((a,b)=>b.avoidableMs-a.avoidableMs);
  return {timeoutSeconds,approximateStarts,unfinished,sql:ops.length,
    bytes:ops.reduce((sum,q)=>sum+q.bytes,0),...total,byTime,
    routes:[...routes.values()],byBytes:[...byTime].sort((a,b)=>b.bytes-a.bytes),matrix:[...matrix.values()]};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lines = readFileSync(process.argv[2],"utf8").split("\n");
  const events = lines.filter(line=>line.startsWith("PILOT ")).map(line=>JSON.parse(line.slice(6)));
  if (!events.length) throw new Error("No observer events found");
  console.log(JSON.stringify(model(events,Number(process.argv[3])),null,2));
}
