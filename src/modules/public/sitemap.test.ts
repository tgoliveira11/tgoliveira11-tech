import { describe, expect, it } from "vitest";
import type { BlogConfig } from "@/modules/public/blog-config";
import { buildRobotsTxt, buildSitemapEntries } from "@/modules/public/sitemap";
import { buildPublicProfileDocument } from "./professional-profile";

const config: BlogConfig = {
  title: "PostForge",
  description: "Blog",
  baseUrl: "https://example.com",
  postsPerPage: 12,
  rssEnabled: true,
  analyticsEnabled: true,
  defaultSeoImage: null,
};

describe("sitemap and robots helpers", () => {
  it("includes only published post URLs plus public index pages", () => {
    const entries = buildSitemapEntries({
      config,
      posts: [{ slug: "published-only", updatedAt: new Date("2026-06-01") }],
      tags: [{ slug: "news" }],
      categories: [{ slug: "updates" }],
    });

    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain("https://example.com/");
    expect(urls).toContain("https://example.com/mcp/postforge-publisher");
    expect(urls).toContain("https://example.com/blog");
    expect(urls).toContain("https://example.com/blog/published-only");
    expect(urls).toContain("https://example.com/tags/news");
    expect(urls).toContain("https://example.com/categories/updates");
    expect(urls).toContain("https://example.com/about");
    expect(urls).toContain("https://example.com/experience");
    expect(urls).toContain("https://example.com/skills");
    expect(urls).toContain("https://example.com/projects");
    expect(urls).toContain("https://example.com/resume");
    expect(urls).toContain("https://example.com/recruiters");
    expect(urls).toContain("https://example.com/open-source");
    expect(urls).toContain("https://example.com/contact");
    expect(urls.filter((url) => url === "https://example.com/experience")).toHaveLength(1);
    expect(urls).not.toContain("https://example.com/profile.json");
    expect(urls).not.toContain("https://example.com/admin");
    expect(urls.some((url) => url.endsWith(".pdf"))).toBe(false);
  });

  it("disallows admin routes in robots.txt", () => {
    const robots = buildRobotsTxt(config);
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Disallow: /api/admin");
    expect(robots).toContain("Disallow: /api/auth");
    expect(robots).toContain("Disallow: /api/account");
    expect(robots).toContain("https://example.com/llms.txt");
    expect(robots).toContain("https://example.com/llms-full.txt");
    expect(robots).toContain("Sitemap: https://example.com/sitemap.xml");
    expect(robots).toContain("# https://example.com/profile.json");
    expect(robots).not.toContain("Disallow: /profile.json");
  });

  it("publishes the same www origin in the sitemap, robots and professional profile with an apex setting", () => {
    const apex = { ...config, baseUrl: "https://tgoliveira11.tech" };
    const entries = buildSitemapEntries({ config: apex, posts: [], tags: [], categories: [] });
    const robots = buildRobotsTxt(apex);
    const profile = buildPublicProfileDocument(apex.baseUrl);
    const origin = "https://www.tgoliveira11.tech";

    expect(entries.every(({ url }) => new URL(url).origin === origin)).toBe(true);
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
    expect(robots).toContain(`# ${origin}/profile.json`);
    expect(profile.id).toBe(`${origin}/#person`);
    expect(Object.values(profile.resources).every((url) => new URL(url).origin === origin)).toBe(true);
  });
});

it("dates only changed articles and keeps single-post tags out of discovery", () => {
  const updatedAt = new Date("2026-01-01");
  const entries = buildSitemapEntries({ config, posts: [{ slug: "published", updatedAt }],
    categories: [], tags: [{ slug: "single", postCount: 1 }, { slug: "multi", postCount: 2 }] });
  expect(entries.filter(e => e.lastModified).map(e => e.lastModified)).toEqual([updatedAt]);
  expect(entries.filter(e => e.url.includes("/tags/")).map(e => e.url)).toEqual(["https://example.com/tags/multi"]);
});
