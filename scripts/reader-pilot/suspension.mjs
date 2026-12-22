// Consume sanitized, successful Neon operations for ONE branch and endpoint.
// Never infer suspension from CU consumption or request counts.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function utc(value) {
  const time=Date.parse(value);
  if (!Number.isFinite(time) || !value.endsWith("Z")) throw Error("UTC timestamp required");
  return time;
}

function amount(value) {
  if (!Number.isFinite(value) || value<0) throw Error("Expected a nonnegative measurement");
  return value;
}

export function report({from,to,events,visits,cuSeconds,otherMonthlyUsd}) {
  const start=utc(from),end=utc(to);
  if (start>=end) throw Error("Invalid observation interval");
  const ordered=events.map(({at,action})=>{
    if (!["start_compute","suspend_compute"].includes(action)) throw Error("Unknown transition");
    return {at:utc(at),active:action==="start_compute"};
  }).sort((a,b)=>a.at-b.at);
  const prior=ordered.filter(e=>e.at<start).at(-1);
  if (!prior) throw Error("Missing prior endpoint state");
  let active=prior.active, last=start, starts=0, suspendedMs=0;
  const complete=[];
  for(const e of ordered) {
    if (e.at<start || e.at>=end || e.active===active) continue;
    if (e.active) {
      starts++;
      suspendedMs+=e.at-last;
      if (last>start || prior.active) complete.push(e.at-last);
    }
    active=e.active;
    last=e.at;
  }
  if (!active) suspendedMs+=end-last;
  complete.sort((a,b)=>a-b);
  const n=complete.length;
  const cuHoursPerDay=cuSeconds==null?null:amount(cuSeconds)*24000/(end-start);
  const compute31=cuHoursPerDay==null?null:cuHoursPerDay*31*0.106;
  return {
    starts,startsPerThousand:visits==null || amount(visits)===0?null:1000*starts/visits,
    suspendedMinutes:suspendedMs/60000,completeIntervals:n,
    longestMinutes:n?complete[n-1]/60000:null,
    medianMinutes:n?(complete[Math.floor(n/2)]+complete[Math.floor((n-1)/2)])/120000:null,
    cuHoursPerDay,compute31,
    total31:compute31==null || otherMonthlyUsd==null?null:compute31+amount(otherMonthlyUsd),
  };
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(report(JSON.parse(readFileSync(process.argv[2],"utf8"))),null,2));
}
