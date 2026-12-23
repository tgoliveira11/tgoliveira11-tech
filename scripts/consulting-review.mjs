// Offline only. Supply one row of aggregated counts for each completed day, including quiet days.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const metrics = ["visits", "evidenceClicks", "discussionClicks", "bookingClicks", "qualifiedLeads", "contracts", "searchImpressions", "searchClicks", "aiReferrals"];
function day(date) {
  const value = new Date(date + "T00:00:00Z");
  assert(Number.isFinite(+value) && value.toISOString().slice(0,10) === date, "Expected YYYY-MM-DD");
  return +value;
}
const ratio = (a,b) => b ? Math.round(10000 * a / b) / 100 : null;
export function review(launch, rows, today = new Date().toISOString().slice(0,10)) {
  const start = day(launch);
  const byDay = new Map();
  for (const row of rows) {
    const date = day(row.date);
    assert(date >= start && date < day(today) && !byDay.has(date), "Invalid, incomplete or duplicate day");
    assert(Object.keys(row).length === metrics.length + 1);
    for (const key of metrics) assert(Number.isSafeInteger(row[key]) && row[key] >= 0, key);
    byDay.set(date,row);
  }
  return [30,60,90].map(days => {
    const end = start + days * 86400000;
    const due = new Date(end).toISOString().slice(0,10);
    const entries = [...byDay].filter(([date]) => date < end);
    if (entries.length !== days) return {days,due,status: day(today)<end ? "pending" : "incomplete", recordedDays:entries.length};
    const totals = Object.fromEntries(metrics.map(key => [key,entries.reduce((n,[,row])=>n+row[key],0)]));
    return {days,due,status:"complete",totals,searchCtrPct:ratio(totals.searchClicks,totals.searchImpressions),
      qualifiedLeadsPer100Visits:ratio(totals.qualifiedLeads,totals.visits)};
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , launch, file] = process.argv;
  console.log(JSON.stringify(review(launch, file ? JSON.parse(readFileSync(file,"utf8")) : []),null,2));
}
