import Link from "next/link";
import { TopicsSection } from "@/components/public/topics-section";
import { redirect } from "next/navigation";
import { cache, Suspense } from "react";
import { BlogListingSummary } from "@/components/public/blog-listing-summary";
import { PublicLayout } from "@/components/public/public-layout";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PostList } from "@/components/public/post-list";
import { PublicPagination } from "@/components/public/public-pagination";
import { buildPublicPagePath, normalizePage } from "@/lib/pagination";
import { getBlogListingPage, getHomePageTopics } from "@/modules/public/public-posts.service";
import { buildPublicPageMetadata } from "@/modules/public/seo";

const getPage = cache(getBlogListingPage);

type PageProps = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps) {
  const { config, page } = await getPage(normalizePage((await searchParams).page));
  return buildPublicPageMetadata(config, {
    title: "Insights",
    description:
      "All published articles on AI engineering, architecture, engineering leadership, technology strategy, and career reflections.",
    canonicalPath: buildPublicPagePath("/blog", page),
  });
}

export default async function BlogListingPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const page = normalizePage(params.page);
  const { config, posts, totalPages, total, page: resolvedPage } = await getPage(page);
  if (page !== resolvedPage) redirect(buildPublicPagePath("/blog", resolvedPage));

  return (
    <PublicLayout config={config}>
      <PublicPageShell>
        <PublicPageHero
          title="Insights"
          description="All published articles on AI engineering, architecture, engineering leadership, technology strategy, and career reflections."
        />

        <nav className="section-links" aria-label="Browse insights">
          <Link href="/categories">Categories</Link>
          <Link href="/tags">Tags</Link>
        </nav>
        <section aria-labelledby="blog-posts-heading">
          <h2 id="blog-posts-heading" className="sr-only">
            All posts
          </h2>
          <BlogListingSummary totalPublishedPosts={total} />
          <PostList
            posts={posts}
            maxTags={2}
            emptyMessage="Published posts will appear here once they are available."
          />
          <PublicPagination basePath="/blog" page={page} totalPages={totalPages} />
        </section>
        <Suspense fallback={null}><InsightsTopics /></Suspense>
      </PublicPageShell>
    </PublicLayout>
  );
}


async function InsightsTopics() {
  const topics = await getHomePageTopics();
  return <TopicsSection categories={topics.popularCategories} tags={topics.popularTags.slice(0, 8)} />;
}
