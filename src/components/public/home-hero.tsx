import Image from "next/image";
import Link from "next/link";
import { PUBLIC_AUTHOR_PROFILE } from "@/modules/public/author-profile";
import { CURRENT_ROLE, PROFESSIONAL_PROFILE } from "@/modules/public/professional-profile";

export function HomeHero({ primaryPostsHref }: { primaryPostsHref: string }) {
  return (
    <section className="editorial-hero" aria-labelledby="home-hero-heading">
      <div className="editorial-hero-copy">
        <h1 id="home-hero-heading" className="editorial-display editorial-home-title">
          Engineering leadership for enterprise AI
        </h1>
        <p className="editorial-lead">
          I lead teams building agentic systems for production.
        </p>
        <p className="editorial-muted">
          {CURRENT_ROLE.title} at <strong>{CURRENT_ROLE.organization}</strong>.
        </p>
        <div className="editorial-actions">
          <Link href="/projects" className="editorial-button editorial-button-primary"
            data-analytics-event="professional_nav_click" data-analytics-component="home_hero">
            View case studies <span aria-hidden="true">→</span>
          </Link>
          <Link href={primaryPostsHref} className="editorial-button editorial-button-secondary"
            data-analytics-event="home_explore_work_click" data-analytics-component="home_hero">
            {primaryPostsHref === "#featured-insights" ? "Featured articles"
              : primaryPostsHref === "#recent-posts" ? "Latest articles" : "Browse articles"}
            <span aria-hidden="true">{primaryPostsHref.startsWith("#") ? "↓" : "→"}</span>
          </Link>
          <Link href="/recruiters" className="editorial-text-link"
            data-analytics-event="recruiter_cta_click" data-analytics-component="home_hero">
            For recruiters
          </Link>
          <a href={PROFESSIONAL_PROFILE.profiles.linkedIn} className="editorial-text-link"
            target="_blank" rel="noopener noreferrer"
            data-analytics-event="linkedin_cta_click" data-analytics-component="home_hero">
            LinkedIn <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <figure className="editorial-portrait">
        <Image src="/images/about/thiago-oliveira.jpg" alt={`Portrait of ${PROFESSIONAL_PROFILE.name}`}
          width={1122} height={1402} sizes="(max-width: 767px) 240px, 336px" preload />
        <figcaption>{PUBLIC_AUTHOR_PROFILE.location}</figcaption>
      </figure>
      <dl className="editorial-facts" aria-label="Professional facts">
        <div><dt>Experience</dt><dd>{PROFESSIONAL_PROFILE.statedMinimumYears}+ years</dd></div>
        <div><dt>Distributed organization</dt><dd>{CURRENT_ROLE.team.size} people</dd></div>
        <div><dt>Architecture across clouds</dt><dd>AWS · Azure · GCP · OCI</dd></div>
      </dl>
    </section>
  );
}
