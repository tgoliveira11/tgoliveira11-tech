import Link from "next/link";
import { ABOUT_PAGE_CONTENT } from "@/modules/public/about-content";

const primaryButtonClass =
  "inline-flex items-center justify-center rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-[var(--on-primary)] transition hover:bg-[var(--primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--background)] px-5 py-2.5 text-sm font-medium transition hover:border-[var(--primary)] hover:text-[var(--primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

const profileLinkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

export function AboutCtaLinks({ showContentLinks = true }: { showContentLinks?: boolean }) {
  const { projects, blog, profileLinks } = ABOUT_PAGE_CONTENT.ctas;
  const linkedInLink = profileLinks.find((link) => link.label === "LinkedIn");
  const githubLink = profileLinks.find((link) => link.label === "GitHub");
  const socialClass = showContentLinks ? profileLinkClass : secondaryButtonClass;
  const socialGroupClass = showContentLinks
    ? "flex flex-wrap items-center gap-x-5 gap-y-2"
    : "flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center";

  return (
    <div className="space-y-3">
      {showContentLinks && (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href={projects.href}
            className={primaryButtonClass}
            data-analytics-event="about_work_cta_click"
            data-analytics-component="about_cta"
          >
            {projects.label}
          </Link>
          <Link
            prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href={blog.href}
            className={secondaryButtonClass}
            data-analytics-event="about_cta_click"
            data-analytics-component="about_cta"
          >
            {blog.label}
          </Link>
        </div>
      )}
      <div className={socialGroupClass}>
        {linkedInLink ? (
          <a
            href={linkedInLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className={socialClass}
            data-analytics-event="linkedin_cta_click"
            data-analytics-component="about_cta"
          >
            Connect on LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
        {githubLink ? (
          <a
            href={githubLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className={socialClass}
            data-analytics-event="github_cta_click"
            data-analytics-component="about_cta"
          >
            View GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}
