import { PROFESSIONAL_PAGES } from "@/modules/public/professional-profile";
import Link from "next/link";
import type { BlogConfig } from "@/modules/public/blog-config";
import { POSTFORGE_SITE_URL } from "@/modules/public/postforge-meta";
import {
  getPublicSiteTitle,
  PUBLIC_SITE_CONFIG,
} from "@/modules/public/public-site-config";
import { PUBLIC_AUTHOR_PROFILE } from "@/modules/public/author-profile";
import { PUBLIC_CONTENT_MAX_WIDTH_CLASS } from "./public-layout-constants";

const groups = [
  { title: "Profile", links: [
    { path: "/about", label: "About" },
    PROFESSIONAL_PAGES.resume,
    PROFESSIONAL_PAGES.recruiters,
  ] },
  { title: "Work", links: [
    PROFESSIONAL_PAGES.projects,
    { path: "/portfolio", label: "Projects" },
    { path: "/consulting", label: "Consulting" },
    { path: "/blog", label: "Insights" },
  ] },
];

const linkStyle = "inline-flex min-h-11 items-center hover:text-[var(--primary)] hover:underline underline-offset-4";
const headingStyle = "mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--primary)]";

export function SiteFooter({ config }: { config: BlogConfig }) {
  const siteTitle = getPublicSiteTitle(config);
  const { showDescription, compact } = PUBLIC_SITE_CONFIG.footer;

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--card)] print:hidden">
      <div
        className={`mx-auto ${PUBLIC_CONTENT_MAX_WIDTH_CLASS} flex flex-col gap-4 px-4 text-sm text-[var(--muted)] sm:px-6 ${compact ? "pt-6 pb-3" : "pt-10 pb-6"}`}
      >
        {showDescription && <p className="max-w-xl">{config.description}</p>}
        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
          {groups.map(({ title, links }) => (
            <div key={title}>
              <h2 className={headingStyle}>{title}</h2>
              <ul>
                {links.map(({ path, label }) => (
                  <li key={path}>
                    <Link prefetch={path === "/consulting" || process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href={path} className={linkStyle}
                      data-analytics-event={path === PROFESSIONAL_PAGES.recruiters.path ? "recruiter_cta_click" : "professional_nav_click"}
                      data-analytics-component="site_footer">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-1">
            <h2 className={headingStyle}>Connect</h2>
            <ul className="flex flex-wrap justify-between gap-x-3 sm:block">
              <li>
                <Link prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href={PROFESSIONAL_PAGES.contact.path} className={linkStyle}
                  data-analytics-event="professional_nav_click" data-analytics-component="site_footer">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={PUBLIC_AUTHOR_PROFILE.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkStyle}
                  data-analytics-event="linkedin_cta_click"
                  data-analytics-component="site_footer"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={PUBLIC_AUTHOR_PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkStyle}
                  data-analytics-event="github_cta_click"
                  data-analytics-component="site_footer"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="/rss.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkStyle}
                >
                  RSS
                </a>
              </li>
            </ul>
          </div>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-[var(--border)] pt-3 text-xs sm:text-sm">
          <p>&copy; {new Date().getFullYear()} {siteTitle}</p>
          <p>
            Powered by{" "}
            <a
              href={POSTFORGE_SITE_URL}
              data-analytics-event="project_link_click"
              data-analytics-component="site_footer"
              data-project-id="postforge"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-[var(--foreground)] underline-offset-4 hover:underline focus-visible:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              PostForge
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
