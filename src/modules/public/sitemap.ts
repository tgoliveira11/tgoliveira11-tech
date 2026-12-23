import { consultingPaths } from "./consulting";
import { CASES } from "./case-studies";
import { categoryPaths, OPEN_SOURCE_PROJECTS } from "./open-source-portfolio";
import { normalizePublicSiteOrigin } from "./site-origin";
import { ABOUT_PAGE_PATH } from "./about-content";
import { PROFESSIONAL_DATA_UPDATED_AT, PROFESSIONAL_PAGES } from "./professional-profile";
import type { MetadataRoute } from "next";
import type { BlogConfig } from "./blog-config";
import { publicPostPath } from "@/modules/posts/slug";

export type SitemapSource = {
  config: BlogConfig;
  posts: Array<{ slug: string; updatedAt: Date }>;
  tags: Array<{ slug: string }>;
  categories: Array<{ slug: string }>;
};

export function buildSitemapEntries(source: SitemapSource): MetadataRoute.Sitemap {
  const baseUrl = normalizePublicSiteOrigin(source.config.baseUrl);
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/mcp/postforge-publisher`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/tags`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${baseUrl}/categories`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    ...[...consultingPaths, ABOUT_PAGE_PATH, ...categoryPaths, "/portfolio", "/products",
      ...CASES.map(item => "/projects/" + item.id),
      ...OPEN_SOURCE_PROJECTS.map(project => "/portfolio/" + project.id), ...Object.values(PROFESSIONAL_PAGES).map(({ path }) => path)].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(`${PROFESSIONAL_DATA_UPDATED_AT}T00:00:00.000Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${baseUrl}/search`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const postEntries = source.posts.map((post) => ({
    url: `${baseUrl}${publicPostPath(post.slug)}`,
    lastModified: post.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const tagEntries = source.tags.map((tag) => ({
    url: `${baseUrl}/tags/${tag.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const categoryEntries = source.categories.map((category) => ({
    url: `${baseUrl}/categories/${category.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...postEntries, ...tagEntries, ...categoryEntries];
}

export function buildRobotsTxt(config: BlogConfig): string {
  const baseUrl = normalizePublicSiteOrigin(config.baseUrl);
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin
Disallow: /api/auth
Disallow: /api/account

# AI-readable public content maps
# ${baseUrl}/llms.txt
# ${baseUrl}/llms-full.txt
# ${baseUrl}/profile.json
# ${baseUrl}/services.json

Sitemap: ${baseUrl}/sitemap.xml
`;
}
