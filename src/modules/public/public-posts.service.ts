import { publicRead } from "./reader-revisions";
import * as repo from "./public-posts.repository";
import { getBlogConfig } from "./blog-config";
import {
  readHomePopularCategoriesLimit,
  readHomeRecentPostsLimit,
  readPublicPostsPageSize,
} from "@/lib/env";
import { normalizePage } from "@/lib/pagination";
import { HOME_TOPICS_TAG_LIMIT } from "./public-display";

const selected = [
  "2026-07-24-what-breaks-first-when-text-to-sql-moves-from-demo-to-production",
  "2023-06-16-software-solution-system-architecture",
  "2026-07-24-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform",
];
const more = [
  "agentic-software-development-outpost-tgoliveira11-tech",
  "why-zerocost-mcp-returns-63-and-still-says-unknown",
  "aircraft-maintenance-data-platform",
  "2023-06-04-api-security",
  "2026-06-16-opinionated-authentication-foundation",
];

export async function getHomePagePosts() {
  const recentLimit = Math.max(5, Math.min(8, readHomeRecentPostsLimit()));
  const preferredSlugs = [...selected, ...more];
  const [config, bundles] = await Promise.all([
    getBlogConfig(),
    publicRead("page", ["home", recentLimit], () =>
      repo.listPublishedPostBundles({ limit: selected.length + recentLimit, preferredSlugs })),
  ]);
  // Preserve the publication filter and fall back to public order when a pick is unavailable.
  const rank = (slug: string) => {
    const index = preferredSlugs.indexOf(slug);
    return index < 0 ? preferredSlugs.length : index;
  };
  const ordered = [...bundles].sort((a, b) => rank(a.post.slug) - rank(b.post.slug));
  return { config, featuredInsights: ordered.slice(0, selected.length), recent: ordered.slice(selected.length, selected.length + recentLimit) };
}

export async function getBlogListingPage(page: number) {
  const pageSize = readPublicPostsPageSize();
  const [config, paginated] = await Promise.all([
    getBlogConfig(),
    publicRead("page", ["blog", normalizePage(page), pageSize], () =>
      repo.listPublishedPostBundlesPaginated({ page: normalizePage(page), pageSize })),
  ]);

  return {
    config,
    posts: paginated.items,
    page: paginated.page,
    pageSize: paginated.pageSize,
    total: paginated.totalItems,
    totalPages: paginated.totalPages,
    hasPreviousPage: paginated.hasPreviousPage,
    hasNextPage: paginated.hasNextPage,
  };
}

export async function listPublishedPostBundles(...args: Parameters<typeof repo.listPublishedPostBundles>) {
  const options = args[0];
  if (process.env.READER_CATALOG === "true" && options?.limit && options.limit > 0 && Number.isSafeInteger(options.limit) && Object.keys(options).length === 1) {
    const data = await (await import("./catalog")).readCatalog();
    if (data) return data.cards.slice(0, options.limit);
  }
  return publicRead("page", ["recent", ...args], async () => {
    if (process.env.READER_BATCH === "true" && options?.limit && options.limit <= 50 &&
        !options.offset && !options.preferredSlugs) {
      const page = await repo.listPublishedPostBundlesPaginated({
        page: 1, pageSize: options.limit, excludePostId: options.excludePostId,
      });
      return page.items;
    }
    return repo.listPublishedPostBundles(...args);
  });
}

export async function getHomePageTopics() {
  const [popularTags, popularCategories] = await Promise.all([
    repo.listPopularTags(HOME_TOPICS_TAG_LIMIT),
    repo.listPopularCategories(readHomePopularCategoriesLimit()),
  ]);

  return {
    popularTags,
    popularCategories,
  };
}

export function getPublishedPostBundleBySlug(...args: Parameters<typeof repo.getPublishedPostBundleBySlug>) {
  return publicRead("page", ["getPublishedPostBundleBySlug", ...args], () => repo.getPublishedPostBundleBySlug(...args));
}

export function listPublishedPostBundlesByCategorySlug(...args: Parameters<typeof repo.listPublishedPostBundlesByCategorySlug>) {
  return publicRead("page", ["listPublishedPostBundlesByCategorySlug", ...args], () => repo.listPublishedPostBundlesByCategorySlug(...args));
}

export function listPublishedPostBundlesByTagSlug(...args: Parameters<typeof repo.listPublishedPostBundlesByTagSlug>) {
  return publicRead("page", ["listPublishedPostBundlesByTagSlug", ...args], () => repo.listPublishedPostBundlesByTagSlug(...args));
}

export function listPublicTags(...args: Parameters<typeof repo.listPublicTags>) {
  return publicRead("page", ["listPublicTags", ...args], () => repo.listPublicTags(...args));
}

export function listPublicCategories(...args: Parameters<typeof repo.listPublicCategories>) {
  return publicRead("page", ["listPublicCategories", ...args], () => repo.listPublicCategories(...args));
}

export function getPublishedNeighbors(...args: Parameters<typeof repo.getPublishedNeighbors>) {
  return publicRead("page", ["getPublishedNeighbors", ...args], () => repo.getPublishedNeighbors(...args));
}

export function listRelatedPublishedPostBundles(...args: Parameters<typeof repo.listRelatedPublishedPostBundles>) {
  return publicRead("page", ["listRelatedPublishedPostBundles", args[0].post.id, args[1]], () => repo.listRelatedPublishedPostBundles(...args));
}

export {
  searchPublishedPostBundles,
  listPublishedPostBundlesPaginated,
  listPopularTags,
  listPopularCategories,
  listAllTags,
  listAllCategories,
  listPublishedPostsForFeed,
  listPublishedSlugs,
  countPublishedPosts,
  listPublishedPostsWithPublicOrder,
} from "./public-posts.repository";

export type { PublicPostBundle, PaginatedResult, PopularTag, PopularCategory } from "./public-posts.repository";
