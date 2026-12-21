import type { PublicPostBundle } from "@/modules/public/public-posts.repository";
import { PublicEmptyState } from "./public-empty-state";
import { PostCard } from "./post-card";

export function PostList({
  posts,
  emptyMessage = "No published posts yet.",
  layout = "stack",
  variant = "default",
  listingContext,
  maxTags,
  showPromotionBadges,
  analyticsEvent,
  analyticsComponent,
}: {
  posts: PublicPostBundle[];
  emptyMessage?: string;
  layout?: "stack" | "grid";
  variant?: "default" | "compact";
  listingContext?: string;
  maxTags?: number;
  showPromotionBadges?: boolean;
  analyticsEvent?: string;
  analyticsComponent?: string;
}) {
  if (posts.length === 0) {
    return (
      <PublicEmptyState
        title="No posts published yet"
        description={emptyMessage || "Published posts will appear here once they are available."}
      />
    );
  }

  const listClassName =
    layout === "grid"
      ? variant === "compact"
        ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        : "grid gap-6 sm:grid-cols-2"
      : "grid gap-6";

  return (
    <ul className={listClassName}>
      {posts.map((bundle, index) => (
        <li key={bundle.post.id} className="h-full">
          <PostCard priority={layout === "stack" && index === 0}
            listingContext={listingContext}
            bundle={bundle}
            variant={variant}
            maxTags={maxTags}
            showPromotionBadges={showPromotionBadges ?? variant === "default"}
            analyticsEvent={analyticsEvent}
            analyticsComponent={analyticsComponent}
          />
        </li>
      ))}
    </ul>
  );
}
