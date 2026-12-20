import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PublicPostBundle } from "@/modules/public/public-posts.repository";
import { FeaturedInsightsSection } from "./featured-insights-section";
import { FeaturedPostCard } from "./featured-post-card";
import { PostCard } from "./post-card";
import { PostImage } from "./post-image";

const now = new Date("2026-01-01T12:00:00Z");
const managedUrl = "/api/assets/posts/post-1/cover.png";
const bundle: PublicPostBundle = {
  post: {
    id: "post-1",
    title: "Article title",
    slug: "article-title",
    excerpt: "Excerpt",
    contentMarkdown: "Body",
    contentHtmlCache: null,
    coverAssetId: "cover-1",
    ogAssetId: null,
    status: "published",
    featured: false,
    pinned: false,
    pinnedPriority: 0,
    publicOrder: null,
    categoryId: null,
    publishedAt: now,
    scheduledAt: null,
    unpublishedAt: null,
    seoTitle: null,
    seoDescription: null,
    canonicalUrl: null,
    ogTitle: null,
    ogDescription: null,
    readingTimeMinutes: 3,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: now,
    updatedAt: now,
  },
  category: null,
  tags: [],
  coverAsset: {
    id: "cover-1",
    postId: "post-1",
    storageProvider: "local",
    storageKey: "posts/post-1/cover.png",
    publicUrl: managedUrl,
    originalFilename: "cover.png",
    safeFilename: "cover.png",
    mimeType: "image/png",
    fileSizeBytes: 100,
    width: 1200,
    height: 630,
    altText: "An illustration",
    caption: null,
    hash: null,
    createdBy: "user-1",
    createdAt: now,
    updatedAt: now,
  },
};

describe("article card cover links", () => {
  it("leaves tag navigation in the Insights archive", () => {
    const article = { ...bundle, tags: [{ id: "example", name: "Example", slug: "example", createdAt: now, updatedAt: now }] };
    const html = renderToStaticMarkup(<FeaturedInsightsSection posts={[article]} />);
    expect(html).toContain("Selected Insights");
    expect(html).toContain("home_featured_insight_click");
    expect(html).not.toContain("/tags/");
    expect(renderToStaticMarkup(<PostCard bundle={article} />)).toContain("/tags/example");
  });

  it.each([PostCard, FeaturedPostCard])("describes article navigation on the cover link", (Card) => {
    const html = renderToStaticMarkup(<Card bundle={bundle} />);
    const coverLink = html.match(/<a\b[^>]*aria-label="Read Article title"[^>]*>/)?.[0];

    expect(coverLink).toContain('href="/blog/article-title"');
    expect(html).toContain('alt="An illustration"');
  });

  it("uses the managed asset route directly and preserves image optimization for static covers", () => {
    const managed = renderToStaticMarkup(<PostImage src={managedUrl} alt="" width={1200} height={630} />);
    const legacy = renderToStaticMarkup(<PostImage src="/legacy-uploads/cover.png" alt="" width={1200} height={630} />);
    const staticCover = renderToStaticMarkup(<PostImage src="/images/covers/cover.png" alt="" width={1200} height={630} />);

    expect(managed).toContain(`src="${managedUrl}"`);
    expect(managed).not.toContain("/_next/image");
    expect(legacy).toContain('src="/legacy-uploads/cover.png"');
    expect(staticCover).toContain("/_next/image?");
  });
});
