import { ArticleImageViewer } from "@/components/public/article-image-viewer";
import { lookupPublished } from "@/modules/public/reader-contract";
import { absentRedirect } from "@/modules/redirects/redirect-index";
import { ConsultingLink } from "@/components/public/consulting-link";
import { articlePage } from "@/modules/public/article-snapshot";
import { insightsPath, type InsightParams } from "@/lib/insight-filter";
import { responsiveArticleHtml } from "@/modules/public/inline-media";
import { notFound, permanentRedirect } from "next/navigation";
import { RelatedProjects } from "@/components/public/open-source-project";
import { ArticleAuthorBox } from "@/components/public/article-author-box";
import { ProfessionalContextLinks } from "@/components/public/professional-context-links";
import { ArticleHeader } from "@/components/public/article-header";
import { ArticleNavigation } from "@/components/public/article-navigation";
import { PublicBackLink } from "@/components/public/public-breadcrumbs";
import { PublicLayout } from "@/components/public/public-layout";
import { PostViewTracker } from "@/components/public/post-view-tracker";
import { RelatedArticlesSection } from "@/components/public/related-articles-section";
import { getBlogConfig } from "@/modules/public/blog-config";
import { getPostHtmlContent } from "@/modules/public/post-content";
import {
  getPublishedNeighbors,
  getPublishedPostBundleBySlug,
  listRelatedPublishedPostBundles,
} from "@/modules/public/public-posts.service";
import {
  buildArticleBreadcrumbJsonLd,
  buildBlogPostingJsonLd,
  buildPostMetadata,
  resolvePostSeoWithImages,
  stringifyJsonLd,
} from "@/modules/public/seo";
import { getCanonicalPostAliasTarget } from "@/modules/public/editorial-taxonomy";
import { publicPostPath } from "@/modules/posts/slug";
import * as redirectsRepo from "@/modules/redirects/redirects.repository";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<InsightParams>;
};

async function liveUnlessAbsent(slug: string) {
  if ((await lookupPublished(slug)).state === "absent") return null;
  return getPublishedPostBundleBySlug(slug);
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const projected = await articlePage(slug);
  const bundle = projected?.bundle ?? await liveUnlessAbsent(slug);
  if (!bundle) return { title: "Post not found" };

  const config = await getBlogConfig();
  const seo = await resolvePostSeoWithImages({ bundle, config });
  return buildPostMetadata(seo, bundle);
}

export default async function BlogPostPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const projected = await articlePage(slug);
  const bundle = projected?.bundle ?? await liveUnlessAbsent(slug);

  if (!bundle) {
    const staticTarget = getCanonicalPostAliasTarget(slug);
    if (staticTarget) {
      permanentRedirect(publicPostPath(staticTarget));
    }

    const path = publicPostPath(slug);
    if (await absentRedirect(path)) notFound();
    const redirect = await redirectsRepo.findRedirectBySourcePath(path);
    if (redirect) {
      permanentRedirect(redirect.targetPath);
    }
    notFound();
  }

  const config = await getBlogConfig();
  const [html, neighbors, seo, relatedArticles] = await Promise.all([
    getPostHtmlContent(bundle.post).then(content => responsiveArticleHtml(content, bundle.post.id, config.baseUrl, projected?.images)),
    projected?.neighbors ?? getPublishedNeighbors(bundle.post.id),
    resolvePostSeoWithImages({ bundle, config }),
    projected?.related ?? listRelatedPublishedPostBundles(bundle, 3),
  ]);

  const jsonLd = [
    buildBlogPostingJsonLd(bundle, seo),
    buildArticleBreadcrumbJsonLd(bundle, seo),
  ];

  return (
    <PublicLayout config={config}>
      <PostViewTracker slug={bundle.post.slug} />
      <article className="mx-auto max-w-3xl">
        <div className="mb-8">
          <PublicBackLink href={insightsPath(await searchParams)}>Back to blog</PublicBackLink>
        </div>

        <div>
          <ArticleHeader bundle={bundle} />

          <div
            id="article-reading-content"
            className="prose prose-article mt-10 max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          <ArticleImageViewer revision={bundle.post.id} />
        </div>

        <RelatedProjects slug={bundle.post.slug} />
        {bundle.post.slug === "why-zerocost-mcp-returns-63-and-still-says-unknown" &&
          <ConsultingLink service="cloud-cost-optimization">Review your cloud costs</ConsultingLink>}
        {bundle.post.slug === "2026-07-24-observability-agentic-systems" &&
          <ConsultingLink service="ai-agent-integration">Plan an agent integration</ConsultingLink>}
        {bundle.post.slug === "2023-06-16-software-solution-system-architecture" &&
          <ConsultingLink service="software-architecture">Discuss an architecture review</ConsultingLink>}
        {bundle.post.slug === "how-liqsense-kept-checking-risk-while-postgresql-slept" &&
          <ConsultingLink service="cloud-cost-optimization">Find idle infrastructure costs</ConsultingLink>}
        {bundle.post.slug === "2023-01-11-assessments" &&
          <ConsultingLink service="engineering-team-assessment">Assess your engineering team</ConsultingLink>}
        {bundle.post.slug === "2026-07-24-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform" &&
          <ConsultingLink service="technology-strategy">Plan your technology roadmap</ConsultingLink>}
        {bundle.post.slug === "2022-06-01-remote-work" &&
          <ConsultingLink service="technical-mentoring">Explore technical mentoring for distributed teams</ConsultingLink>}
        <ArticleAuthorBox />
        <ProfessionalContextLinks categorySlug={bundle.category?.slug} postSlug={bundle.post.slug} />

        <ArticleNavigation previous={neighbors.previous} next={neighbors.next} />
      </article>

      <RelatedArticlesSection posts={relatedArticles} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(jsonLd) }}
      />
    </PublicLayout>
  );
}
