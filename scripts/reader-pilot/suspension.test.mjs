import {test} from "node:test";
import assert from "node:assert/strict";
import { report } from "./suspension.mjs";
const event=(minute,active)=>({at:new Date(Date.UTC(2026,11,21,0,minute)).toISOString(),
  action:active?"start_compute":"suspend_compute"});
const period={from:event(0).at,to:event(60).at};

test("uses observed state including clipped tails and deduplicates repeated events",()=>{
  const summary=report({...period,events:[event(5,true),event(-1),event(5,true),event(10),
    event(15,true),event(20),event(35,true),event(45),event(60,true)],visits:100,
    cuSeconds:900,otherMonthlyUsd:2});
  assert.equal(summary.suspendedMinutes,40);
  assert.equal(summary.completeIntervals,2);
  assert.equal(summary.medianMinutes,10);
  assert.equal(summary.longestMinutes,15);
  assert.equal(summary.startsPerThousand,30);
  assert.equal(summary.cuHoursPerDay,6);
  assert.equal(summary.total31,6*31*0.106+2);
});

test("demands prior state and preserves unknown costs and denominators",()=>{
  assert.throws(()=>report({...period,events:[]}),/prior/);
  const summary=report({...period,events:[event(-1,true)]});
  assert.equal(summary.suspendedMinutes,0);
  assert.equal(summary.startsPerThousand,null);
  assert.equal(summary.total31,null);
  assert.equal(summary.medianMinutes,null);
});
