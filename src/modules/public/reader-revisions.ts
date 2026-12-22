import { cache } from "react";
import { headers } from "next/headers";
import { sql } from "drizzle-orm";
import { db } from "@/db/get-db";

type Scope = "page" | "document";
type Entry = { promise: Promise<unknown>; expires: number; bytes: number };
const maxBytes = 8 * 1024 * 1024;

// A request validates the epoch before looking up any anonymous data. Never
// cache HTML, sessions, raw searches, drafts or the validation result across requests.
async function revision() {
  const [row] = await db.execute<{ revision: string; future: boolean }>(sql`
    select revision, exists (
      select 1 from posts where status = 'published' and published_at > ${new Date().toISOString()}::timestamptz
    ) as future from reader_pilot.epoch where singleton`);
  if (!row?.revision) throw new Error("Missing public reader revision");
  // A future-dated published row may become eligible without another write.
  return row.future ? null : row.revision;
}

const requestRevision = cache(async () => {
  const h = await headers();
  if (h.has("cookie") || h.has("authorization") || h.has("next-action")) return null;
  return revision();
});

export function createReaderStore() {
  const entries = new Map<string, Entry>();
  let bytes = 0;
  function remove(key: string) {
    bytes -= entries.get(key)?.bytes ?? 0;
    entries.delete(key);
  }
  function trim() {
    while (entries.size > 96 || bytes > maxBytes) remove(entries.keys().next().value!);
  }
  return {
    clear() { entries.clear(); bytes = 0; },
    async read<T>(key: string, load: () => Promise<T>): Promise<T> {
      const existing = entries.get(key);
      if (existing && existing.expires > Date.now()) return existing.promise as Promise<T>;
      remove(key);
      const entry = { promise: Promise.resolve().then(load), expires: Date.now() + 60_000, bytes: 0 };
      entries.set(key, entry);
      trim();
      try {
        const value = await entry.promise;
        if (entries.get(key) === entry) {
          if (value == null) remove(key);
          else {
            entry.bytes = Buffer.byteLength(JSON.stringify(value));
            bytes += entry.bytes;
            trim();
          }
        }
        return value;
      } catch (error) {
        if (entries.get(key) === entry) remove(key);
        throw error;
      }
    },
  };
}

const store = createReaderStore();

export async function publicRead<T>(
  scope: Scope,
  parts: readonly unknown[],
  load: () => Promise<T>,
): Promise<T> {
  if (scope === "page" && process.env.READER_CATALOG === "true" &&
      ["home", "blog", "listPublicTags", "listPublicCategories", "listPublishedPostBundlesByTagSlug",
        "listPublishedPostBundlesByCategorySlug"].includes(String(parts[0]))) {
    const { projected } = await import("./catalog");
    return projected(parts, load);
  }
  const enabled = scope === "page" ? process.env.READER_PAGE_CACHE : process.env.READER_DOCUMENT_CACHE;
  if (enabled !== "true") return load();
  const token = await requestRevision();
  if (!token) return load();
  return store.read(JSON.stringify([scope, token, ...parts]), async () => {
    const data = await load();
    // Do not publish a mixed snapshot if a transaction committed during regeneration.
    if (await revision() !== token) throw new Error("Reader revision changed during regeneration");
    return data;
  });
}
