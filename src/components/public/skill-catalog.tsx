"use client";

import { ConsultingLink } from "./consulting-link";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { skillCatalog } from "@/modules/public/skill-catalog";

export function SkillCatalog({ groups }: { groups: typeof skillCatalog }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = groups.map(group => ({
    ...group,
    items: group.items.filter(item => [group.name, item.name, item.keywords, item.description,
      ...item.labels, ...item.links.map(link => link.label)].join(" ").toLowerCase().includes(term)),
  })).filter(group => group.items.length);
  const count = results.reduce((n, group) => n + group.items.length, 0);

  useEffect(() => {
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      const panel = target?.closest<HTMLDetailsElement>("details[data-skills]");
      if (panel && target) {
        panel.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <input aria-label="Search skills and projects" type="search" value={query}
        placeholder="Search skills or projects" onChange={event => setQuery(event.target.value)}
        className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 sm:w-80" />
      {query && <button type="button" className="editorial-text-link min-h-11" onClick={() => setQuery("")}>Clear</button>}
      <span role="status" className="text-sm text-[var(--muted)]">{count ? `${count} skill${count === 1 ? "" : "s"} across ${results.length} area${results.length === 1 ? "" : "s"}` : "No matches. Try a technology or project name."}</span>
    </div>
    {results.map(group => (
      <details key={group.id + Boolean(term)} data-skills id={group.id} open={term ? true : undefined}
        className="group scroll-mt-48 rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold leading-snug">{group.name}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{group.summary}</p>
          </div>
          <span className="text-sm tabular-nums text-[var(--muted)]">{group.items.length}</span>
          <span aria-hidden className="text-xl text-[var(--primary)] group-open:rotate-45">+</span>
        </summary>
        <ul className="grid gap-x-7 px-4 sm:px-5 md:grid-cols-2">
          {group.items.map(item => (
            <li key={item.id} id={item.id} className="min-w-0 scroll-mt-48 space-y-2 border-t border-[var(--border)] py-5 [overflow-wrap:anywhere]">
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-sm font-medium text-[var(--primary)]">{item.labels.join(" · ")}</p>
              <p className="text-sm leading-relaxed">{item.description}</p>
              <p className="text-sm text-[var(--muted)]">{item.keywords}</p>
              {item.dates && <p className="text-xs text-[var(--muted)]">Role context · {item.dates}</p>}
              <div className="flex flex-wrap gap-x-4">
                {item.links.map(link => <Link key={link.href} href={link.href} prefetch={false}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline underline-offset-4">{link.label}</Link>)}
              </div>
            </li>
          ))}
        </ul>
        <div className="px-5 pb-4">
          <ConsultingLink service={group.id === "enterprise-ai" ? "ai-agent-integration" :
            group.id === "multi-cloud" ? "cloud-cost-optimization" :
            group.id === "security" ? "security-and-privacy" :
            group.id === "leadership" ? "fractional-cto" :
            group.id === "delivery" ? "delivery-recovery" :
            group.id === "software" ? "software-architecture" : "custom-software-development"}>
            Discuss a project in this area
          </ConsultingLink>
        </div>
      </details>
    ))}
  </div>;
}
