import { CareerTimeline, ExecutiveResume } from "./career-pages";
import { resumeHeadline } from "@/modules/public/career";
import { CaseCatalog } from "./case-catalog";
import Link from "next/link";
import type { ReactNode } from "react";
import { Illustration, ProjectNav, SolutionCatalog } from "./open-source-project";
import { PublicPageShell } from "@/components/public/public-page-shell";
import {
  CURRENT_ROLE,
  LEADERSHIP_HEADLINE,
  PRACTICE_LABELS,
  PROFESSIONAL_EXPERIENCE,
  PROFESSIONAL_PAGES,
  PROFESSIONAL_PROFILE,
  PROFESSIONAL_SKILL_GROUPS,
  buildProfessionalPageJsonLd,
  formatYearMonth,
  type ProfessionalPageKey,
} from "@/modules/public/professional-profile";
import {
  EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS,
} from "@/modules/public/open-source-portfolio";

function stringifyJsonLd(jsonLd: Record<string, unknown> | Record<string, unknown>[]): string {
  return JSON.stringify(jsonLd).replace(/</g, "\\u003c");
}

const linkClass =
  "text-[var(--primary)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

function ExperienceLink({ id }: { id: (typeof PROFESSIONAL_EXPERIENCE)[number]["id"] }) {
  const role = PROFESSIONAL_EXPERIENCE.find((experience) => experience.id === id);

  return (
    <Link href={`/experience#${id}`} className={linkClass}>
      {role?.organization ?? id}
    </Link>
  );
}

function ContactDetails() {
  return (
    <div className="space-y-3">
      <p>{PROFESSIONAL_PROFILE.availability.statement}</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        <li>
          <a
            target="_blank" rel="noopener noreferrer" href={PROFESSIONAL_PROFILE.profiles.linkedIn}
            className={linkClass}
            data-analytics-event="linkedin_cta_click"
            data-analytics-component="professional_contact"
          >
            Connect on LinkedIn <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a
            target="_blank" rel="noopener noreferrer" href={PROFESSIONAL_PROFILE.profiles.github}
            className={linkClass}
            data-analytics-event="github_cta_click"
            data-analytics-component="professional_contact"
          >
            View GitHub ↗<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      </ul>
    </div>
  );
}

const pageContent: Record<ProfessionalPageKey, ReactNode> = {
  experience: <CareerTimeline />,
  skills: (
    <div className="space-y-8">
      {PROFESSIONAL_SKILL_GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-semibold">{group.name}</h2>
          <p>{group.summary}</p>
          <ul className="space-y-4">
            {group.items.map((item) => (
              <li key={item.id} id={item.id}>
                <h3 className="font-semibold">{item.name}</h3>
                <p>{item.practice.map((practice) => PRACTICE_LABELS[practice]).join(" · ")}</p>
                {item.lastKnown ? (
                  <p className="text-sm text-[var(--muted)]">
                    Last known: {formatYearMonth(item.lastKnown.start)}
                    {" – "}
                    {item.lastKnown.end ? formatYearMonth(item.lastKnown.end) : "present"}. {item.lastKnown.basis}
                  </p>
                ) : null}
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {item.aliases.map((alias) => (
                    <li key={alias.value}>
                      {alias.value}: {alias.meaning}
                    </li>
                  ))}
                </ul>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                  {item.experienceIds.map((id) => (
                    <li key={id}>
                      <ExperienceLink id={id} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  ),
  projects: <CaseCatalog />,
  resume: <ExecutiveResume />,
  recruiters: (
    <div className="editorial-recruiter-content">
      <section className="editorial-recruiter-panel col-span-full">
        <h2>Where I can contribute</h2>
        <div className="grid gap-6 py-4 md:grid-cols-3">
          {[
            ["Engineering Leadership", "Build distributed teams, set technical direction and connect engineering priorities to business goals.", "Head of Engineering · Engineering Director · Engineering Manager"],
            ["Enterprise AI & Platforms", "Take AI systems from prototype to production with evaluation, observability and operational ownership.", "AI Engineering Lead · Platform Engineering Leader"],
            ["Architecture & Delivery", "Coordinate platform migrations, integration risks and delivery across teams and cloud providers.", "Senior Solutions Architect · Technical Program Manager"],
          ].map(([title, value, roles]) => (
            <div key={title} className="space-y-2 border-t border-[var(--border)] pt-4">
              <h3 className="font-semibold">{title}</h3>
              <p>{value}</p>
              <p className="text-sm text-[var(--muted)]">Roles · {roles}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="editorial-role-card">
        <h2 className="editorial-kicker">Current employment</h2>
        <p className="editorial-role-title">{CURRENT_ROLE.title}</p>
        <p className="editorial-role-company">{CURRENT_ROLE.organization}</p>
        <p>I lead a team of {CURRENT_ROLE.team.size} across India and the US, with responsibility for people development, technical direction and delivery of enterprise AI systems.</p>
      </section>
      <section className="editorial-recruiter-panel">
        <h2>Languages and availability</h2>
        <dl className="editorial-language-list">
          {PROFESSIONAL_PROFILE.languages.map((language) => (
            <div key={language.code}><dt>{language.name}</dt><dd>{language.proficiency}</dd></div>
          ))}
        </dl>
        <p>{PROFESSIONAL_PROFILE.availability.statement}.</p>
      </section>
    </div>
  ),
  openSource: (
    <div className="space-y-6">
      <ProjectNav current="/open-source" />
      <SolutionCatalog scope="source" />
      <p>See the <Link href="/portfolio" className={linkClass}>full catalogue</Link> for projects without a confirmed license.</p>
      <section aria-labelledby="external-contributions-heading" className="space-y-4">
        <h2 id="external-contributions-heading" className="text-xl font-semibold">Contributions to other projects</h2>
        {EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS.length > 0 ? (
          <ul className="space-y-4">
            {EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS.map((contribution) => (
              <li key={contribution.url} className="grid items-center gap-5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:grid-cols-[14rem_1fr]">
                <Illustration {...contribution.illustration} />
                <div className="min-w-0 space-y-2">
                  <h3 className="font-semibold">
                    <a href={contribution.url} className={linkClass} target="_blank" rel="noopener noreferrer">
                      {contribution.title} ↗<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                  <p className="text-sm text-[var(--muted)]">{contribution.repository} · {contribution.status}</p>
                  <p>{contribution.description}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[var(--muted)]">No external contributions are currently featured.</p>
        )}
      </section>
    </div>
  ),
  contact: <ContactDetails />,
};

export function ProfessionalPageBody({ page, baseUrl }: { page: ProfessionalPageKey; baseUrl: string }) {
  const details = PROFESSIONAL_PAGES[page];
  const structuredData = buildProfessionalPageJsonLd(page, baseUrl);
  const resume = page === "resume";

  const recruiters = page === "recruiters";
  const profileNav = (
    <nav aria-label="Professional profile" className="print:hidden">
      <ul className="section-links">
        {[PROFESSIONAL_PAGES.experience, PROFESSIONAL_PAGES.skills, PROFESSIONAL_PAGES.resume, PROFESSIONAL_PAGES.contact].map(({ path, label }) => (
          <li key={path}>
            <Link
              href={path}
              aria-current={path === details.path ? "page" : undefined}
              className={linkClass}
              data-analytics-event="professional_nav_click"
              data-analytics-component="professional_page"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <PublicPageShell className={recruiters ? "editorial-recruiter" : resume ? "executive-resume" : ""}>
      <header className={recruiters ? "editorial-recruiter-intro" : "public-page-hero space-y-2"}>
        {recruiters && <p className="editorial-kicker">For Recruiters</p>}
        <h1 className={recruiters ? "editorial-display" : "section-title"}>
          {resume ? PROFESSIONAL_PROFILE.name : recruiters ? LEADERSHIP_HEADLINE : details.label}
        </h1>
        <p className={recruiters ? "editorial-lead" : "max-w-[85ch] text-base leading-relaxed text-[var(--muted)]"}>{resume ? resumeHeadline : details.description}</p>
        {recruiters && (
          <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="https://calendar.app.google/2A6jcwsf55462cQS9"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-button editorial-button-primary"
              data-analytics-event="recruiter_booking_click"
              data-analytics-component="professional_contact"
              data-analytics-source="recruiter_top"
            >
              Schedule an introduction <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a target="_blank" rel="noopener noreferrer" href={PROFESSIONAL_PROFILE.profiles.linkedIn} className="editorial-button editorial-button-secondary"
              data-analytics-event="linkedin_cta_click" data-analytics-component="professional_contact"
              data-analytics-source="recruiter_top">
              Connect on LinkedIn <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/resume" className="editorial-text-link"
              data-analytics-event="professional_nav_click" data-analytics-component="professional_contact"
              data-analytics-source="recruiter_top">
              View résumé <span aria-hidden="true">→</span>
            </Link>
            {Object.entries({ experience: "Explore experience", projects: "View selected case studies" }).map(([path, label]) => (
              <Link key={path} href={"/" + path} className="editorial-text-link" data-analytics-event="professional_nav_click"
                data-analytics-component="professional_contact" data-analytics-source="recruiter_top">{label} →</Link>
            ))}
          </div>
        )}
      </header>
      {["experience", "skills", "resume", "contact"].includes(page) && profileNav}
      {pageContent[page]}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd(structuredData) }} />
    </PublicPageShell>
  );
}
