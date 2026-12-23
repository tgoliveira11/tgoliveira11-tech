"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

export type CatalogItem = { featured?: boolean; search: string; id: string; repository: string; kind: string; skill: string; maturity: string; content: ReactNode };
const facets = { kind: "Type", skill: "Competency", maturity: "Maturity" } as const;

export function SolutionFilters({ sections, overview, category }: {
  overview: boolean; category: boolean;
  sections: { href: string; id: string; name: string; items: CatalogItem[] }[];
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filters, setFilters] = useState({ kind: "", skill: "", maturity: "" });
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const active = !!term || Object.values(filters).some(Boolean);
  const items = sections.flatMap(section => section.items);
  const keys = Object.keys(facets) as (keyof typeof facets)[];
  const matches = (item: CatalogItem) => item.search.toLowerCase().includes(term) && keys.every(key => !filters[key] || filters[key] === item[key]);
  const repositories = new Set(items.map(item => item.repository)).size;
  const servers = items.filter(item => item.kind === "MCP server").length;
  const count = items.filter(matches).length;
  return (
    <div className="space-y-7">
      <details>
      <summary className="cursor-pointer py-3 text-sm font-semibold text-[var(--primary)]">Search and filters{active ? " · " + count + " results" : overview && ` · ${repositories} repositories · ${servers} servers`}</summary>
      <fieldset className="grid min-w-0 grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap sm:gap-4">
        <legend className="sr-only">Filter projects</legend>
        <label className="grid min-w-0 gap-1 text-sm font-medium col-span-2">Search
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            className="min-h-11 min-w-0 rounded-md border border-[var(--border)] bg-[var(--card)] p-2" />
        </label>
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
          onClick={() => { setQuery(""); setFilters({ kind: "", skill: "", maturity: "" }); }}>Reset filters</button>
        <span role="status" className="inline-flex min-h-11 items-center justify-end text-sm">{count ? `${count} results` : "No matches. Try another filter."}</span>
      </fieldset>
      </details>
      {sections.map(({ id, name, items, href }) => {
        const visible = overview && !active && !expanded[id] ? items.slice(0, 3) : items.filter(matches);
        return visible.length ? (
          <section key={id} id={id} aria-labelledby={`open-source-${id}`} className="scroll-mt-20 space-y-4">
            <div className={category ? "sr-only" : "flex flex-wrap items-center justify-between gap-x-4"}>
            <h2 id={`open-source-${id}`} className="text-xl font-semibold">{name}</h2>
            {overview && <Link className="editorial-text-link" href={href} aria-label={`Full collection of ${name} (${items.length})`}>Full collection ({items.length}) →</Link>}
            </div>
            <ul id={id + "-items"} className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${overview ? "project-overview" : ""}`}>
              {visible.map(item => <li key={item.id} className={`${item.featured ? "col-span-full" : ""} flex min-w-0 flex-col [overflow-wrap:anywhere] gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5`}>{item.content}</li>)}
            </ul>
            {overview && !active && items.length > 3 && (
              <button type="button" className="editorial-text-link min-h-11" aria-expanded={!!expanded[id]}
                aria-controls={id + "-items"} onClick={() => setExpanded(prev => ({ ...prev, [id]: !prev[id] }))}>
                {expanded[id] ? "Show less" : `Show ${items.length - 3} more`}
                <span className="sr-only"> in {name}</span>
              </button>
            )}
          </section>
        ) : null;
      })}
    </div>
  );
}
