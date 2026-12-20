"use client";

import { useState, type ReactNode } from "react";

type Item = { id: string; kind: string; skill: string; maturity: string; content: ReactNode };
const facets = { kind: "Type", skill: "Competency", maturity: "Maturity" } as const;

export function SolutionFilters({ sections }: {
  sections: { id: string; name: string; items: Item[] }[];
}) {
  const [filters, setFilters] = useState({ kind: "", skill: "", maturity: "" });
  const items = sections.flatMap(section => section.items);
  const keys = Object.keys(facets) as (keyof typeof facets)[];
  const matches = (item: Item) => keys.every(key => !filters[key] || filters[key] === item[key]);
  const count = items.filter(matches).length;
  return (
    <div className="space-y-10">
      <fieldset className="grid min-w-0 grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap sm:gap-4">
        <legend className="sr-only">Filter projects</legend>
        {keys.map(key => (
          <label key={key} className="grid min-w-0 gap-1 text-sm font-medium max-[390px]:col-span-2 first-of-type:col-span-2">{facets[key]}
            <select value={filters[key]} className="min-h-11 min-w-0 rounded-md border border-[var(--border)] bg-[var(--card)] p-2"
              onChange={e => setFilters({ ...filters, [key]: e.target.value })}>
              <option value="">All</option>
              {[...new Set(items.map(item => item[key]))].sort().map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
        ))}
        <button className="editorial-text-link" type="button"
          onClick={() => setFilters({ kind: "", skill: "", maturity: "" })}>Reset filters</button>
        <span role="status" className="inline-flex min-h-11 items-center justify-end text-sm">{count ? `${count} results` : "No matches. Try another filter."}</span>
      </fieldset>
      {sections.map(({ id, name, items }) => {
        const visible = items.filter(matches);
        return visible.length ? (
          <section key={id} id={id} aria-labelledby={`open-source-${id}`} className="scroll-mt-20 space-y-4">
            <h2 id={`open-source-${id}`} className="text-xl font-semibold">{name}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map(item => <li key={item.id} className="flex min-w-0 flex-col [overflow-wrap:anywhere] gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">{item.content}</li>)}
            </ul>
          </section>
        ) : null;
      })}
    </div>
  );
}
