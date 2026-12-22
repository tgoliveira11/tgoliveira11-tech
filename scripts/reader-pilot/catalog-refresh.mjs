// Bootstrap or repair a disposable, guarded catalog. Never point at a deployed database.
import assert from "node:assert/strict";
import { catalogTransaction } from "../../src/modules/public/catalog-writer.ts";
import { catalogBinding, readObject } from "../../src/modules/public/catalog-store.ts";
import { parseCatalog } from "../../src/modules/public/catalog.ts";
import { closeDb } from "../../src/db/get-db.ts";
const url = new URL(process.env.DATABASE_URL);
assert.ok(!process.env.VERCEL && url.hostname==="127.0.0.1" && url.pathname==="/site_audit_smoke");
assert.equal(process.env.READER_SETTINGS_STORE,"fixture");
assert.equal(process.env.READER_CATALOG,"true");
try {
  await catalogTransaction(async () => {});
  const target = catalogBinding();
  assert.ok(target);
  const data = parseCatalog((await readObject(target)).body, target.namespace);
  assert.ok(data);
  console.log({cards:data.cards.length,tags:data.tags.length,categories:data.categories.length,covers:data.media.length});
} finally {
  await closeDb();
}
