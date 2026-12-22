import { profilePrefetch } from "@/modules/public/profile-prefetch";
import Image from "next/image";
import Link from "next/link";
import { CURRENT_ROLE, LEADERSHIP_HEADLINE, PROFESSIONAL_PROFILE } from "@/modules/public/professional-profile";

export function HomeHero({ preloadExperience = false }: { preloadExperience?: boolean } = {}) {
  return (
    <section className="editorial-hero" aria-labelledby="home-hero-heading">
      <figure className="editorial-portrait">
        <Image src="/images/about/thiago-oliveira.jpg" alt={`Portrait of ${PROFESSIONAL_PROFILE.name}`}
          width={1122} height={1402} sizes="(max-width: 767px) 96px, 336px" preload />
        <figcaption>
          <strong>{CURRENT_ROLE.title}</strong>
          <span>{CURRENT_ROLE.organization}</span>
        </figcaption>
      </figure>
      <div className="editorial-hero-copy">
        <h1 id="home-hero-heading" className="editorial-display">
          {LEADERSHIP_HEADLINE}
        </h1>
        <p className="editorial-lead">
          24+ years connecting engineering, architecture and product strategy with business outcomes. Today, I lead distributed teams delivering enterprise AI systems.
        </p>
        <div className="editorial-actions">
          <Link prefetch={profilePrefetch(preloadExperience)} href="/experience" className="editorial-button editorial-button-primary"
            data-analytics-event="professional_nav_click" data-analytics-component="home_hero">
            View Experience
          </Link>
          <Link prefetch={profilePrefetch()} href="/projects" className="editorial-button editorial-button-secondary"
            data-analytics-event="professional_nav_click" data-analytics-component="home_hero">
            Explore Case Studies
          </Link>
          <Link prefetch={profilePrefetch()} href="/recruiters" className="editorial-text-link"
            data-analytics-event="recruiter_cta_click" data-analytics-component="home_hero">
            For Recruiters <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ExperienceSummary() {
  return (
    <section aria-labelledby="career-summary" className="space-y-5">
      <h2 id="career-summary" className="editorial-display">Professional Experience</h2>
      <p className="editorial-lead">{CURRENT_ROLE.title} at TELUS Digital.</p>
      <p className="max-w-4xl editorial-muted">
        I lead enterprise AI engineering today. Earlier, I worked on multi-cloud architecture for GOL via CBYK
        and the transition to SaaS at Zuri. I co-founded TecleTaxi and led its mobility business after
        managing a portfolio of technology projects at Interfactory.
      </p>
      <dl className="editorial-facts" aria-label="Professional facts">
        <div><dt>Experience</dt><dd>{PROFESSIONAL_PROFILE.statedMinimumYears}+ years</dd></div>
        <div><dt>Distributed organization</dt><dd>{CURRENT_ROLE.team.size} people</dd></div>
        <div><dt>4 cloud ecosystems</dt><dd>AWS · Azure · GCP · OCI</dd></div>
        <div><dt>Earlier multidisciplinary team at TecleTaxi</dt><dd>About 50 people</dd></div>
      </dl>
      <Link prefetch={profilePrefetch()} href="/experience" className="editorial-text-link" data-analytics-event="professional_nav_click"
        data-analytics-component="home_hero">Explore experience <span aria-hidden="true">→</span></Link>
    </section>
  );
}
