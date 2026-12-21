import Link from "next/link";
import type { CardBundle } from "@/modules/public/batch-reader";
import { publicPostPath } from "@/modules/posts/slug";

export function RecentPostsSection({ posts }: { posts: CardBundle[] }) {
  return (
    <section id="recent-posts" aria-labelledby="recent-posts-heading" className="scroll-mt-24">
      <div className="editorial-section-heading">
        <h2 id="recent-posts-heading" className="text-2xl font-semibold">More Articles</h2>
        <Link prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href="/blog" className="editorial-text-link" data-analytics-event="home_explore_work_click"
          data-analytics-component="home_hero">View all articles <span aria-hidden="true">→</span></Link>
      </div>
      <ul className="divide-y divide-[var(--border)]">
        {posts.map(({ post }) => (
          <li key={post.id}>
            <Link prefetch={process.env.READER_LINK_PREFETCH === "off" ? false : undefined} href={publicPostPath(post.slug)} className="editorial-text-link py-2"
              data-analytics-event="article_card_click" data-analytics-component="post_card"
              data-analytics-article-slug={post.slug}>{post.title}<span aria-hidden="true">→</span></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
