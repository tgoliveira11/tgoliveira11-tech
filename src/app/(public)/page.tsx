import { ConsultingLink } from "@/components/public/consulting-link";
import { profilePrefetch } from "@/modules/public/profile-prefetch";
import { headers } from "next/headers";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import Link from "next/link";
import { FeaturedInsightsSection } from "@/components/public/featured-insights-section";
import { ExperienceSummary, HomeHero } from "@/components/public/home-hero";
import { PublicLayout } from "@/components/public/public-layout";
import { RecentPostsSection } from "@/components/public/recent-posts-section";
import { FeaturedOpenSource } from "@/components/public/open-source-project";
import { SelectedCases } from "@/components/public/case-catalog";
import { getBlogConfig } from "@/modules/public/blog-config";
import { getHomePagePosts } from "@/modules/public/public-posts.service";
import { PROFESSIONAL_PROFILE } from "@/modules/public/professional-profile";
import { buildPublicPageMetadata } from "@/modules/public/seo";

export async function generateMetadata() {
  const config = await getBlogConfig();
  const title = `${PROFESSIONAL_PROFILE.name} | ${PROFESSIONAL_PROFILE.headline}`;

  return {
    ...buildPublicPageMetadata(config, { title, description: PROFESSIONAL_PROFILE.summary, canonicalPath: "/" }),
    title: { absolute: title },
  };
}

export default async function HomePage() {
  const { config, featuredInsights, recent } = await getHomePagePosts();
  // Only the local professional destination is eligible for a full client prefetch.
  const request = process.env.READER_LINK_PREFETCH === "off" && process.env.READER_PUBLIC_SETTINGS &&
    process.env.READER_LAZY_ADMIN === "true" ? await headers() : null;
  const preloadExperience = !!request && !request.has("cookie") && !request.has("authorization") &&
    !request.has("next-action");
  const hasPublishedPosts = featuredInsights.length > 0 || recent.length > 0;
  return (
    <PublicLayout config={config}>
      <div className="editorial-home space-y-14">
        <HomeHero preloadExperience={preloadExperience} />
        <ExperienceSummary />
        <SelectedCases />
        <FeaturedOpenSource />

        {featuredInsights.length > 0 ? (
          <FeaturedInsightsSection posts={featuredInsights} />
        ) : !hasPublishedPosts ? (
          <PublicEmptyState
            title="No posts published yet"
            description="Published posts will appear here once they are available."
          />
        ) : null}

        {hasPublishedPosts && <RecentPostsSection posts={recent} />}

        <section className="space-y-2 border-t border-[var(--border)] pt-6">
          <h2 className="text-xl font-semibold">Have a technology challenge?</h2>
          <p>I take on selected projects in AI integration, cloud cost optimization and software architecture.</p>
          <ConsultingLink>Explore consulting services</ConsultingLink>
        </section>

        <section aria-labelledby="connect" className="editorial-recruiter-panel">
          <p className="editorial-kicker">For Recruiters</p>
          <h2 className="editorial-display" id="connect">Let’s connect</h2>
          <p>{PROFESSIONAL_PROFILE.availability.statement}.</p>
          <div className="editorial-actions">
            <Link prefetch={profilePrefetch()} className="editorial-button editorial-button-primary" href="/recruiters"
              data-analytics-event="recruiter_cta_click" data-analytics-component="professional_contact">
              For Recruiters <span aria-hidden="true">→</span>
            </Link>
            <Link prefetch={profilePrefetch()} className="editorial-text-link" href="/resume" data-analytics-event="professional_nav_click"
              data-analytics-component="professional_contact">View résumé</Link>
            <a className="editorial-text-link" href={PROFESSIONAL_PROFILE.profiles.linkedIn}
              data-analytics-event="linkedin_cta_click" data-analytics-component="professional_contact"
              target="_blank" rel="noopener noreferrer">
              LinkedIn <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
