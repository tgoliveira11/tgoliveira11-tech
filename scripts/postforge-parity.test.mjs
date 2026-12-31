import test from "node:test";
import assert from "node:assert/strict";
import { summarize } from "./postforge-parity.mjs";

test("distinguishes custom, missing, removed and identical files without counting unrelated paths", () => {
  const upstream = new Map([["a", "1"], ["b", "2"], ["c", "3"]]);
  const local = new Map([["a", "1"], ["b", "4"], ["d", "5"], ["extra", "6"]]);
  assert.deepEqual(summarize(["a","b","c","d"], upstream, local).get("root"),
    { identical: 1, review: 1, missing: 1, retained: 1 });
  assert.equal(summarize(["src/modules/public/x.ts"], upstream, local)
    .get("src/modules/public/").identical, 1);
});
