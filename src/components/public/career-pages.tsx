import Link from "next/link";
import { CASES } from "@/modules/public/case-studies";
import { career, certifications, competencies, education, executiveSummary, languages } from "@/modules/public/career";
import { PROFESSIONAL_EXPERIENCE, PROFESSIONAL_PROFILE, PROFILE_JSON_PATH, formatYearMonth } from "@/modules/public/professional-profile";

type Role = typeof PROFESSIONAL_EXPERIENCE[number];

function Dates({ role }: { role: Role }) {
  return <span className="whitespace-nowrap text-sm tabular-nums text-[var(--muted)]">
    <time dateTime={role.start}>{formatYearMonth(role.start)}</time> – {role.end
      ? <time dateTime={role.end}>{formatYearMonth(role.end)}</time> : "Present"}
  </span>;
}

export function CareerTimeline() {
  return <ol aria-label="Employment history" className="ml-2 border-l border-[var(--border)]">
    {PROFESSIONAL_EXPERIENCE.map(role => {
      const entry = career[role.id];
      const current = role.status === "current";
      const cases = CASES.filter(item => item.experienceId === role.id ||
        (role.id === "cbyk" && item.id === "gol-aircraft-maintenance"));
      return <li key={role.id} id={role.id} className="relative pb-9 pl-6 last:pb-0 sm:pl-9">
        <span aria-hidden="true" className={`absolute top-1.5 -left-[7px] size-3 rounded-full border-2 border-[var(--primary)] ${current ? "bg-[var(--primary)]" : "bg-[var(--card)]"}`} />
        <div className="flex flex-wrap items-center gap-x-3">
          {current && <span className="editorial-kicker">Current</span>}
          <Dates role={role} />
        </div>
        <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{entry.heading}</h2>
        <p className="mt-1 text-sm font-semibold text-[var(--primary)]">{role.organization}</p>
        <p className="text-sm text-[var(--muted)]">{role.title}</p>
        <p className="mt-3 max-w-[75ch] leading-relaxed">{entry.story}</p>
        {cases.length > 0 && <ul className="mt-2 flex flex-wrap gap-x-6">
          {cases.map(item => <li key={item.id}>
            <Link className="editorial-text-link" href={`/projects/${item.id}`}
              data-analytics-component="case_study_index" data-analytics-event="case_study_index_click">
              {item.experienceId ? "Case study" : "Related case"} · {item.title} <span aria-hidden="true">→</span>
            </Link>
          </li>)}
        </ul>}
      </li>;
    })}
  </ol>;
}

export function ExecutiveResume() {
  return <article className="space-y-7">
    <section className="max-w-[80ch] space-y-3">
      <h2 className="text-xl font-semibold">Executive summary</h2>
      <p>{executiveSummary}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a download href="/resume/pdf" className="editorial-button editorial-button-primary print:hidden"
          data-analytics-component="professional_page" data-analytics-event="resume_download">Download PDF <span aria-hidden="true">↓</span></a>
        <a className="editorial-text-link" href={PROFESSIONAL_PROFILE.profiles.linkedIn} target="_blank" rel="noopener noreferrer"
          data-analytics-event="linkedin_cta_click" data-analytics-component="professional_contact">LinkedIn ↗</a>
        <a className="editorial-text-link" href={PROFESSIONAL_PROFILE.profiles.github} target="_blank" rel="noopener noreferrer"
          data-analytics-event="github_cta_click" data-analytics-component="professional_contact">GitHub ↗</a>
      </div>
    </section>
    <section>
      <h2 className="text-xl font-semibold">Core competencies</h2>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {competencies.map(label => <li className="border-l-2 border-[var(--primary)] pl-3" key={label}>{label}</li>)}
      </ul>
    </section>
    <section>
      <h2 className="text-xl font-semibold">Professional experience</h2>
      <ol className="mt-3 divide-y divide-[var(--border)]">
        {PROFESSIONAL_EXPERIENCE.map(role => <li key={role.id} id={role.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-lg font-semibold">{role.title}</h3>
            <Dates role={role} />
          </div>
          <p className="font-medium text-[var(--primary)]">{role.organization}</p>
          <ul className="mt-2 max-w-[85ch] list-disc space-y-1 pl-5">
            {career[role.id].achievements.map(line => <li key={line}>{line}</li>)}
          </ul>
        </li>)}
      </ol>
    </section>
    <div className="grid gap-6 border-t border-[var(--border)] pt-5 md:grid-cols-3">
      {Object.entries({ Education: education, Certifications: certifications, Languages: languages }).map(([title, lines]) =>
        <section key={title}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <ul className="mt-2 space-y-2 text-sm">{lines.map(line => <li key={line}>{line}</li>)}</ul>
        </section>)}
    </div>
    <a href={PROFILE_JSON_PATH} className="editorial-text-link print:hidden">Machine-readable profile (JSON)</a>
  </article>;
}
