// Compare the baseline and candidate observer logs only within completed browser sequences.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const [browser, base, candidate] = process.argv.slice(2);
const lines = path => readFileSync(path, "utf8").split("\n");
const samples = lines(browser).filter(line=>line.startsWith("{")).map(line=>JSON.parse(line));
const quantile = (values,p) => values.sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];
const keyOf = row => JSON.stringify([row.device,row.round,row.key]);
const keys = [3198,3199].map(port=>samples.filter(row=>row.port===port).map(keyOf).sort());
assert.deepEqual(keys[0],keys[1],"Unpaired measurements");
assert.equal(new Set(keys[0]).size,keys[0].length,"Duplicate measurements");
const totals=[];
for (const [port,path] of [[3198,base],[3199,candidate]]) {
  const sessions=samples.filter(s=>s.port===port && s.key==="actions");
  assert.ok(sessions.length>0);
  const counts={port,sessions:sessions.length,sql:0,bytes:0,speculativeSQL:0,requestsWithSQL:0};
  for (const line of lines(path)) {
    if (!line.startsWith("PILOT ")) continue;
    const event=JSON.parse(line.slice(6));
    if (!event.status || !sessions.some(s=>s.start<=event.at && event.at<=s.end)) continue;
    const ops=event.queries.filter(q=>q.op!=="driver:types");
    counts.sql+=ops.length;
    counts.bytes+=ops.reduce((sum,q)=>sum+q.bytes,0);
    counts.requestsWithSQL+=Number(ops.length>0);
    if (event.prefetch) counts.speculativeSQL+=ops.length;
  }
  assert.ok(counts.sql>0);
  totals.push(counts);
}
assert.equal(totals[0].sessions,totals[1].sessions);
console.log(JSON.stringify({totals,byteReduction:1-totals[1].bytes/totals[0].bytes}));
for (const device of ["mobile","desktop"]) {
  const cases=samples.filter(s=>s.device===device);
  for (const key of new Set(cases.map(s=>s.key))) {
    const pair=[3198,3199].map(port=>cases.filter(s=>s.key===key && s.port===port));
    assert.equal(pair[0].length,pair[1].length);
    for (const check of ["tree","screenshot"]) assert.equal(pair[0][0][check],pair[1][0][check],device+" "+key+" "+check);
    for (const metric of ["ms","navigation","search","topic","lcp","cls"]) {
      const lists=pair.map(side=>side.map(s=>s[metric]).filter(Number.isFinite));
      if (lists.some(x=>!x.length)) continue;
      const [before,after]=lists.map(list=>({n:list.length,p50:quantile(list,.50),p75:quantile(list,.75),p95:quantile(list,.95)}));
      const hold=["navigation","search","topic","ms"].includes(metric) && after.p95>before.p95*1.05;
      console.log(JSON.stringify({device,key,metric,before,after,hold}));
    }
  }
}
