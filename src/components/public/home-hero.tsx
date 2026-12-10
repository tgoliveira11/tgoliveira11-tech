import Image from "next/image";
import Link from "next/link";
import { PUBLIC_AUTHOR_PROFILE } from "@/modules/public/author-profile";
import { CURRENT_ROLE, PROFESSIONAL_PROFILE } from "@/modules/public/professional-profile";

export function HomeHero({ primaryPostsHref }: { primaryPostsHref: string }) {
  return (
    <section className="editorial-hero" aria-labelledby="home-hero-heading">
      <div className="editorial-hero-copy">
        <p className="editorial-kicker">Engineering leadership · Enterprise AI</p>
        <h1 id="home-hero-heading" className="editorial-display">{PROFESSIONAL_PROFILE.name}</h1>
        <p className="editorial-lead">
          I lead engineering teams building enterprise AI platforms and agentic systems.
        </p>
        <p className="editorial-muted">
          {CURRENT_ROLE.title} at <strong>{CURRENT_ROLE.organization}</strong>.
        </p>
        <div className="editorial-actions">
          <Link href="/recruiters" className="editorial-button editorial-button-primary"
            data-analytics-event="recruiter_cta_click" data-analytics-component="home_hero">
            For recruiters <span aria-hidden="true">↗</span>
          </Link>
          <Link href={primaryPostsHref} className="editorial-button editorial-button-secondary"
            data-analytics-event="home_explore_work_click" data-analytics-component="home_hero">
            Explore articles <span aria-hidden="true">↓</span>
          </Link>
          <a href={PROFESSIONAL_PROFILE.profiles.linkedIn} className="editorial-text-link"
            target="_blank" rel="noopener noreferrer"
            data-analytics-event="linkedin_cta_click" data-analytics-component="home_hero">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <figure className="editorial-portrait">
        <Image src="/images/about/thiago-oliveira.jpg" alt={`Portrait of ${PROFESSIONAL_PROFILE.name}`}
          width={1122} height={1402} sizes="(max-width: 767px) 90vw, 380px" preload />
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
