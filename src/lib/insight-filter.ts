import { normalizePage, buildPublicPagePath } from "./pagination";

export type InsightParams = { page?: string | string[]; category?: string | string[]; tag?: string | string[] };

export function insightFilter(params: InsightParams) {
  for (const key of ["category", "tag"] as const) {
    const slug = params[key];
    if (typeof slug === "string" && slug.length <= 200 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return { key, slug };
    }
  }
}

export function insightsPath(params: InsightParams) {
  const filter = insightFilter(params);
  return buildPublicPagePath("/blog", normalizePage(params.page), filter && { [filter.key]: filter.slug });
}
