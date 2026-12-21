import { PostCard } from "./post-card";
import type { PublicPostBundle } from "@/modules/public/public-posts.repository";

export function FeaturedInsightsSection({ posts }: { posts: PublicPostBundle[] }) {
  if (!posts.length) return null;
  return (
    <section id="featured-insights" aria-labelledby="featured-insights-heading" className="scroll-mt-24">
      <div className="editorial-section-heading">
        <h2 id="featured-insights-heading" className="editorial-display">Selected Insights</h2>
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {posts.map(bundle => (
          <li key={bundle.post.id}>
            <PostCard
              bundle={{ ...bundle, category: null }}
              variant="compact"
              maxTags={0}
              showPromotionBadges={false}
              analyticsEvent="home_featured_insight_click"
              analyticsComponent="featured_insights"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
