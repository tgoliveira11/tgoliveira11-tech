import Link from "next/link";
import type { ReactNode } from "react";
import { ProjectLinks, PublisherLink } from "./open-source-project";
import { PublicPageShell } from "@/components/public/public-page-shell";
import {
  CURRENT_ROLE,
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
import {
  EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS,
  OPEN_SOURCE_PROJECTS,
  PUBLIC_PROJECT_GROUPS,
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

const golAircraftMaintenance = {
  id: "gol-aircraft-maintenance",
  name: "From Paper Records to a Maintenance Data Platform at GOL",
};

const caseStudies = PROFESSIONAL_PROJECTS.flatMap((project) => {
  const entry = { id: project.id, name: project.name, project };
  return project.id === "gol-multi-cloud"
    ? [entry, { ...golAircraftMaintenance, project: null }]
    : [entry];
});

const golAircraftMaintenanceCase = (
  <article aria-labelledby="gol-aircraft-maintenance-title" className="max-w-prose space-y-5">
    <header className="space-y-2">
      <h2 id="gol-aircraft-maintenance-title" className="text-xl font-semibold">
        {golAircraftMaintenance.name}
      </h2>
      <p className="text-sm text-[var(--muted)]">Lead Architect · One year</p>
    </header>
    <p>
      GOL’s aircraft maintenance teams recorded completed work on paper. Those reports captured aircraft information, the services performed, and the parts used. The stock, maintenance, and incident reporting systems held related information. Bringing these records together made it easier to review an aircraft’s maintenance history and trace a reported issue through to the work performed and the parts used.
    </p>
    <section className="space-y-2">
      <h3 className="text-lg font-semibold">My role</h3>
      <p>
        I was the architect responsible for the project. I designed the OCR workflows, the data stores, and the transformations that brought information from paper reports and existing operational systems into a shared data platform on Azure.
      </p>
    </section>
    <section className="space-y-2">
      <h3 className="text-lg font-semibold">Connecting maintenance, inventory, and incident records</h3>
      <p>
        We used OCR to extract information from historical paper reports and compared the imported data with records in the maintenance and incident reporting systems. The Azure pipelines also retrieved and transformed data from the existing stock and maintenance systems. We loaded the historical data first, then kept the platform up to date through periodic loads.
      </p>
      <p>
        The <strong>work order</strong> was the main link across the records. The aircraft registration identified the aircraft, and the code scanned in the warehouse identified the part selected for maintenance. Reported issues were recorded in a separate incident system and also appeared on the work order when associated with maintenance. This brought information about scheduled maintenance and work prompted by reported issues into the same platform.
      </p>
    </section>
    <section className="space-y-2">
      <h3 className="text-lg font-semibold">Moving from paper to electronic forms</h3>
      <p>
        Once the historical reports had been digitized, electronic forms began feeding new maintenance records into the Azure platform. The rollout took place in stages. By the end of the project, electronic forms had replaced paper reports across the maintenance operation in scope.
      </p>
    </section>
    <section className="space-y-2">
      <h3 className="text-lg font-semibold">Analyzing which parts were replaced together</h3>
      <p>
        The consolidated data made it possible to use machine learning to identify patterns of parts being replaced together. For example, the analysis could identify cases where replacing one part was frequently accompanied by replacing another. The work order connected those replacement records to the associated incident where one existed, so the patterns could be examined in the context of the reported issue and the service performed.
      </p>
      <p>
        The change I observed was practical. Maintenance teams could consult the history of an individual aircraft more easily and cross-reference reported issues with the work performed and the parts used. The staged transition to electronic forms also gave the platform an ongoing source of maintenance records after the historical digitization was complete.
      </p>
    </section>
  </article>
);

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
      <nav aria-labelledby="case-study-index-title" className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 print:hidden">
        <h2 id="case-study-index-title" className="text-lg font-semibold">Case study index</h2>
        <ol className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
          {caseStudies.map(({ id, name }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`${linkClass} inline-flex min-h-10 items-center py-1`}
                data-analytics-event="case_study_index_click"
                data-analytics-component="case_study_index"
              >
                {name}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <ul className="space-y-8">
        {caseStudies.map(({ id, project }) => {
          if (!project) {
            return (
              <li key={id} id={id} tabIndex={-1} className="scroll-mt-24">
                {golAircraftMaintenanceCase}
              </li>
            );
          }

          const writing = writingFor(project.relatedWritingId);
          return (
            <li key={id} id={id} tabIndex={-1} className="scroll-mt-24">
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
    <div className="space-y-10">
      {Object.entries(PUBLIC_PROJECT_GROUPS).map(([group, heading]) => (
        <section key={group} id={group} aria-labelledby={`open-source-${group}`} className="scroll-mt-20 space-y-4">
          <h2 id={`open-source-${group}`} className="text-xl font-semibold">{heading}</h2>
          {group === "mcp-servers" && (
            <p>Model Context Protocol servers that give AI agents access to specialized tools and structured data.</p>
          )}
          <ul className="grid gap-4 sm:grid-cols-2 [&>li:only-child]:col-span-full">
            {OPEN_SOURCE_PROJECTS.filter((project) => project.group === group).map((project) => (
              <li key={project.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
                <h3 className="text-lg font-semibold">
                  {project.website ? project.name : <a
                    href={project.url}
                    className={linkClass}
                    data-analytics-event="github_cta_click"
                    data-analytics-component="open_source"
                  >
                    {project.name}
                  </a>}
                </h3>
                <p className="text-sm text-[var(--muted)]">
                  {project.license ?? "Public source · no license identified"}
                  {project.interfaces?.map((name) => ` · ${name}`)}
                  {project.website && (
                    <span className="ml-1 inline-block">· Reviewed <time dateTime={project.readmeReviewedOn}>{project.readmeReviewedOn}</time></span>
                  )}
                </p>
                <p>{project.description}</p>
                <p className="text-sm text-[var(--muted)]">{project.usage}</p>
                <ProjectLinks project={project} surface="portfolio" />
              </li>
            ))}
            {group === "mcp-servers" && OPEN_SOURCE_PROJECTS.map(({ id, publisher, license }) => publisher && (
              <li key={id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
                <h3 className="text-lg font-semibold">{publisher.name}</h3>
                <p className="text-sm text-[var(--muted)]">{license} · MCP · Markdown</p>
                <p>{publisher.description}</p>
                <p className="text-sm text-[var(--muted)]">{publisher.policy}</p>
                <PublisherLink guide={publisher.guide} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section aria-labelledby="external-contributions-heading" className="space-y-4">
        <h2 id="external-contributions-heading" className="text-xl font-semibold">Contributions to other projects</h2>
        {EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS.length > 0 ? (
          <ul className="space-y-4">
            {EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS.map((contribution) => (
              <li key={contribution.url}>
                <h3 className="font-semibold">
                  <a href={contribution.url} className={linkClass}>{contribution.title}</a>
                </h3>
                <p className="text-sm text-[var(--muted)]">{contribution.repository} · {contribution.status}</p>
                <p>{contribution.description}</p>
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
            <Link href="/resume" className="editorial-text-link"
              data-analytics-event="professional_nav_click" data-analytics-component="professional_contact"
              data-analytics-source="recruiter_top">
              View résumé <span aria-hidden="true">→</span>
            </Link>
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
