// Run with node --import tsx. The CLI below is limited to a disposable database.
// The table owner alone can change the guard. Readers never need DDL rights.
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import postgres from "postgres";
import { head, put } from "@vercel/blob";
import { publicFields, revision, fixtureFile, blobPath, settingsObjectUrl, matchesObjectUrl } from "../../src/modules/public/settings-revision.ts";

export function privatePublisher(namespace, token, origin) {
  if (!token) throw new Error("Dedicated private credentials required");
  const objectUrl = settingsObjectUrl(namespace,origin);
  const path = blobPath(namespace);
  async function replace(body,etag) {
    if (!etag || etag.startsWith("W/")) throw new Error("Missing fence");
    const result = await put(path,body,{
      access:"private", token, addRandomSuffix:false, allowOverwrite:true,
      ifMatch:etag, abortSignal:AbortSignal.timeout(800),
    });
    if (!matchesObjectUrl(result.url, objectUrl) || !result.etag) throw new Error("Unexpected write target");
    return result.etag;
  }
  return {
    namespace, objectUrl,
    async fence(body) {
      // Operators must provision a pending object and matching SQL binding first.
      const last = await head(objectUrl,{token,abortSignal:AbortSignal.timeout(2500)});
      if (!matchesObjectUrl(last.url, objectUrl)) throw new Error("Unexpected settings origin");
      return replace(body,last.etag);
    },
    promote:replace,
  };
}

export function localPublisher(namespace) {
  const path = fixtureFile(namespace);
  async function replace(body) {
    await mkdir(".reader-fixture", {recursive:true,mode:0o700});
    const tmp = path + "." + randomUUID();
    await writeFile(tmp, body, {flag:"wx",mode:0o600});
    await rename(tmp,path);
  }
  return {
    namespace, objectUrl:pathToFileURL(path).href,
    async fence(body) {
      await replace(body);
      return body;
    },
    async promote(body, expected) {
      // The second SQL lock serializes local compare-and-swap across processes.
      if (await readFile(path,"utf8") !== expected) throw new Error("Superseded");
      await replace(body);
    },
  };
}

export async function publish(sql, namespace, store, input = {}) {
  if (namespace !== store.namespace) throw new Error("Namespace mismatch");
  const patch = publicFields.parse(input);
  const id = randomUUID();
  const fence = await sql.begin(async tx => {
    await tx`set local lock_timeout = '1500ms'`;
    await tx`set local idle_in_transaction_session_timeout = '3s'`;
    await tx`lock table public.blog_settings in access exclusive mode`;
    const [binding] = await tx`select namespace,object_url from public.reader_settings_binding`;
    if (binding && binding.namespace !== namespace) throw new Error("Namespace mismatch");
    if (binding ? binding.object_url !== store.objectUrl : !store.objectUrl.startsWith("file:")) {
      throw new Error("Store binding mismatch");
    }
    const [guard] = await tx`select tgenabled from pg_trigger where tgrelid='public.blog_settings'::regclass
      and tgname='reader_settings_guard'`;
    if (guard?.tgenabled !== "A") throw new Error("Missing settings write guard");
    const expected = await store.fence(JSON.stringify({schema:1,namespace,id,state:"pending"}));
    await tx`alter table public.blog_settings disable trigger reader_settings_guard`;
    for (const [key,value] of Object.entries(patch)) {
      if (value === null) {
        await tx`delete from public.blog_settings where key=${key}`;
        continue;
      }
      await tx`insert into public.blog_settings (key,value) values (${key},${value})
        on conflict (key) do update set value=excluded.value, updated_at=now()`;
    }
    await tx`alter table public.blog_settings enable always trigger reader_settings_guard`;
    await tx`insert into public.reader_settings_binding(namespace,generation,object_url) values (${namespace},${id},${store.objectUrl})
      on conflict(singleton) do update set generation=excluded.generation`;
    return expected;
  });
  // Re-read committed state. Failure leaves a pending fence and live SQL reads.
  return sql.begin(async tx => {
    await tx`set local lock_timeout = '1500ms'`;
    await tx`set local idle_in_transaction_session_timeout = '3s'`;
    await tx`lock table public.blog_settings in share row exclusive mode`;
    const [current] = await tx`select generation from public.reader_settings_binding`;
    if (current.generation !== id) return false;
    const keys = Object.keys(publicFields.shape);
    const rows = await tx`select key,value from public.blog_settings where key in ${tx(keys)}`;
    const fields = Object.fromEntries(keys.map(key => [key,rows.find(row => row.key === key)?.value ?? null]));
    const record = revision.parse({schema:1,namespace,id,state:"ready",fields});
    await store.promote(JSON.stringify(record), fence);
    return true;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const namespace = process.env.READER_SETTINGS_NAMESPACE;
  const store = localPublisher(namespace);
  const sql = postgres(process.env.DATABASE_URL, {max:1});
  try {
    await publish(sql,namespace,store);
  } finally {
    await sql.end();
  }
}
