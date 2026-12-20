import Link from "next/link";
import type { PublicPostBundle } from "@/modules/public/public-posts.repository";
import { publicPostPath } from "@/modules/posts/slug";

export function RecentPostsSection({ posts }: { posts: PublicPostBundle[] }) {
  return (
    <section id="recent-posts" aria-labelledby="recent-posts-heading" className="scroll-mt-24">
      <div className="editorial-section-heading">
        <h2 id="recent-posts-heading" className="text-2xl font-semibold">More Articles</h2>
        <Link href="/blog" className="editorial-text-link" data-analytics-event="home_explore_work_click"
          data-analytics-component="home_hero">View all articles <span aria-hidden="true">→</span></Link>
      </div>
      <ul className="divide-y divide-[var(--border)]">
        {posts.map(({ post }) => (
          <li key={post.id}>
            <Link href={publicPostPath(post.slug)} className="editorial-text-link py-2"
              data-analytics-event="article_card_click" data-analytics-component="post_card"
              data-analytics-article-slug={post.slug}>{post.title}<span aria-hidden="true">→</span></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
