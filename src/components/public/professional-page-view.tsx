import { CaseCatalog } from "./case-catalog";
import Link from "next/link";
import type { ReactNode } from "react";
import { Illustration, ProjectNav, SolutionCatalog } from "./open-source-project";
import { PublicPageShell } from "@/components/public/public-page-shell";
import {
  CURRENT_ROLE,
  PRACTICE_LABELS,
  PROFESSIONAL_EXPERIENCE,
  PROFESSIONAL_PAGES,
  PROFESSIONAL_PROFILE,
  PROFESSIONAL_SKILL_GROUPS,
  PROFILE_JSON_PATH,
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

function RoleDate({ start, end }: { start: string; end: string | null }) {
  return (
    <p className="text-sm text-[var(--muted)]">
      <time dateTime={start}>{formatYearMonth(start)}</time>
      {" – "}
      {end ? <time dateTime={end}>{formatYearMonth(end)}</time> : "Present"}
    </p>
  );
}

function ExperienceList({ headingLevel }: { headingLevel: "h2" | "h3" }) {
  const Heading = headingLevel;

  return (
    <ol aria-label="Employment history" className="space-y-8">
      {PROFESSIONAL_EXPERIENCE.map((role) => (
        <li key={role.id} id={role.id} className="scroll-mt-24">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-[var(--primary)]">
            {role.status === "current" ? "Current" : "Prior"}
          </p>
          <Heading className="text-lg font-semibold">{role.title}</Heading>
          <p>{role.organization}</p>
          <RoleDate start={role.start} end={role.end} />
          <p className="mt-2">{role.summary}</p>
          {"scopeNote" in role && role.scopeNote ? <p className="mt-2">{role.scopeNote}</p> : null}
          {"organizationScale" in role && role.organizationScale ? (
            <p className="mt-2">
              About {role.organizationScale.approximateProfessionals} professionals. {role.organizationScale.scope}
            </p>
          ) : null}
          {"funding" in role && role.funding ? <p className="mt-2">{role.funding.note}</p> : null}
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {role.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function ExperienceLink({ id }: { id: (typeof PROFESSIONAL_EXPERIENCE)[number]["id"] }) {
  const role = PROFESSIONAL_EXPERIENCE.find((experience) => experience.id === id);

  return (
    <Link href={`/experience#${id}`} className={linkClass}>
      {role?.organization ?? id}
    </Link>
  );
}

function ContactDetails({ showAvailability = true, linkedInSource }: {
  showAvailability?: boolean;
  linkedInSource?: "recruiter_bottom";
}) {
  return (
    <div className="space-y-3">
      {showAvailability && (
        <>
          <p>{PROFESSIONAL_PROFILE.availability.statement}</p>
          <p>Availability start date: not stated.</p>
        </>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        <li>
          <a
            target="_blank" rel="noopener noreferrer" href={PROFESSIONAL_PROFILE.profiles.linkedIn}
            className={linkClass}
            data-analytics-event="linkedin_cta_click"
            data-analytics-component="professional_contact"
            data-analytics-source={linkedInSource}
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
        <li>
          <Link href="/resume" className={linkClass}>
            Resume
          </Link>
        </li>
        <li>
          <Link href="/experience" className={linkClass}>
            Experience
          </Link>
        </li>
      </ul>
    </div>
  );
}

const pageContent: Record<ProfessionalPageKey, ReactNode> = {
  experience: (
    <div className="space-y-8">
      <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-2xl font-semibold">Engineering, architecture and product</h2>
        <p>{PROFESSIONAL_PROFILE.summary}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {Object.entries({ about: "About me", projects: "Explore case studies" }).map(([path, label]) => (
            <Link key={path} href={"/" + path} className={linkClass} data-analytics-event="professional_nav_click" data-analytics-component="professional_page">{label}</Link>
          ))}
        </div>
      </section>
      <ExperienceList headingLevel="h2" />
    </div>
  ),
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
  resume: (
    <article className="space-y-8 print:text-black">
      <p>{PROFESSIONAL_PROFILE.summary}</p>
      <p>
        {CURRENT_ROLE.title} at {CURRENT_ROLE.organization}
      </p>
      <ContactDetails />
      <section>
        <h2 className="text-lg font-semibold">Languages</h2>
        <ul>
          {PROFESSIONAL_PROFILE.languages.map((language) => (
            <li key={language.code}>
              {language.name} · {language.proficiency}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Education and certifications</h2>
        <ul className="list-disc space-y-1 pl-5">
          {PROFESSIONAL_PROFILE.education.map((item) => (
            <li key={item.id}>
              {item.program} · {item.institution}
              {item.year ? `, ${item.year}` : ""}
              {item.status === "incomplete" ? " (incomplete)" : ""}
            </li>
          ))}
          {PROFESSIONAL_PROFILE.certifications.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-[var(--muted)]">Selected certifications named on the résumé.</p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Experience</h2>
        <ExperienceList headingLevel="h3" />
      </section>
      <p>
        The PDF résumé stays private until the owner reviews contact exposure. This HTML page is the public résumé.
      </p>
      <p>
        <a href={PROFILE_JSON_PATH} className={linkClass}>
          Machine-readable profile (JSON)
        </a>
      </p>
    </article>
  ),
  recruiters: (
    <div className="editorial-recruiter-content">
      <section className="editorial-recruiter-panel col-span-full">
        <h2>Where I can contribute</h2>
        <div className="grid gap-6 py-4 md:grid-cols-3">
          {[
            ["Engineering Leadership", "Build distributed teams, set technical direction and connect engineering priorities to business goals.", "Head of Engineering · Engineering Director · Engineering Manager"],
            ["Enterprise AI & Platforms", "Take AI systems from prototype to production with evaluation, observability and operational ownership.", "AI Engineering Lead · Platform Engineering Leader"],
            ["Architecture & Delivery", "Coordinate platform migrations, integration risks and delivery across teams and cloud providers.", "Solutions Architect · Technical Program Manager"],
          ].map(([title, value, roles]) => (
            <div key={title} className="space-y-2 border-t border-[var(--border)] pt-4">
              <h3 className="font-semibold">{title}</h3>
              <p>{value}</p>
              <p className="text-sm text-[var(--muted)]">Example roles · {roles}</p>
            </div>
          ))}
        </div>
        <details>
          <summary className="cursor-pointer font-semibold">Roles of interest</summary>
          <ul className="editorial-role-list">{PROFESSIONAL_PROFILE.targetRoles.map(role => <li key={role}>{role}</li>)}</ul>
        </details>
      </section>
      <section className="editorial-role-card">
        <h2 className="editorial-kicker">Current employment</h2>
        <p className="editorial-role-title">{CURRENT_ROLE.title}</p>
        <p className="editorial-role-company">{CURRENT_ROLE.organization}</p>
        <p>{CURRENT_ROLE.summary}</p>
        <p>{CURRENT_ROLE.scopeNote}</p>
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
      <section className="editorial-recruiter-panel col-span-full">
        <h2>Contact and resources</h2>
        <ContactDetails showAvailability={false} linkedInSource="recruiter_bottom" />
        <a href={PROFILE_JSON_PATH} className={linkClass}>Machine-readable profile (JSON)</a>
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
  contact: (
    <div className="space-y-4">
      <ContactDetails />
      <p>There is no contact form and no published email address on this page.</p>
    </div>
  ),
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
    <PublicPageShell className={recruiters ? "editorial-recruiter" : ""}>
      <header className={recruiters ? "editorial-recruiter-intro" : "public-page-hero space-y-2"}>
        {recruiters && <p className="editorial-kicker">For Recruiters</p>}
        <h1 className={recruiters ? "editorial-display" : "section-title"}>
          {resume ? PROFESSIONAL_PROFILE.name : recruiters ? "Engineering & Technology Leadership | Enterprise AI" : details.label}
        </h1>
        <p className={recruiters ? "editorial-lead" : "max-w-[85ch] text-base leading-relaxed text-[var(--muted)]"}>{details.description}</p>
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
      {recruiters && <div className="editorial-recruiter-nav">{profileNav}</div>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd(structuredData) }} />
    </PublicPageShell>
  );
}
