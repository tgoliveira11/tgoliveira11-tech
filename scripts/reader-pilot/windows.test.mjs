import { test } from "node:test";
import assert from "node:assert/strict";
import { model } from "./windows.mjs";

const event = (at,route,bytes=1) => ({route,queries:[{at,ms:0,op:"select:posts",bytes}]});

test("overlap charges only the marginal extension and orders bytes separately",()=>{
  const result = model([event(4000,"/api/media/*",30),event(0,"/"),event(50000,"/tags",10)],10);
  assert.equal(result.activeMs,24000);
  assert.equal(result.windows,2);
  assert.equal(result.medianIdleMs,36000);
  assert.equal(result.byTime[0].avoidableMs,14000);
  assert.equal(result.byBytes[0].cause,"media");
  assert.equal(result.byBytes[0].avoidableMs,4000);
});

test("removing bridge activity can increase modeled wake count",()=>{
  const result = model([event(0,"/"),event(9000,"/api/media/*"),event(18000,"/")],10);
  assert.equal(result.windows,1);
  assert.equal(result.byTime.find(g=>g.cause==="media").remainingWindows,2);
});

test("settings and revision checks retain their transport and first query counts",()=>{
  const result = model([{at:1000,route:"/blog",rsc:true,queries:[
    {op:"select:blog_settings",ms:10,bytes:42},
    {op:"select:epoch",at:1010,ms:2,bytes:3}
  ]}],300);
  assert.equal(result.activeMs,300012);
  assert.equal(result.approximateStarts,1);
  assert.deepEqual(result.matrix.map(r=>[r.transport,r.first]),[["rsc",1],["rsc",0]]);
  assert.deepEqual(result.byBytes.map(r=>r.cause),["settings","revision"]);
});

test("zero SQL does not imply measured suspension and unknown timeout is rejected",()=>{
  assert.equal(model([{route:"/",queries:[]}],300).windows,0);
  assert.throws(()=>model([],0));
});
