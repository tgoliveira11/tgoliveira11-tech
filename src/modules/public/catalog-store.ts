import { randomUUID } from "node:crypto";
import { fixtureFile, settingsObjectUrl, matchesObjectUrl } from "./settings-revision";

export const limit = 2 * 1024 * 1024;

export function catalogBinding() {
  const namespace = process.env.READER_SETTINGS_NAMESPACE;
  if (!namespace || process.env.READER_CATALOG !== "true") return;
  if (process.env.READER_SETTINGS_STORE === "fixture") {
    return { namespace, file: fixtureFile(namespace) + ".catalog", url: "" };
  }
  if (process.env.READER_SETTINGS_STORE === "private" && process.env.VERCEL_ENV === "production") {
    const url = settingsObjectUrl(namespace, process.env.READER_SETTINGS_ORIGIN)
      .replace("/reader-settings/", "/reader-catalog/");
    return { namespace, url, file: "" };
  }
}

type Binding = NonNullable<ReturnType<typeof catalogBinding>>;

export async function readObject(target: Binding) {
  if (target.file) {
    const fs = await import("node:fs/promises");
    const body = await fs.readFile(target.file, "utf8");
    return { body, etag: body };
  }
  const { get } = await import("@vercel/blob");
  const { privateCredentials } = await import("./settings-store");
  const result = await get(target.url, {
    ...privateCredentials(), access: "private", useCache: false, abortSignal: AbortSignal.timeout(1500),
  });
  if (!result?.stream || !matchesObjectUrl(result.blob.url, target.url) || result.blob.size > limit) {
    await result?.stream?.cancel();
    throw Error("Invalid catalog origin");
  }
  return { body: await new Response(result.stream).text(), etag: result.blob.etag };
}

// Local replacement is serialized by the transaction lock. Remote writes
// additionally require an origin-side precondition, even after a timeout.
export async function replaceObject(target: Binding, body: string, expected?: string) {
  if (Buffer.byteLength(body) > limit) throw Error("Catalog exceeds budget");
  if (target.file) {
    const fs = await import("node:fs/promises");
    if (expected && (await readObject(target)).etag !== expected) throw Error("Superseded");
    const tmp = target.file + "." + randomUUID();
    await fs.writeFile(tmp, body, { flag: "wx", mode: 0o600 });
    await fs.rename(tmp, target.file);
    return body;
  }
  const { head, put } = await import("@vercel/blob");
  const { privateCredentials } = await import("./settings-store");
  // Compressed GETs may return weak validators. Ask the metadata API for
  // the stored object's strong validator before the initial fence.
  let ifMatch = expected;
  if (!ifMatch) {
    const metadata = await head(target.url, { ...privateCredentials(), abortSignal: AbortSignal.timeout(2500) });
    if (!matchesObjectUrl(metadata.url, target.url)) throw Error("Unexpected catalog origin");
    ifMatch = metadata.etag;
  }
  if (!ifMatch || ifMatch.startsWith("W/")) throw Error("Missing strong catalog fence");
  const result = await put(new URL(target.url).pathname.slice(1), body, {
    ...privateCredentials(), access: "private", addRandomSuffix: false, allowOverwrite: true,
    ifMatch, abortSignal: AbortSignal.timeout(2500),
  });
  if (!matchesObjectUrl(result.url, target.url) || !result.etag) throw Error("Unexpected catalog target");
  return result.etag;
}

// Derived objects can never authorize a read without the matching primary
// generation. Derive a distinct path and never create over an existing key.
export function companion(target: Binding, name: "articles" | "redirects" | "media"): Binding {
  if (target.file) return { ...target, file: target.file + "." + name };
  const url = target.url.replace("/reader-catalog/", "/reader-" + name + "/");
  if (url === target.url) throw Error("Unexpected catalog path");
  return { ...target, url };
}

export async function saveCompanion(side: Binding, body: string, existing: boolean) {
  if (Buffer.byteLength(body) > limit) throw Error("Projection exceeds budget");
  if (existing || side.file) return replaceObject(side, body);
  const { put } = await import("@vercel/blob");
  const { privateCredentials } = await import("./settings-store");
  const result = await put(new URL(side.url).pathname.slice(1), body, {
    ...privateCredentials(), access: "private", addRandomSuffix: false, allowOverwrite: false,
    abortSignal: AbortSignal.timeout(2500),
  });
  if (!matchesObjectUrl(result.url, side.url)) throw Error("Unexpected projection origin");
  return result.etag;
}
