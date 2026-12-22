import { redirect } from "next/navigation";
import { PublicPagination } from "@/components/public/public-pagination";
import { readPublicPostsPageSize } from "@/lib/env";
import { buildPublicPagePath, normalizePage } from "@/lib/pagination";
import Link from "next/link";
import { PublicLayout } from "@/components/public/public-layout";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PublicSectionHeading } from "@/components/public/public-section-heading";
import { PostList } from "@/components/public/post-list";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { SearchForm } from "@/components/public/search-form";
import { getBlogConfig } from "@/modules/public/blog-config";
import {
  listPublishedPostBundles,
  searchPublishedPostBundles,
} from "@/modules/public/public-posts.service";
import {
  formatSearchResultLabel,
  hasSearchQuery,
  normalizeSearchQuery,
} from "@/modules/public/search";
import { buildPublicPageMetadata } from "@/modules/public/seo";

type PageProps = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps) {
  const { q } = await searchParams;
  const config = await getBlogConfig();
  const metadata = buildPublicPageMetadata(config, {
    title: "Search",
    description: "Search published articles.",
    canonicalPath: "/search",
  });
  return normalizeSearchQuery(q) ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export default async function SearchPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const query = normalizeSearchQuery(params.q);
  // Both reads are public and independent. Never persist the query or results.
  const settings = getBlogConfig();
  if (process.env.READER_PARALLEL_SEARCH !== "true") await settings;
  const searching = hasSearchQuery(query);
  const page = normalizePage(params.page);
  const [config, results, recentPosts] = await Promise.all([
    settings,
    searching ? searchPublishedPostBundles(query, { page, pageSize: readPublicPostsPageSize() }) : null,
    searching ? Promise.resolve([]) : listPublishedPostBundles({ limit: 6 }),
  ]);

  if (page !== (results?.page ?? 1)) {
    redirect(buildPublicPagePath("/search", results?.page ?? 1, query ? { q: query } : undefined));
  }

  return (
    <PublicLayout config={config}>
      <PublicPageShell>
        <PublicPageHero
          eyebrow="Discover"
          title="Search"
          description="Find published articles by keyword."
        >
          <SearchForm defaultQuery={query} />
        </PublicPageHero>

        {results ? (
          <section aria-labelledby="search-results-heading">
            <h2 id="search-results-heading" className="sr-only">
              Search results
            </h2>
            <p className="mb-6 text-sm text-[var(--muted)]">
              {formatSearchResultLabel(results.totalItems, query)}
            </p>
            {results.items.length > 0 ? (
              <PostList posts={results.items} />
            ) : (
              <PublicEmptyState
                title="No results found"
                description="Try a different keyword or browse the latest posts."
              >
                <Link
                  prefetch={process.env.READER_SECONDARY_PREFETCH === "off" ? false : undefined}
                  href="/blog"
                  className="text-sm font-medium text-[var(--primary)] hover:underline"
                >
                  Browse all posts
                </Link>
              </PublicEmptyState>
            )}
            <PublicPagination basePath="/search" page={results.page} totalPages={results.totalPages} query={{ q: query }} />
          </section>
        ) : (
          <section aria-labelledby="search-guidance-heading">
            <PublicEmptyState
              title="Start searching"
              description="Enter a keyword to search titles, excerpts, and article content."
            />
            {recentPosts.length > 0 ? (
              <div className="mt-10">
                <PublicSectionHeading
                  id="search-recent-heading"
                  title="Latest articles"
                  description="While you decide what to search for, here are the latest articles."
                  action={{ href: "/blog", label: "View all articles" }}
                />
                <PostList posts={recentPosts} layout="grid" variant="compact" />
              </div>
            ) : null}
          </section>
        )}
      </PublicPageShell>
    </PublicLayout>
  );
}
