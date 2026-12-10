import { PROFESSIONAL_PAGES } from "@/modules/public/professional-profile";
import Link from "next/link";
import { HOME_HERO_CONTENT, PUBLIC_PROFILE_LINKS } from "@/modules/public/author-profile";

const primaryButtonClass =
  "inline-flex items-center justify-center rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--background)] px-5 py-2.5 text-sm font-medium transition hover:border-[var(--primary)] hover:text-[var(--primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

export function HomeHero({ primaryPostsHref }: { primaryPostsHref: string }) {
  const linkedInLink = PUBLIC_PROFILE_LINKS.find((link) => link.label === "LinkedIn");

  return (
    <section
      aria-labelledby="home-hero-heading"
      className="public-hero relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-7 sm:rounded-2xl sm:px-10 sm:py-12 lg:py-14"
    >
      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="text-center lg:text-left">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--primary)] sm:tracking-[0.2em]">
            {HOME_HERO_CONTENT.eyebrow}
          </p>
          <h1
            id="home-hero-heading"
            className="mt-4 break-words text-[2rem] font-semibold leading-tight tracking-tight text-balance sm:text-5xl"
          >
            {HOME_HERO_CONTENT.title}
          </h1>
          <p className="mt-4 text-base font-medium text-[var(--foreground)] sm:text-lg">
            {HOME_HERO_CONTENT.roleLine}
          </p>
          <p className="mt-5 text-lg leading-relaxed text-[var(--muted)] sm:text-xl text-pretty">
            {HOME_HERO_CONTENT.subtitle}
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--muted)] sm:text-lg text-pretty lg:max-w-none">
            {HOME_HERO_CONTENT.secondaryParagraph}
          </p>
          <ul className="mt-6 grid gap-3 text-left sm:grid-cols-2" aria-label="Professional facts">
            {HOME_HERO_CONTENT.facts.map((fact) => (
              <li key={fact.id} className="rounded-lg border border-[var(--border)] bg-[var(--background)]/80 p-3">
                <p className="text-sm font-semibold text-[var(--foreground)]">{fact.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{fact.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
            <Link
              href="/recruiters"
              className={`${primaryButtonClass} min-w-0`}
              data-analytics-event="recruiter_cta_click"
              data-analytics-component="home_hero"
            >
              For recruiters
            </Link>
            <Link
              href={primaryPostsHref}
              className={`${secondaryButtonClass} min-w-0`}
              data-analytics-event="home_explore_work_click"
              data-analytics-component="home_hero"
            >
              Explore articles
            </Link>
            {linkedInLink ? (
              <a
                href={linkedInLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${secondaryButtonClass} min-w-0`}
                data-analytics-event="linkedin_cta_click"
                data-analytics-component="home_hero"
              >
                Connect on LinkedIn
              </a>
            ) : null}
          </div>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 lg:justify-start" aria-label="Professional resources">
            {Object.values(PROFESSIONAL_PAGES).filter(({ path }) => path !== "/recruiters").map(({ path, label }) => (
              <li key={path}>
                <Link href={path} className="text-[var(--primary)] underline underline-offset-4"
                  data-analytics-event="professional_nav_click" data-analytics-component="home_hero">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ul
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          aria-label="Topics covered on this blog"
        >
          {HOME_HERO_CONTENT.highlights.map((highlight) => (
            <li
              key={highlight.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/80 p-5 text-left shadow-[var(--shadow-sm)]"
            >
              <h2 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
                {highlight.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {highlight.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
