"use client";

import { useEffect, useState, type ReactNode } from "react";

type Entry = { id: string; skills: string[]; card: ReactNode };

export function CaseFilters({ options, entries }: { options: readonly string[]; entries: Entry[] }) {
  const [selected, setSelected] = useState("All");
  const visible = entries.filter(entry => selected === "All" || entry.skills.includes(selected));

  useEffect(() => {
    function restoreAnchor() {
      const id = location.hash.slice(1);
      if (entries.some(entry => entry.id === id) && !document.getElementById(id)) {
        setSelected("All");
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      }
    }
    window.addEventListener("hashchange", restoreAnchor);
    return () => window.removeEventListener("hashchange", restoreAnchor);
  }, [entries]);

  return (
    <>
      <div role="group" aria-label="Filter case studies" className="flex flex-wrap gap-2">
        {["All", ...options].map(skill => (
          <button key={skill} type="button" aria-pressed={selected === skill} onClick={() => setSelected(skill)}
            className="min-h-11 cursor-pointer rounded-full border border-[var(--border)] px-4 text-sm hover:underline aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)]">
            {skill}
          </button>
        ))}
      </div>
      <p role="status" className="text-sm text-[var(--muted)]">{visible.length} of {entries.length} case studies</p>
      <ul className="grid gap-5 md:grid-cols-2">{visible.map(entry => entry.card)}</ul>
    </>
  );
}
