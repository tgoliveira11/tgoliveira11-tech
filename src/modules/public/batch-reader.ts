import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/get-db";
import { assets } from "@/modules/assets/assets.schema";
import { categories } from "@/modules/categories/categories.schema";
import { postTags, posts } from "@/modules/posts/posts.schema";
import type { Post } from "@/modules/posts/posts.types";
import { tags } from "@/modules/tags/tags.schema";
import type { Tag } from "@/modules/tags/tags.types";
import { canonicalizeTagList, resolveEditorialCategoryForPost } from "./editorial-taxonomy";

export const cardColumns = {
  id: posts.id, title: posts.title, slug: posts.slug, excerpt: posts.excerpt,
  publishedAt: posts.publishedAt, updatedAt: posts.updatedAt,
  featured: posts.featured, pinned: posts.pinned, categoryId: posts.categoryId,
  coverAssetId: posts.coverAssetId, readingTimeMinutes: posts.readingTimeMinutes,
};

export type CardPost = Pick<Post, keyof typeof cardColumns>;
export type CardBundle = {
  post: CardPost;
  tags: Tag[];
  category: typeof categories.$inferSelect | null;
  coverAsset: Pick<typeof assets.$inferSelect, "id" | "postId" | "publicUrl" | "altText" | "width" | "height"> | null;
};

function unique(ids: (string | null)[]) {
  return [...new Set(ids.filter((id): id is string => id !== null))];
}

// The caller has already applied visibility, rank and pagination. Never join
// one-to-many relations onto the query that chooses the page.
async function loadBatch<T extends CardPost>(rows: T[], covers: boolean) {
  const categoryIds = unique(rows.map(row => row.categoryId));
  const coverIds = covers ? unique(rows.map(row => row.coverAssetId)) : [];
  const [categoryRows, tagRows, coverRows] = await Promise.all([
    categoryIds.length ? db.select().from(categories).where(inArray(categories.id, categoryIds)) : [],
    db.select({ postId: postTags.postId, tag: tags }).from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(inArray(postTags.postId, rows.map(row => row.id))).orderBy(asc(tags.name)),
    coverIds.length ? db.select({
      id: assets.id, postId: assets.postId, publicUrl: assets.publicUrl,
      altText: assets.altText, width: assets.width, height: assets.height,
    }).from(assets).where(inArray(assets.id, coverIds)) : [],
  ]);
  const byCategory = new Map(categoryRows.map(row => [row.id, row]));
  const byCover = new Map(coverRows.map(row => [row.id, row]));
  const byPost = new Map<string, Tag[]>();
  for (const { postId, tag } of tagRows) {
    const list = byPost.get(postId) ?? [];
    list.push(tag);
    byPost.set(postId, list);
  }
  return rows.map(post => {
    const canonical = canonicalizeTagList(byPost.get(post.id) ?? []);
    return {
      post, tags: canonical,
      category: resolveEditorialCategoryForPost(post, byCategory.get(post.categoryId ?? ""), canonical),
      coverAsset: byCover.get(post.coverAssetId ?? "") ?? null,
    };
  });
}

export async function loadBatches<T extends CardPost>(rows: T[], covers: boolean) {
  const result: Awaited<ReturnType<typeof loadBatch<T>>> = [];
  for (let i = 0; i < rows.length; i += 200) {
    result.push(...await loadBatch(rows.slice(i, i + 200), covers));
  }
  return result;
}
