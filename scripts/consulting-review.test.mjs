import test from "node:test";
import assert from "node:assert/strict";
import { review } from "./consulting-review.mjs";

test("missing observations are never reported as zero revenue or zero leads", () => {
  const rows = Array.from({length:90},(_,i)=>({
    date:new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),
    visits:10,evidenceClicks:2,discussionClicks:1,bookingClicks:1,qualifiedLeads:0,
    contracts:0,searchImpressions:20,searchClicks:1,aiReferrals:2,
  }));
  const run = data => review("2026-01-01",data,"2026-04-01");
  assert.deepEqual(run(rows).map(r=>r.totals.visits),[300,600,900]);
  assert.equal(run(rows)[0].searchCtrPct,5);
  assert.equal(run(rows.slice(1))[0].status,"incomplete");
  assert.equal(review("2026-01-01",[],"2026-01-02")[0].status,"pending");
  assert.throws(()=>run([...rows,rows[0]]));
});
