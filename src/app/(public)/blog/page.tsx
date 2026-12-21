import { getBlogConfig } from "@/modules/public/blog-config";
import { readPublicPostsPageSize } from "@/lib/env";
import { insightFilter, type InsightParams } from "@/lib/insight-filter";
import { formatPublishedPostCount } from "@/modules/public/public-display";
import { redirect } from "next/navigation";
import { cache, Suspense } from "react";
import { BlogListingSummary } from "@/components/public/blog-listing-summary";
import { PublicLayout } from "@/components/public/public-layout";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PostList } from "@/components/public/post-list";
import { PublicPagination } from "@/components/public/public-pagination";
import { buildPublicPagePath, normalizePage } from "@/lib/pagination";
import { getBlogListingPage, listPublicCategories, listPublicTags, listPublishedPostBundlesByCategorySlug, listPublishedPostBundlesByTagSlug } from "@/modules/public/public-posts.service";
import { buildPublicPageMetadata } from "@/modules/public/seo";

const getPage = cache(async (page: number, key?: "category" | "tag", slug?: string) => {
  if (!key || !slug) return { ...await getBlogListingPage(page), selected: undefined };
  const options = { page, pageSize: readPublicPostsPageSize() };
  const [config, match] = await Promise.all([
    getBlogConfig(),
    key === "category" ? listPublishedPostBundlesByCategorySlug(slug, options) : listPublishedPostBundlesByTagSlug(slug, options),
  ]);
  if (!match) redirect("/blog");
  const topic = "category" in match ? match.category : match.tag;
  return {
    config, posts: match.result.items, total: match.result.totalItems, page: match.result.page,
    totalPages: match.result.totalPages, selected: { key, name: topic.name, slug: topic.slug },
  };
});

type PageProps = { searchParams: Promise<InsightParams> };

async function listing(params: InsightParams) {
  const filter = insightFilter(params);
  return getPage(normalizePage(params.page), filter?.key, filter?.slug);
}

export async function generateMetadata({ searchParams }: PageProps) {
  const { config, page, selected } = await listing(await searchParams);
  const path = selected ? `/${selected.key === "category" ? "categories" : "tags"}/${selected.slug}` : "/blog";
  return buildPublicPageMetadata(config, {
    title: "Insights",
    description:
      "All published articles on AI engineering, architecture, engineering leadership, technology strategy, and career reflections.",
    canonicalPath: buildPublicPagePath(path, page),
  });
}

export default async function BlogListingPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const page = normalizePage(params.page);
  const { config, posts, totalPages, total, page: resolvedPage, selected } = await listing(params);
  const query = selected ? { [selected.key]: selected.slug } : undefined;
  const context = selected ? buildPublicPagePath("/blog", resolvedPage, query).slice("/blog".length) : "";
  if (page !== resolvedPage) redirect(buildPublicPagePath("/blog", resolvedPage, query));

  return (
    <PublicLayout config={config}>
      <PublicPageShell>
        <PublicPageHero
          title="Insights"
          description="All published articles on AI engineering, architecture, engineering leadership, technology strategy, and career reflections."
        />

        <Suspense fallback={
          <div className="section-links min-h-11 items-center text-sm text-[var(--muted)]">
            <span>Categories</span><span>Tags</span>
            <span className="ml-auto">{formatPublishedPostCount(total)}</span>
          </div>
        }>
          <InsightsTopics total={total} selected={selected} />
        </Suspense>
        <section aria-labelledby="blog-posts-heading">
          <h2 id="blog-posts-heading" className="sr-only">
            All posts
          </h2>
          <PostList
            posts={posts}
            listingContext={context}
            maxTags={2}
            emptyMessage="Published posts will appear here once they are available."
          />
          <PublicPagination basePath="/blog" query={query} page={page} totalPages={totalPages} />
        </section>
      </PublicPageShell>
    </PublicLayout>
  );
}


async function InsightsTopics({ total, selected }: { total: number; selected: Awaited<ReturnType<typeof getPage>>["selected"] }) {
  const [categories, tags] = await Promise.all([listPublicCategories(), listPublicTags()]);
  const topic = ({ name, slug, postCount }: typeof tags[number] | typeof categories[number]) => ({ name, slug, postCount });
  return <BlogListingSummary totalPublishedPosts={total} selected={selected} categories={categories.map(topic)} tags={tags.map(topic)} />;
}
