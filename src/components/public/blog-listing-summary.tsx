"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { formatPublishedPostCount } from "@/modules/public/public-display";

const labels = { categories: "Categories", tags: "Tags" };
type Group = keyof typeof labels;
type Topic = { name: string; slug: string; postCount: number };

export function BlogListingSummary({ totalPublishedPosts, selected, categories, tags }: {
  selected?: { key: "category" | "tag"; name: string; slug: string };
  totalPublishedPosts: number; categories: Topic[]; tags: Topic[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const bar = useRef<HTMLElement>(null);
  const [active, setActive] = useState<Group | null>(null);
  const [query, setQuery] = useState("");
  const trigger = useRef<HTMLButtonElement | null>(null);
  const term = query.trim().toLowerCase();
  const items = active === "categories" ? categories : tags.filter(tag => tag.name.toLowerCase().includes(term));

  function apply(slug?: string) {
    const key = active === "categories" ? "category" : "tag";
    const href = slug ? "/blog?" + new URLSearchParams({ [key]: slug }) : "/blog";
    setActive(null);
    setQuery("");
    trigger.current?.focus({ preventScroll: true });
    if (bar.current && bar.current.getBoundingClientRect().top < 120) {
      bar.current.scrollIntoView({ block: "start" });
    }
    startTransition(() => router.push(href, { scroll: false }));
  }

  return (
    <nav ref={bar} className="scroll-mt-32" aria-label="Browse insights" onKeyDown={event => {
      if (active && event.key === "Escape") {
        setActive(null);
        setQuery("");
        trigger.current?.focus();
      }
    }}>
      <div className="section-links items-center">
        {(["categories", "tags"] as const).map(group => (
          <button key={group} type="button" aria-expanded={active === group} aria-controls="insights-topics"
            className="inline-flex min-h-11 items-center gap-1 border-b-2 border-transparent text-sm font-medium text-[var(--primary)] hover:underline aria-expanded:border-current aria-expanded:text-[var(--foreground)]"
            onClick={event => {
              trigger.current = event.currentTarget;
              setActive(active === group ? null : group);
              setQuery("");
            }}>
            {labels[group]} <span aria-hidden="true" className={active === group ? "rotate-180" : ""}>⌄</span>
          </button>
        ))}
        <span role="status" className="ml-auto text-sm text-[var(--muted)]">{pending ? "Updating…" : formatPublishedPostCount(totalPublishedPosts)}</span>
      </div>
      <div id="insights-topics" hidden={!active}>
        {active && <div className="space-y-3 rounded-b-xl border border-t-0 border-[var(--border)] bg-[var(--card)] p-4">
          {active === "tags" && <input type="search" aria-label="Find a tag" placeholder="Find a tag"
            value={query} onChange={event => setQuery(event.target.value)}
            className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 sm:max-w-sm" />}
          {items.length ? <ul key={active} className="grid max-h-[40dvh] gap-x-4 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:grid-cols-3">
            {items.map(item => <li key={item.slug}>
              <button type="button" onClick={() => apply(item.slug)}
                aria-pressed={selected?.slug === item.slug && selected.key === (active === "categories" ? "category" : "tag")}
                className="flex min-h-11 w-full items-center text-left aria-pressed:bg-[var(--surface-subtle)] justify-between gap-2 rounded-md px-2 text-sm hover:text-[var(--primary)] hover:underline focus-visible:outline-offset-[-2px]">
                <span className="[overflow-wrap:anywhere]">{item.name}</span>
                <span className="text-xs text-[var(--muted)]">{item.postCount}</span>
              </button>
            </li>)}
          </ul> : <p role="status" className="text-sm">{term ? "No matching tags." : "No topics available yet."}</p>}
        </div>}
      </div>
      {selected && <div className="flex flex-wrap items-center gap-x-4 pt-2 text-sm">
        <span className="font-medium [overflow-wrap:anywhere]">{selected.key === "tag" ? "#" : ""}{selected.name}</span>
        <button className="editorial-text-link" type="button" onClick={() => apply()}>Clear filter ×</button>
      </div>}
    </nav>
  );
}
