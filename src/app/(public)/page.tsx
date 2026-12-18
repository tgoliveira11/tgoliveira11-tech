import { PublicEmptyState } from "@/components/public/public-empty-state";
import { AboutPreview } from "@/components/public/about-preview";
import { FeaturedInsightsSection } from "@/components/public/featured-insights-section";
import { HomeHero } from "@/components/public/home-hero";
import { PublicLayout } from "@/components/public/public-layout";
import { RecentPostsSection } from "@/components/public/recent-posts-section";
import { FeaturedOpenSource } from "@/components/public/open-source-project";
import { SelectedWork } from "@/components/public/selected-work";
import { TopicsSection } from "@/components/public/topics-section";
import { getBlogConfig } from "@/modules/public/blog-config";
import {
  getHomePagePosts,
  getHomePageTopics,
} from "@/modules/public/public-posts.service";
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
  const hasPublishedPosts = featuredInsights.length > 0 || recent.length > 0;
  const topics = hasPublishedPosts ? await getHomePageTopics() : null;

  const primaryPostsHref =
    featuredInsights.length > 0 ? "#featured-insights" : recent.length > 0 ? "#recent-posts" : "/blog";

  return (
    <PublicLayout config={config}>
      <div className="editorial-home space-y-14">
        <HomeHero primaryPostsHref={primaryPostsHref} />
        <SelectedWork />
        <FeaturedOpenSource />

        {featuredInsights.length > 0 ? (
          <FeaturedInsightsSection posts={featuredInsights} />
        ) : !hasPublishedPosts ? (
          <PublicEmptyState
            title="No posts published yet"
            description="Published posts will appear here once they are available."
          />
        ) : null}

        {hasPublishedPosts ? <RecentPostsSection posts={recent} heading="Latest articles" /> : null}

        {hasPublishedPosts && topics ? (
          <TopicsSection categories={topics.popularCategories} tags={topics.popularTags} />
        ) : null}

        <AboutPreview />
      </div>
    </PublicLayout>
  );
}
