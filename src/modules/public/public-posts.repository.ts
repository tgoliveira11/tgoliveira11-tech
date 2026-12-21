import { cardColumns, loadBatches, type CardBundle, type CardPost } from "./batch-reader";
import { cache } from "react";
import { withReaderCache } from "./reader-cache";
import { getTableColumns, and, asc, desc, eq, exists, inArray, isNotNull, ne, sql, type SQL } from "drizzle-orm";
import { buildPaginatedResult, normalizePage, type PaginatedResult } from "@/lib/pagination";
import { db } from "@/db/get-db";
import { categories } from "@/modules/categories/categories.schema";
import type { Category } from "@/modules/categories/categories.types";
import { assets } from "@/modules/assets/assets.schema";
import type { Asset } from "@/modules/assets/assets.types";
import { postTags, posts } from "@/modules/posts/posts.schema";
import { publishedPostFilter } from "@/modules/posts/posts.repository";
import type { Post } from "@/modules/posts/posts.types";
import { publicPostCursorKey } from "@/modules/posts/public-post-cursor";
import { tags } from "@/modules/tags/tags.schema";
import type { Tag } from "@/modules/tags/tags.types";
import {
  AI_TAGS,
  CAREER_TAGS,
  LEADERSHIP_TAGS,
  POST_CATEGORY_OVERRIDES,
  STRATEGY_TAGS,
  canonicalizeCategorySlug,
  canonicalizeTag,
  canonicalizeTagList,
  canonicalizeTagSlug,
  EDITORIAL_CATEGORIES,
  getEditorialCategoryBySlug,
  resolveEditorialCategoryForPost,
  toCategoryRecord,
} from "./editorial-taxonomy";
import {
  comparePublicPostOrder,
  getPublicPostOrderBy,
} from "./public-post-order";

export type { PaginatedResult } from "@/lib/pagination";
export type PublicPostBundle = {
  post: Post;
  category: Category | null;
  tags: Tag[];
  coverAsset: Asset | null;
};

export type PopularTag = Tag & {
  postCount: number;
};

export type PopularCategory = Category & {
  postCount: number;
};

function batchEnabled() {
  return process.env.READER_BATCH === "true";
}

function listingColumns() {
  return batchEnabled() ? cardColumns : getTableColumns(posts);
}

function isComplete(post: CardPost): post is Post {
  return "contentHtmlCache" in post;
}

async function hydrateCards(rows: CardPost[]): Promise<CardBundle[]> {
  if (batchEnabled()) return loadBatches(rows, true);
  if (!rows.every(isComplete)) throw new Error("Incomplete legacy projection");
  return Promise.all(rows.map(hydratePostBundle));
}

export async function countPublishedPosts(options?: { excludePostId?: string }): Promise<number> {
  const where = options?.excludePostId
    ? and(publishedPostFilter(), ne(posts.id, options.excludePostId))
    : publishedPostFilter();

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(posts)
    .where(where);
  return Number(row?.count ?? 0);
}

export async function listPublishedPostBundles(
  options: { limit?: number; offset?: number; excludePostId?: string; preferredSlugs?: string[] } = {}
): Promise<CardBundle[]> {
  const where = options.excludePostId
    ? and(publishedPostFilter(), ne(posts.id, options.excludePostId))
    : publishedPostFilter();

  const rows = await db
    .select(listingColumns())
    .from(posts)
    .where(where)
    .orderBy(
      ...(options.preferredSlugs?.length
        ? [sql`case when ${inArray(posts.slug, options.preferredSlugs)} then 0 else 1 end`] : []),
      ...getPublicPostOrderBy()
    )
    .limit(options.limit ?? 12)
    .offset(options.offset ?? 0);

  return hydrateCards(rows);
}

export async function listPublishedPostBundlesPaginated(options: {
  page: number;
  pageSize: number;
  excludePostId?: string;
}): Promise<PaginatedResult<CardBundle>> {
  const where = and(
    publishedPostFilter(),
    options.excludePostId ? ne(posts.id, options.excludePostId) : undefined
  )!;
  return paginatePublishedPosts(where, getPublicPostOrderBy(), options);
}

type PublicPageOptions = { page: number; pageSize: number };

async function firstCardPage(where: SQL, order: SQL[], options: PublicPageOptions) {
  // Bound the parent rows before joining tags. Only use this shape for UI-sized pages.
  const page = db.select({
    ...cardColumns,
    total: sql<number>`(count(*) over ())::int`.as("matches"),
    position: sql<number>`row_number() over (order by ${sql.join(order, sql`, `)})`.as("position"),
  })
    .from(posts).where(where).orderBy(...order).limit(options.pageSize).as("matched");
  const rows = await db.select({
    post: {
      id: page.id, title: page.title, slug: page.slug, excerpt: page.excerpt,
      publishedAt: page.publishedAt, updatedAt: page.updatedAt, featured: page.featured,
      pinned: page.pinned, categoryId: page.categoryId, coverAssetId: page.coverAssetId,
      readingTimeMinutes: page.readingTimeMinutes,
    },
    total: page.total, category: categories, tag: tags,
    coverAsset: {
      id: assets.id, postId: assets.postId, publicUrl: assets.publicUrl,
      altText: assets.altText, width: assets.width, height: assets.height,
    },
  }).from(page)
    .leftJoin(categories, eq(page.categoryId, categories.id))
    .leftJoin(assets, eq(page.coverAssetId, assets.id))
    .leftJoin(postTags, eq(page.id, postTags.postId))
    .leftJoin(tags, eq(postTags.tagId, tags.id))
    .orderBy(asc(page.position), asc(tags.name));
  const items = new Map<string, CardBundle>();
  for (const { post, category, tag, coverAsset } of rows) {
    const item = items.get(post.id) ?? { post, category, coverAsset, tags: [] as Tag[] };
    if (tag) item.tags.push(tag);
    items.set(post.id, item);
  }
  for (const item of items.values()) {
    item.tags = canonicalizeTagList(item.tags);
    item.category = resolveEditorialCategoryForPost(item.post, item.category, item.tags);
  }
  return buildPaginatedResult([...items.values()], {
    ...options, page: 1, totalItems: Number(rows[0]?.total ?? 0),
  });
}

async function paginatePublishedPosts(
  where: SQL,
  orderBy: SQL[],
  { page, pageSize }: PublicPageOptions
): Promise<PaginatedResult<CardBundle>> {
  // The first page always starts at zero. Later pages need the count
  // before their offset can be clamped to the last available page.
  const requested = normalizePage(page);
  if (batchEnabled() && requested === 1 && pageSize <= 50) {
    return firstCardPage(where, orderBy, { page: requested, pageSize });
  }
  const loadRows = (offset: number) => db.select(listingColumns()).from(posts)
    .where(where).orderBy(...orderBy).limit(pageSize).offset(offset);
  const [[row], firstPage] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(posts).where(where),
    requested === 1 ? loadRows(0) : undefined,
  ]);
  const totalItems = Number(row?.count ?? 0);
  const pagination = buildPaginatedResult<CardBundle>([], {
    page: requested,
    pageSize,
    totalItems,
  });
  if (totalItems === 0) return pagination;

  const rows = firstPage ?? await loadRows((pagination.page - 1) * pageSize);

  return { ...pagination, items: await hydrateCards(rows) };
}

export const getPublishedPostBundleBySlug = cache(async (slug: string): Promise<PublicPostBundle | null> => {
  const [post] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), publishedPostFilter()))
    .limit(1);

  if (!post) return null;
  return batchEnabled() ? loadPostBundle(post) : hydratePostBundle(post);
});

const defaultPage = { page: 1, pageSize: 12 };

export async function searchPublishedPostBundles(
  query: string,
  options: PublicPageOptions = defaultPage
): Promise<PaginatedResult<CardBundle>> {
  const trimmed = query.trim();
  if (!trimmed) return buildPaginatedResult([], { ...options, totalItems: 0 });

  const where = and(
    publishedPostFilter(),
    sql`to_tsvector('english', coalesce(${posts.title}, '') || ' ' || coalesce(${posts.excerpt}, '') || ' ' || coalesce(${posts.contentMarkdown}, '')) @@ plainto_tsquery('english', ${trimmed})`
  )!;
  const order = [desc(posts.publishedAt), asc(posts.id)];
  if (batchEnabled() && normalizePage(options.page) === 1 && options.pageSize > 50) {
    const rows = await db.select({ ...cardColumns, total: sql<number>`(count(*) over ())::int` })
      .from(posts).where(where).orderBy(...order).limit(options.pageSize);
    return buildPaginatedResult(await hydrateCards(rows), {
      ...options, page: 1, totalItems: Number(rows[0]?.total ?? 0),
    });
  }
  return paginatePublishedPosts(where, order, options);
}

function hasAnyTag(tagIds: string[]) {
  if (tagIds.length === 0) return sql`false`;
  return exists(
    db.select({ id: postTags.tagId }).from(postTags)
      .where(and(eq(postTags.postId, posts.id), inArray(postTags.tagId, tagIds)))
  );
}

function tagIdsForSlugs(tagRows: Tag[], slugs: ReadonlySet<string>) {
  return tagRows.filter((tag) => slugs.has(canonicalizeTag(tag).slug)).map((tag) => tag.id);
}

// A filtered Insights page and its taxonomy controls need the same catalogs.
// React scopes these two promises to the server render, never to another request.
const requestTags = cache(listAllTags);
const requestCategories = cache(listAllCategories);

function taxonomyTags() {
  return process.env.READER_REQUEST_TAXONOMY === "true" ? requestTags() : listAllTags();
}

function taxonomyCategories() {
  return process.env.READER_REQUEST_TAXONOMY === "true" ? requestCategories() : listAllCategories();
}

/** Matches resolveEditorialCategoryForPost precedence using the canonicalized taxonomy catalogs. */
async function editorialCategoryExpression() {
  const [tagRows, categoryRows] = await Promise.all([taxonomyTags(), taxonomyCategories()]);
  const keys = Object.entries(POST_CATEGORY_OVERRIDES).map(
    ([key, slug]) => sql`when ${key} then ${slug}`
  );
  const assignedCategories = EDITORIAL_CATEGORIES.map(({ slug }) => {
    const categoryIds = categoryRows
      .filter((category) => canonicalizeCategorySlug(category.slug || category.name) === slug)
      .map((category) => category.id);
    return categoryIds.length ? sql`when ${inArray(posts.categoryId, categoryIds)} then ${slug}` : sql.empty();
  });

  const override = sql`case regexp_replace(${posts.slug}, '^[0-9]{4}-[0-9]{2}-[0-9]{2}-', '')
    ${sql.join(keys, sql` `)} end`;

  return sql<string>`coalesce(${override}, case
    when ${hasAnyTag(tagIdsForSlugs(tagRows, AI_TAGS))}
      or (lower(${posts.title} || ' ' || ${posts.slug}) collate "C") ~ '(^|[^a-z0-9_])(ai|llm|text-to-sql)($|[^a-z0-9_])'
      then 'ai-engineering'
    when ${hasAnyTag(tagIdsForSlugs(tagRows, STRATEGY_TAGS))} then 'technology-strategy'
    when ${hasAnyTag(tagIdsForSlugs(tagRows, LEADERSHIP_TAGS))} then 'engineering-leadership'
    when ${hasAnyTag(tagIdsForSlugs(tagRows, CAREER_TAGS))} then 'career-reflections'
    ${sql.join(assignedCategories, sql` `)}
    else 'software-solution-architecture'
  end)`;
}

export async function listPublishedPostBundlesByCategorySlug(
  categorySlug: string,
  options: PublicPageOptions = defaultPage
): Promise<{ category: Category; result: PaginatedResult<CardBundle> } | null> {
  const canonicalSlug = canonicalizeCategorySlug(categorySlug);
  const editorialCategory = getEditorialCategoryBySlug(canonicalSlug);
  if (!editorialCategory) return null;

  const category = toCategoryRecord(editorialCategory);
  const expression = await editorialCategoryExpression();
  const where = and(publishedPostFilter(), sql`${expression} = ${canonicalSlug}`)!;
  const result = await paginatePublishedPosts(where, getPublicPostOrderBy(), options);
  return { category, result };
}

export async function listPublishedPostBundlesByTagSlug(
  tagSlug: string,
  options: PublicPageOptions = defaultPage
): Promise<{ tag: Tag; result: PaginatedResult<CardBundle> } | null> {
  const canonicalSlug = canonicalizeTagSlug(tagSlug);
  if (!canonicalSlug) return null;
  const tagRows = await taxonomyTags();
  const tagIds = tagIdsForSlugs(tagRows, new Set([canonicalSlug]));
  if (tagIds.length === 0) return null;

  const where = and(publishedPostFilter(), hasAnyTag(tagIds))!;
  const result = await paginatePublishedPosts(where, getPublicPostOrderBy(), options);
  if (result.totalItems === 0) return null;

  const tag = canonicalizeTag(tagRows.find((row) => row.id === tagIds[0])!);
  return { tag, result };
}

export async function listPublicTags(): Promise<PopularTag[]> {
  const rows = await db
    .select({ tag: tags, postId: posts.id })
    .from(tags)
    .innerJoin(postTags, eq(tags.id, postTags.tagId))
    .innerJoin(posts, eq(postTags.postId, posts.id))
    .where(publishedPostFilter());

  const grouped = new Map<string, Tag & { postIds: Set<string> }>();

  for (const row of rows) {
    const canonical = canonicalizeTag(row.tag);
    const existing = grouped.get(canonical.slug);
    if (existing) {
      existing.postIds.add(row.postId);
      if (row.tag.updatedAt > existing.updatedAt) {
        existing.updatedAt = row.tag.updatedAt;
      }
      continue;
    }

    grouped.set(canonical.slug, {
      ...canonical,
      id: `canonical-${canonical.slug}`,
      postIds: new Set([row.postId]),
    });
  }

  return [...grouped.values()]
    .map(({ postIds, ...tag }) => ({
      ...tag,
      postCount: postIds.size,
    }))
    .sort((left, right) => {
      if (right.postCount !== left.postCount) {
        return right.postCount - left.postCount;
      }
      return left.name.localeCompare(right.name);
    });
}

export async function listPopularTags(limit: number): Promise<PopularTag[]> {
  const rows = await listPublicTags();
  return rows.slice(0, limit);
}

export async function listPublicCategories(): Promise<PopularCategory[]> {
  const category = await editorialCategoryExpression();
  const rows = await db.select({
    category: category.as("editorial_category"),
    postCount: sql<number>`count(*)::int`,
    updatedAt: sql<string>`max(${posts.updatedAt})`,
  }).from(posts).where(publishedPostFilter()).groupBy(sql`"editorial_category"`);
  const bySlug = new Map(rows.map((row) => [row.category, row]));

  return EDITORIAL_CATEGORIES.map((entry) => {
    const stats = bySlug.get(entry.slug);
    return {
      ...toCategoryRecord(entry),
      postCount: stats?.postCount ?? 0,
      updatedAt: stats ? new Date(stats.updatedAt) : new Date(0),
    };
  });
}

export async function listPopularCategories(limit: number): Promise<PopularCategory[]> {
  const rows = await listPublicCategories();
  return rows.slice(0, limit);
}

export async function listAllTags(): Promise<Tag[]> {
  return db.select().from(tags).orderBy(asc(tags.name));
}

export async function listAllCategories(): Promise<Category[]> {
  return db.select().from(categories).orderBy(asc(categories.name));
}

type Neighbor = Pick<Post, "slug" | "title">;

export async function getPublishedNeighbors(
  currentPostId: string
): Promise<{ previous: Neighbor | null; next: Neighbor | null }> {
  const now = new Date();
  const [rank, publishedEpoch, updatedEpoch, id] = publicPostCursorKey(posts);
  const [current] = await db.select({
    rank: sql<string>`${rank}::text`,
    publishedEpoch: sql<string>`${publishedEpoch}::text`,
    updatedEpoch: sql<string>`${updatedEpoch}::text`,
    id: posts.id,
  }).from(posts).where(and(eq(posts.id, currentPostId), publishedPostFilter(now))).limit(1);
  if (!current) return { previous: null, next: null };

  const key = sql`(${rank}, ${publishedEpoch}, ${updatedEpoch}, ${id})`;
  const cursor = sql`(${current.rank}::bigint, ${current.publishedEpoch}::numeric,
    ${current.updatedEpoch}::numeric, ${current.id}::uuid)`;

  const neighbor = (previous: boolean) => {
    const order = previous ? desc : asc;
    return db
      .select(batchEnabled() ? { title: posts.title, slug: posts.slug } : getTableColumns(posts))
      .from(posts)
      .where(and(publishedPostFilter(now), previous ? sql`${key} < ${cursor}` : sql`${key} > ${cursor}`))
      .orderBy(order(rank), order(publishedEpoch), order(updatedEpoch), order(id))
      .limit(1);
  };

  const [[previous], [next]] = await Promise.all([neighbor(true), neighbor(false)]);
  return { previous: previous ?? null, next: next ?? null };
}

export type FullFeedBundle = CardBundle & { post: CardPost & Pick<Post, "contentMarkdown"> };

export function listPublishedPostsForFeed(limit: number, format: "index"): Promise<CardBundle[]>;
export function listPublishedPostsForFeed(limit?: number, format?: "full"): Promise<FullFeedBundle[]>;
export async function listPublishedPostsForFeed(limit = 50, format: "index" | "full" = "full"): Promise<CardBundle[]> {
  if (process.env.READER_FEEDS !== "true") {
    const rows = await db.select().from(posts).where(publishedPostFilter())
      .orderBy(...getPublicPostOrderBy()).limit(limit);
    return Promise.all(rows.map(hydratePostBundle));
  }
  const fields = format === "full" ? { ...cardColumns, contentMarkdown: posts.contentMarkdown } : cardColumns;
  const rows = await db.select(fields).from(posts).where(publishedPostFilter())
    .orderBy(...getPublicPostOrderBy()).limit(limit);
  return loadBatches(rows, false);
}

export async function listPublishedSlugs(): Promise<Array<{ slug: string; updatedAt: Date }>> {
  return db
    .select({ slug: posts.slug, updatedAt: posts.updatedAt })
    .from(posts)
    .where(publishedPostFilter())
    .orderBy(desc(posts.publishedAt));
}

export async function listPublishedPostsWithPublicOrder(): Promise<Post[]> {
  return db
    .select()
    .from(posts)
    .where(and(publishedPostFilter(), isNotNull(posts.publicOrder)))
    .orderBy(asc(posts.publicOrder), desc(posts.publishedAt));
}

export async function listRelatedPublishedPostBundles(
  bundle: PublicPostBundle,
  limit = 3
): Promise<CardBundle[]> {
  const currentCategorySlug = bundle.category?.slug ?? null;
  const currentTagSlugs = new Set(bundle.tags.map((tag) => tag.slug));
  const [tagRows, categoryRows] = await Promise.all([listAllTags(), listAllCategories()]);
  const canonicalTagById = new Map(tagRows.map((tag) => [tag.id, canonicalizeTag(tag)]));
  const categoryById = new Map(categoryRows.map((category) => [category.id, category]));
  const candidates = await db.select({
    id: posts.id,
    slug: posts.slug,
    title: posts.title,
    categoryId: posts.categoryId,
    publicOrder: posts.publicOrder,
    publishedAt: posts.publishedAt,
    updatedAt: posts.updatedAt,
  }).from(posts)
    .where(and(publishedPostFilter(), ne(posts.id, bundle.post.id)))
    .orderBy(...getPublicPostOrderBy())
    .limit(1000);

  if (candidates.length === 0) return [];

  const candidateTags = await db
    .select({ postId: postTags.postId, tagId: postTags.tagId })
    .from(postTags)
    .where(inArray(postTags.postId, candidates.map(({ id }) => id)));
  const tagsByPost = new Map<string, Tag[]>();
  for (const { postId, tagId } of candidateTags) {
    const tag = canonicalTagById.get(tagId);
    if (!tag?.slug) continue;
    const postTagList = tagsByPost.get(postId);
    if (postTagList) postTagList.push(tag);
    else tagsByPost.set(postId, [tag]);
  }

  const scored = candidates.flatMap((candidate) => {
    const tags = tagsByPost.get(candidate.id) ?? [];
    const category = resolveEditorialCategoryForPost(candidate, categoryById.get(candidate.categoryId ?? ""), tags);
    if (currentCategorySlug !== "career-reflections" && category.slug === "career-reflections") {
      return [];
    }
    const overlaps = new Set(tags.filter((tag) => currentTagSlugs.has(tag.slug)).map((tag) => tag.slug));
    const score = (category.slug === currentCategorySlug ? 100 : 0) + overlaps.size * 10;
    return [{ candidate, score }];
  });
  const selectedIds = scored
    .sort((left, right) => right.score - left.score || comparePublicPostOrder(left.candidate, right.candidate))
    .slice(0, limit)
    .map(({ candidate }) => candidate.id);
  if (selectedIds.length === 0) return [];

  const selected = await db.select(listingColumns()).from(posts)
    .where(and(publishedPostFilter(), inArray(posts.id, selectedIds)));
  const selectedById = new Map(selected.map((post) => [post.id, post]));
  return hydrateCards(selectedIds.flatMap((id) => {
    const post = selectedById.get(id);
    return post ? [post] : [];
  }));
}

function hydratePostBundle(post: Post) {
  return withReaderCache(post, loadPostBundle);
}

async function loadPostBundle(post: Post): Promise<PublicPostBundle> {
  const [categoryRow, tagRows, coverAsset] = await Promise.all([
    post.categoryId
      ? db.select().from(categories).where(eq(categories.id, post.categoryId)).limit(1)
      : Promise.resolve([]),
    db
      .select({ tag: tags })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, post.id))
      .orderBy(asc(tags.name)),
    post.coverAssetId
      ? db.select().from(assets).where(eq(assets.id, post.coverAssetId)).limit(1)
      : Promise.resolve([]),
  ]);
  const canonicalTags = canonicalizeTagList(tagRows.map((row) => row.tag));
  const canonicalCategory = resolveEditorialCategoryForPost(
    post,
    categoryRow[0] ?? null,
    canonicalTags
  );

  return {
    post,
    category: canonicalCategory,
    tags: canonicalTags,
    coverAsset: coverAsset[0] ?? null,
  };
}

export async function findAssetById(assetId: string): Promise<Asset | null> {
  const [asset] = await db.select().from(assets).where(eq(assets.id, assetId)).limit(1);
  return asset ?? null;
}
