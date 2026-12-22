// Run with node --import tsx. Never expose this operator process to HTTP.
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import postgres from "postgres";
import {put} from "@vercel/blob";
import {closeDb} from "../../src/db/get-db.ts";
import {catalogTransaction} from "../../src/modules/public/catalog-writer.ts";
import {catalogBinding, readObject, replaceObject} from "../../src/modules/public/catalog-store.ts";
import {parseCatalog} from "../../src/modules/public/catalog.ts";
import {publicFields,revision,settingsObjectUrl,readRevision} from "../../src/modules/public/settings-revision.ts";

const env=process.env;
const action=process.argv[2];
const target=catalogBinding();
assert(target?.url && !env.VERCEL && env.READER_PRIVATE_READ_WRITE_TOKEN);
const namespace=target.namespace;
const settings={...target,url:settingsObjectUrl(namespace,env.READER_SETTINGS_ORIGIN)};
const owner=new URL(env.READER_OPERATOR_URL);
assert.equal(owner.hostname,env.READER_OPERATOR_HOST);
assert.equal(owner.pathname,"/neondb");
const admin=postgres(owner.href,{max:1,connect_timeout:8});
const pending=()=>JSON.stringify({state:"pending",namespace,id:randomUUID()});

async function check(tx) {
  const [row]=await tx`select * from reader_pilot.catalog`;
  assert(row.binding===target.url && row.settings_binding===settings.url);
  const [guard]=await tx`select count(*) as n from pg_trigger where tgname='catalog_guard'
    and tgenabled='A' and tgfoid='reader_pilot.require_fence()'::regprocedure
    and tgrelid in ('public.posts'::regclass,'public.tags'::regclass,'public.categories'::regclass,
    'public.assets'::regclass,'public.post_tags'::regclass,'public.blog_settings'::regclass)`;
  assert.equal(Number(guard.n),6);
  return row;
}

async function install() {
  assert.equal(env.READER_CATALOG_READS,"off");
  for(const obj of [settings,target]) {
    const path=new URL(obj.url).pathname.slice(1);
    await put(path,pending(),{access:"private",token:env.READER_PRIVATE_READ_WRITE_TOKEN,addRandomSuffix:false,allowOverwrite:false});
    assert.equal(JSON.parse((await readObject(obj)).body).namespace,namespace);
  }
  await admin.begin(async tx=>{
    await tx`set local lock_timeout='3s'`;
    await tx.unsafe(readFileSync(new URL("./install.sql",import.meta.url),"utf8")).simple();
    for(const [role,url] of [["site_runtime",env.READER_RUNTIME_URL],["site_publisher",env.READER_WRITER_URL]]) {
      const login=new URL(url);
      assert.equal(login.username,role);
      assert.equal(login.hostname.replace("-pooler.","."),owner.hostname);
      assert.match(login.password,/^[0-9a-f]{64}$/);
      await tx.unsafe("ALTER ROLE "+role+" LOGIN PASSWORD '"+login.password+"'");
    }
    await tx`insert into reader_pilot.catalog(binding,generation,settings_binding)
      values (${target.url},${randomUUID()},${settings.url})`;
    await check(tx);
  });
}

async function updateSettings() {
  const patch=publicFields.parse(process.argv[3]?JSON.parse(readFileSync(process.argv[3],"utf8")):{});
  const {fence,id}=await admin.begin(async tx=>{
    await tx`set local lock_timeout='3s'`;
    await tx`lock table public.blog_settings in share row exclusive mode`;
    assert((await check(tx)).enforced);
    const fence=await replaceObject(settings,pending());
    const id=randomUUID();
    await tx`update reader_pilot.catalog set settings_writer=pg_current_xact_id()`;
    for(const [key,value] of Object.entries(patch)) {
      if(value===null) await tx`delete from blog_settings where key=${key}`;
      else await tx`insert into blog_settings(key,value) values (${key},${value})
        on conflict(key) do update set value=excluded.value,updated_at=now()`;
    }
    return {fence,id};
  });
  // A later publisher changes the ETag before its write. Never retry an old promotion.
  const keys=Object.keys(publicFields.shape);
  const rows=await admin`select key,value from blog_settings where key in ${admin(keys)}`;
  const fields=Object.fromEntries(keys.map(k=>[k,rows.find(r=>r.key===k)?.value??null]));
  await replaceObject(settings,JSON.stringify(revision.parse({schema:1,namespace,id,state:"ready",fields})),fence);
}

async function run() {
  if(action==="install")return install();
  if(action==="settings")return updateSettings();
  if(action==="arm"||action==="disarm") {
    assert.equal(env.READER_CATALOG_READS,"off");
    return admin.begin(async tx=>{
      await tx`set local lock_timeout='3s'`;
      await tx`select pg_advisory_xact_lock(13744683)`;
      await tx`lock table public.posts,public.categories,public.tags,public.post_tags,public.assets,public.blog_settings in share row exclusive mode`;
      await check(tx);
      await replaceObject(target,pending());
      await replaceObject(settings,pending());
      await tx`update reader_pilot.catalog set enforced=${action==="arm"},writer=null,settings_writer=null`;
    });
  }
  assert(["refresh","verify"].includes(action));
  assert((await check(admin)).enforced);
  if(action==="refresh")await catalogTransaction(async()=>{});
  const {body}=await readObject(target);
  const data=parseCatalog(body,namespace);
  assert(data);
  const config=readRevision((await readObject(settings)).body,namespace);
  const [count]=await admin`select count(*) as n from posts where status='published' and published_at<=now()`;
  assert.equal(data.cards.length,Number(count.n));
  console.log({cards:data.cards.length,media:data.media.length,bytes:Buffer.byteLength(body),settings:config.size});
}

try { await run(); console.log("Completed",action); }
catch(error) { console.error("Operation failed",action,error.name,error.code??error.cause?.code,error.stack?.split("\n").find(l=>l.includes("operator.mjs:"))?.trim()); process.exitCode=1; }
finally { await admin.end(); await closeDb(); }
