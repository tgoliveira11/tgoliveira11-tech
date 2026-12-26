import { discoverySignal } from "./catalog-request";
import { cacheSignal } from "react";
import { z } from "zod";
import { parsePublicHttpUrl } from "./site-origin";

// Only deployment-independent, public fields. An explicit null uses the
// same local default as an absent SQL row. No private or per-visitor settings.
const completeFields = z.object({
  baseUrl: z.string().max(2048).refine(value => !!parsePublicHttpUrl(value)).nullable(),
  blogTitle: z.string().max(256).nullable(),
  blogDescription: z.string().max(4096).nullable(),
  defaultSeoImage: z.string().max(2048).nullable(),
  postsPerPage: z.string().regex(/^[1-9]\d{0,3}$/).nullable(),
  rssEnabled: z.enum(["true", "false"]).nullable(),
  analyticsEnabled: z.enum(["true", "false"]).nullable(),
}).strict();

export const publicFields = completeFields.partial();

export const revision = z.object({
  schema: z.literal(1),
  namespace: z.string().uuid(),
  id: z.string().uuid(),
  state: z.literal("ready"),
  fields: completeFields,
}).strict();

export function readRevision(raw: string, namespace: string) {
  const record = revision.parse(JSON.parse(raw));
  if (record.namespace !== namespace) throw new Error("Unexpected settings namespace");
  return new Map(Object.entries(record.fields).filter((entry): entry is [string, string] => entry[1] !== null));
}

export function fixtureFile(namespace: string) {
  const db = new URL(process.env.DATABASE_URL ?? "");
  if (process.env.VERCEL || db.hostname !== "127.0.0.1" || db.pathname !== "/site_audit_smoke") {
    throw new Error("Fixture storage requires isolated loopback SQL");
  }
  return ".reader-fixture/" + z.string().uuid().parse(namespace) + ".json";
}

export function blobPath(namespace: string) {
  return "reader-settings/" + z.string().uuid().parse(namespace) + ".json";
}

export function settingsObjectUrl(namespace: string, origin: string | undefined) {
  if (!origin || !/^https:\/\/[a-z0-9-]+\.private\.blob\.vercel-storage\.com$/.test(origin)) {
    throw new Error("A dedicated private origin is required");
  }
  return origin + "/" + blobPath(namespace);
}

// Blob GET can preserve the store ID casing while PUT returns a lowercase host.
// Only the DNS name is case-insensitive. Keep the rest of the URL byte-exact.
export function matchesObjectUrl(actual: string | undefined, expected: string) {
  return actual?.replace(/^https:\/\/([A-Za-z0-9.-]+)\//, host => host.toLowerCase()) === expected;
}

export async function readSharedSettings(namespace: string, caller?: AbortSignal) {
  const retry = process.env.READER_CATALOG_RETRY === "true" &&
    process.env.READER_CATALOG_READS === "true" &&
    process.env.READER_CATALOG === "true" &&
    process.env.READER_EDITORIAL_SETTINGS === "true";
  const signal = caller ?? (retry ? discoverySignal() ?? (cacheSignal() as AbortSignal | null) : null) ?? undefined;
  signal?.throwIfAborted();
  try {
    if (process.env.READER_SETTINGS_STORE === "fixture") {
      const { readFile } = await import("node:fs/promises");
      return readRevision(await readFile(fixtureFile(namespace), "utf8"), namespace);
    }
    if (process.env.READER_SETTINGS_STORE !== "private" || process.env.VERCEL_ENV !== "production") return null;
    const expected = settingsObjectUrl(namespace, process.env.READER_SETTINGS_ORIGIN);
    if (retry) {
      const { catalogBinding } = await import("./catalog-store");
      const target = catalogBinding();
      if (!target || target.namespace !== namespace ||
          target.url.replace("/reader-catalog/", "/reader-settings/") !== expected) return null;
      const { readSettings } = await import("./catalog-read");
      return await readSettings(target, readRevision, signal);
    }
    const { get } = await import("@vercel/blob");
    const { privateCredentials } = await import("./settings-store");
    const result = await get(blobPath(namespace), {
      ...privateCredentials(), access: "private", useCache: false,
      abortSignal: AbortSignal.timeout(800),
    });
    if (!result?.stream) return null;
    if (!matchesObjectUrl(result.blob.url, expected) || result.blob.size > 65536) {
      await result.stream.cancel();
      return null;
    }
    return readRevision(await new Response(result.stream).text(), namespace);
  } catch {
    signal?.throwIfAborted();
    // Absence, transition, store failure and unknown schemas all require SQL.
    return null;
  }
}
