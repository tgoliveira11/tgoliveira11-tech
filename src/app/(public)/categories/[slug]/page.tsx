import { notFound, permanentRedirect, redirect } from "next/navigation";
import { PublicLayout } from "@/components/public/public-layout";
import { PublicBackLink } from "@/components/public/public-breadcrumbs";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { PublicPagination } from "@/components/public/public-pagination";
import { readPublicPostsPageSize } from "@/lib/env";
import { buildPublicPagePath, normalizePage } from "@/lib/pagination";
import { cache } from "react";
import { PostList } from "@/components/public/post-list";
import { getBlogConfig } from "@/modules/public/blog-config";
import { listPublishedPostBundlesByCategorySlug } from "@/modules/public/public-posts.service";
import { canonicalizeCategorySlug } from "@/modules/public/editorial-taxonomy";
import { buildPublicPageMetadata } from "@/modules/public/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

const getPage = cache((slug: string, page: number) =>
  listPublishedPostBundlesByCategorySlug(slug, { page, pageSize: readPublicPostsPageSize() })
);

export async function generateMetadata({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const canonicalSlug = canonicalizeCategorySlug(slug);
  const result = await getPage(canonicalSlug, normalizePage((await searchParams).page));
  if (!result) return { title: "Category not found" };
  const config = await getBlogConfig();
  return buildPublicPageMetadata(config, {
    title: result.category.name,
    description: result.category.description ?? `Posts in ${result.category.name}.`,
    canonicalPath: buildPublicPagePath(`/categories/${result.category.slug}`, result.result.page),
  });
}

export default async function CategoryDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const canonicalSlug = canonicalizeCategorySlug(slug);
  const page = normalizePage((await searchParams).page);
  const basePath = `/categories/${canonicalSlug}`;
  if (canonicalSlug !== slug) {
    permanentRedirect(buildPublicPagePath(basePath, page));
  }

  const result = await getPage(canonicalSlug, page);
  if (!result) notFound();
  if (page !== result.result.page) redirect(buildPublicPagePath(basePath, result.result.page));

  const config = await getBlogConfig();

  return (
    <PublicLayout config={config}>
      <PublicPageShell>
        <PublicBackLink href="/categories">All categories</PublicBackLink>
        <PublicPageHero
          eyebrow="Category"
          title={result.category.name}
          description={
            result.category.description ?? `Published posts in ${result.category.name}.`
          }
        />
        <section aria-labelledby="category-posts-heading">
          <h2 id="category-posts-heading" className="sr-only">
            Posts in {result.category.name}
          </h2>
          <PostList
            posts={result.result.items}
            emptyMessage="No published posts in this category yet."
          />
          <PublicPagination basePath={basePath} page={result.result.page} totalPages={result.result.totalPages} />
        </section>
      </PublicPageShell>
    </PublicLayout>
  );
}
