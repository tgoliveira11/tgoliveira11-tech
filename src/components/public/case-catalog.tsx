import { profilePrefetch } from "@/modules/public/profile-prefetch";
import Link from "next/link";
import { CASES, COMPETENCIES } from "@/modules/public/case-studies";
import { CaseFilters } from "./case-filters";

function CaseCard({ item }: { item: typeof CASES[number] }) {
  return (
    <li id={item.id} tabIndex={-1} className="flex scroll-mt-24 flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
      <p className="editorial-kicker">{item.company}</p>
      <h3 className="text-2xl font-semibold">{item.title}</h3>
      <p className="text-sm text-[var(--muted)]">{item.skills.join(" · ")}</p>
      <p>{item.ownership}</p>
      <p className="border-l-2 border-[var(--primary)] pl-3">{item.impact}</p>
      <Link prefetch={profilePrefetch()} href={`/projects/${item.id}`} className="editorial-text-link mt-auto self-start"
        aria-label={`Read case study — ${item.title}`} data-analytics-event="case_study_index_click"
        data-analytics-component="case_study_index">
        Read case study <span aria-hidden="true">→</span>
      </Link>
    </li>
  );
}

const showCompetencyFilters = false;

export function CaseCatalog() {
  if (!showCompetencyFilters) {
    return (
      <section aria-labelledby="case-study-index-title">
        <h2 id="case-study-index-title" className="sr-only">All case studies</h2>
        <ul className="grid gap-5 md:grid-cols-2">
          {CASES.map(item => <CaseCard key={item.id} item={item} />)}
        </ul>
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-labelledby="case-study-index-title">
      <h2 id="case-study-index-title" className="text-xl font-semibold">Explore by competency</h2>
      <CaseFilters options={COMPETENCIES} entries={CASES.map(item => ({
        id: item.id, skills: item.skills, card: <CaseCard key={item.id} item={item} />,
      }))} />
    </section>
  );
}

const selected = ["enterprise-ai", "gol-aircraft-maintenance", "b2b-mobility", "gol-multi-cloud"];

export function SelectedCases() {
  return (
    <section className="editorial-section" aria-labelledby="selected-case-heading" id="selected-work">
      <div className="editorial-section-heading">
        <h2 className="editorial-display" id="selected-case-heading">Selected Case Studies</h2>
        <Link prefetch={profilePrefetch()} href="/projects" className="editorial-text-link" data-analytics-event="professional_nav_click"
          data-analytics-component="professional_page">View all case studies →</Link>
      </div>
      <ul className="grid gap-5 md:grid-cols-2">
        {selected.map(id => <CaseCard key={id} item={CASES.find(item => item.id === id)!} />)}
      </ul>
    </section>
  );
}
