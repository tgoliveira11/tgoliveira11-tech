import { publicRead } from "@/modules/public/reader-revisions";
import type { MetadataRoute } from "next";
import { getBlogConfig } from "@/modules/public/blog-config";
import {
  listPublicCategories,
  listPublicTags,
  listPublishedSlugs,
} from "@/modules/public/public-posts.repository";
import { buildSitemapEntries } from "@/modules/public/sitemap";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries(await publicRead("document", ["sitemap.xml"], loadSource));
}

async function loadSource() {
  const config = await getBlogConfig();
  const [posts, tags, categories] = await Promise.all([
    listPublishedSlugs(),
    listPublicTags(),
    listPublicCategories(),
  ]);

  return {
    config,
    posts,
    tags,
    categories: categories.filter((category) => category.postCount > 0),
  };
}
