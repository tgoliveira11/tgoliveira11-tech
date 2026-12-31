import { readCatalog } from "@/modules/public/catalog";
import { consultingPaths } from "@/modules/public/consulting-paths";
import { CANONICAL_ORIGIN } from "@/modules/public/site-origin";
import { publicPostPath } from "@/modules/posts/slug";
import { eligibleTag } from "@/modules/public/sitemap";

export const dynamic = "force-dynamic";

// Optional Search Console segments. Never wake SQL to generate a secondary map.
export async function GET(_: Request, context: { params: Promise<{ section: string }> }) {
  const { section } = await context.params;
  const headers = { "Cache-Control": "private, no-store", "Content-Type": "application/xml; charset=utf-8" };
  if (!["services.xml", "articles.xml", "topics.xml"].includes(section)) {
    return new Response(null, { status: 404, headers });
  }
  const entries: { path: string; modified?: Date }[] = [];
  if (section === "services.xml") {
    for (const path of consultingPaths) entries.push({ path });
  } else {
    const catalog = await readCatalog();
    if (!catalog) return new Response(null, { status: 503, headers });
    if (section === "articles.xml") {
      for (const { post } of catalog.cards) entries.push({ path: publicPostPath(post.slug), modified: post.updatedAt });
    } else {
      for (const tag of catalog.tags.filter(eligibleTag)) entries.push({ path: "/tags/" + tag.slug });
      for (const cat of catalog.categories.filter(c => c.postCount > 0)) entries.push({ path: "/categories/" + cat.slug });
    }
  }
  const body = entries.map(({ path, modified }) => {
    const url = (CANONICAL_ORIGIN + path).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    return `<url><loc>${url}</loc>${modified ? "<lastmod>" + modified.toISOString() + "</lastmod>" : ""}</url>`;
  }).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, { headers });
}
