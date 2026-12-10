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
import { canonicalizeTagSlug } from "@/modules/public/editorial-taxonomy";
import { listPublishedPostBundlesByTagSlug } from "@/modules/public/public-posts.service";
import { buildPublicPageMetadata } from "@/modules/public/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

const getPage = cache((slug: string, page: number) =>
  listPublishedPostBundlesByTagSlug(slug, { page, pageSize: readPublicPostsPageSize() })
);

export async function generateMetadata({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const canonicalSlug = canonicalizeTagSlug(slug);
  const result = await getPage(canonicalSlug, normalizePage((await searchParams).page));
  if (!result) return { title: "Tag not found" };
  const config = await getBlogConfig();
  return buildPublicPageMetadata(config, {
    title: `#${result.tag.name}`,
    description: `Posts tagged with #${result.tag.name}.`,
    canonicalPath: buildPublicPagePath(`/tags/${result.tag.slug}`, result.result.page),
  });
}

export default async function TagDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const canonicalSlug = canonicalizeTagSlug(slug);
  const page = normalizePage((await searchParams).page);
  const basePath = `/tags/${canonicalSlug}`;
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
        <PublicBackLink href="/tags">All tags</PublicBackLink>
        <PublicPageHero
          eyebrow="Tag"
          title={`#${result.tag.name}`}
          description={`Posts tagged with #${result.tag.name}.`}
        />
        <section aria-labelledby="tag-posts-heading">
          <h2 id="tag-posts-heading" className="sr-only">
            Posts for #{result.tag.name}
          </h2>
          <PostList
            posts={result.result.items}
            emptyMessage="No published posts for this tag yet."
          />
          <PublicPagination basePath={basePath} page={result.result.page} totalPages={result.result.totalPages} />
        </section>
      </PublicPageShell>
    </PublicLayout>
  );
}
