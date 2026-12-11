import Link from "next/link";
import type { ReactNode } from "react";
import { PublicPageShell } from "@/components/public/public-page-shell";
import {
  CURRENT_ROLE,
  OPEN_SOURCE_PROJECTS,
  PRACTICE_LABELS,
  PROFESSIONAL_EXPERIENCE,
  PROFESSIONAL_PAGES,
  PROFESSIONAL_PROFILE,
  PROFESSIONAL_PROJECTS,
  PROFESSIONAL_SKILL_GROUPS,
  PROFILE_JSON_PATH,
  PUBLISHED_WRITING,
  buildProfessionalPageJsonLd,
  formatYearMonth,
  type ProfessionalPageKey,
} from "@/modules/public/professional-profile";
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
          <p>{role.location}</p>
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

function ContactDetails({ showLocation = true, linkedInSource }: {
  showLocation?: boolean;
  linkedInSource?: "recruiter_bottom";
}) {
  return (
    <div className="space-y-3">
      {showLocation && (
        <>
          <p>{PROFESSIONAL_PROFILE.location.city}, {PROFESSIONAL_PROFILE.location.country}</p>
          <p>{PROFESSIONAL_PROFILE.availability.statement}</p>
          <p>Availability start date: not stated.</p>
        </>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        <li>
          <a
            href={PROFESSIONAL_PROFILE.profiles.linkedIn}
            className={linkClass}
            data-analytics-event="linkedin_cta_click"
            data-analytics-component="professional_contact"
            data-analytics-source={linkedInSource}
          >
            Connect on LinkedIn
          </a>
        </li>
        <li>
          <a
            href={PROFESSIONAL_PROFILE.profiles.github}
            className={linkClass}
            data-analytics-event="github_cta_click"
            data-analytics-component="professional_contact"
          >
            View GitHub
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

function writingFor(id: string | null) {
  if (!id) {
    return null;
  }

  const writing = Object.entries(PUBLISHED_WRITING).find(([key]) => key === id);
  return writing ? writing[1] : null;
}

const pageContent: Record<ProfessionalPageKey, ReactNode> = {
  experience: <ExperienceList headingLevel="h2" />,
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
  projects: (
    <div className="space-y-8">
      <p>These case studies are self-reported. Linked articles are context, and illustrative articles are labeled as such.</p>
      <ul className="space-y-8">
        {PROFESSIONAL_PROJECTS.map((project) => {
          const writing = writingFor(project.relatedWritingId);
          return (
            <li key={project.id} id={project.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold">{project.name}</h2>
              <dl className="my-3 grid gap-x-4 gap-y-2 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <dt className="font-medium">Problem</dt>
                <dd>{project.problem}</dd>
                <dt className="font-medium">Responsibility</dt>
                <dd>{project.responsibility}</dd>
                <dt className="font-medium">Approach</dt>
                <dd>{project.approach}</dd>
                <dt className="font-medium">Technology</dt>
                <dd>{project.technologies.join(", ")}</dd>
                <dt className="font-medium">Outcome</dt>
                <dd>{project.outcome}</dd>
                <dt className="font-medium">Limitations</dt>
                <dd>{project.limitations}</dd>
              </dl>
              <ExperienceLink id={project.experienceId} />
              {writing ? (
                <p className="mt-2">
                  {writing.relationship}{" "}
                  <Link href={writing.path} className={linkClass}>
                    {writing.label}
                  </Link>
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  ),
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
      <section className="editorial-role-card">
        <h2 className="editorial-kicker">Current employment</h2>
        <p className="editorial-role-title">{CURRENT_ROLE.title}</p>
        <p className="editorial-role-company">{CURRENT_ROLE.organization}</p>
        <p>{CURRENT_ROLE.summary}</p>
        <p>{CURRENT_ROLE.scopeNote}</p>
      </section>
      <section className="editorial-recruiter-panel">
        <h2>Roles of interest</h2>
        <ul className="editorial-role-list">
          {PROFESSIONAL_PROFILE.targetRoles.map((role) => <li key={role}>{role}</li>)}
        </ul>
      </section>
      <section className="editorial-recruiter-panel">
        <h2>Languages and location</h2>
        <dl className="editorial-language-list">
          {PROFESSIONAL_PROFILE.languages.map((language) => (
            <div key={language.code}><dt>{language.name}</dt><dd>{language.proficiency}</dd></div>
          ))}
        </dl>
        <p>{PROFESSIONAL_PROFILE.location.city}, {PROFESSIONAL_PROFILE.location.country}</p>
        <p>{PROFESSIONAL_PROFILE.availability.statement}.</p>
      </section>
      <section className="editorial-recruiter-panel">
        <h2>Contact and resources</h2>
        <ContactDetails showLocation={false} linkedInSource="recruiter_bottom" />
        <a href={PROFILE_JSON_PATH} className={linkClass}>Machine-readable profile (JSON)</a>
      </section>
    </div>
  ),
  openSource: (
    <ul className="space-y-6">
      {OPEN_SOURCE_PROJECTS.map((project) => (
        <li key={project.id}>
          <h2 className="text-lg font-semibold">
            <a
              href={project.url}
              className={linkClass}
              data-analytics-event="github_cta_click"
              data-analytics-component="open_source"
            >
              {project.name}
            </a>
          </h2>
          <p>Role: repository owner</p>
          <p>{project.description}</p>
          <p>{project.usage}</p>
          <p className="text-sm text-[var(--muted)]">Public README reviewed on {project.readmeReviewedOn}.</p>
        </li>
      ))}
    </ul>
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
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {Object.values(PROFESSIONAL_PAGES).map(({ path, label }) => (
          <li key={path}>
            <Link
              href={path}
              aria-current={path === details.path ? "page" : undefined}
              className={linkClass}
              data-analytics-event={path === PROFESSIONAL_PAGES.recruiters.path ? "recruiter_cta_click" : "professional_nav_click"}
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
      <header className={recruiters ? "editorial-recruiter-intro" : "space-y-3"}>
        {recruiters && <p className="editorial-kicker">Hiring · Engineering leadership</p>}
        <h1 className={recruiters ? "editorial-display" : "text-4xl font-semibold tracking-tight"}>
          {resume ? PROFESSIONAL_PROFILE.name : details.label}
        </h1>
        <p className={recruiters ? "editorial-lead" : "text-[var(--muted)]"}>{details.description}</p>
        {recruiters && (
          <div className="flex flex-wrap gap-3">
            <a
              href="https://calendar.app.google/2A6jcwsf55462cQS9"
              target="_blank"
              rel="noopener"
              className="editorial-button editorial-button-primary"
              data-analytics-event="recruiter_booking_click"
              data-analytics-component="professional_contact"
              data-analytics-source="recruiter_top"
            >
              Book a 27-minute intro <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={PROFESSIONAL_PROFILE.profiles.linkedIn} className="editorial-button editorial-button-secondary"
              data-analytics-event="linkedin_cta_click" data-analytics-component="professional_contact"
              data-analytics-source="recruiter_top">
              Connect on LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </header>
      {!recruiters && profileNav}
      {pageContent[page]}
      {recruiters && <div className="editorial-recruiter-nav">{profileNav}</div>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd(structuredData) }} />
    </PublicPageShell>
  );
}
