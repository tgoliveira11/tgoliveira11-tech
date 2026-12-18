import { invalidateReaderCache } from "./reader-cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

function createChain(result: unknown, _terminal: "limit" | "offset" | "orderBy" | "where" = "limit") {
  void _terminal;
  const chain: Record<string, ReturnType<typeof vi.fn>> = {};
  const self = () => chain;
  for (const method of ["from", "where", "orderBy", "groupBy", "innerJoin", "leftJoin", "limit", "offset"]) {
    chain[method] = vi.fn(self);
  }
  chain.then = vi.fn((resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject)
  );
  chain.catch = vi.fn((reject: (reason: unknown) => unknown) =>
    Promise.resolve(result).catch(reject)
  );
  chain.finally = vi.fn((onFinally: () => void) => Promise.resolve(result).finally(onFinally));
  return chain;
}

const selectMock = vi.hoisted(() => vi.fn());

vi.mock("@/db/get-db", () => ({
  db: { select: selectMock },
}));

import type { Post } from "@/modules/posts/posts.types";
import {
  findAssetById,
  getPublishedPostBundleBySlug,
  listAllCategories,
  listAllTags,
  listPopularCategories,
  listPopularTags,
  listPublicCategories,
  listPublicTags,
  listPublishedPostBundlesByCategorySlug,
  listPublishedPostBundlesByTagSlug,
  listPublishedPostBundlesPaginated,
  listPublishedPostsWithPublicOrder,
  listRelatedPublishedPostBundles,
  listPublishedSlugs,
  searchPublishedPostBundles,
} from "@/modules/public/public-posts.repository";

function makePost(id: string, overrides: Partial<Post> = {}): Post {
  const now = new Date("2026-06-14T12:00:00.000Z");
  return {
    id,
    title: `Post ${id}`,
    slug: `post-${id}`,
    excerpt: "Excerpt",
    contentMarkdown: "Body",
    contentHtmlCache: null,
    coverAssetId: null,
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
    ogAssetId: null,
    readingTimeMinutes: 1,
    createdBy: "user",
    updatedBy: "user",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("public posts repository extended", () => {
  beforeEach(() => {
    invalidateReaderCache();
    selectMock.mockReset();
  });

  it("starts the first page read without waiting for the total and reuses its result", async () => {
    const pageQuery = createChain([makePost("first")], "offset");
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ count: 1 }], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => pageQuery) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) });

    const pending = listPublishedPostBundlesPaginated({ page: 1, pageSize: 10 });
    expect(pageQuery.offset).toHaveBeenCalledWith(0);
    expect((await pending).items).toHaveLength(1);
    expect(pageQuery.offset).toHaveBeenCalledTimes(1);
  });

  it("listPublishedPostBundlesPaginated returns paginated bundles", async () => {
    const post = makePost("post-1");
    const pageQuery = createChain([post], "offset");
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ count: 21 }], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => pageQuery) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) });

    const result = await listPublishedPostBundlesPaginated({ page: 99999, pageSize: 10 });

    expect(result.items).toHaveLength(1);
    expect(result.totalItems).toBe(21);
    expect(result.page).toBe(3);
    expect(result.hasNextPage).toBe(false);
    expect(pageQuery.offset).toHaveBeenCalledWith(20);
    expect(pageQuery.limit).toHaveBeenCalledWith(10);
  });

  it("getPublishedPostBundleBySlug returns null when missing", async () => {
    selectMock.mockReturnValueOnce({ from: vi.fn(() => createChain([], "limit")) });

    await expect(getPublishedPostBundleBySlug("missing")).resolves.toBeNull();
  });

  it("getPublishedPostBundleBySlug hydrates a bundle", async () => {
    const post = makePost("post-1");
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([post], "limit")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) });

    const bundle = await getPublishedPostBundleBySlug("post-post-1");

    expect(bundle?.post.id).toBe("post-1");
  });

  it("searchPublishedPostBundles returns empty for blank query", async () => {
    await expect(searchPublishedPostBundles("   ")).resolves.toMatchObject({ items: [], totalItems: 0 });
  });

  it("searchPublishedPostBundles hydrates search results", async () => {
    const post = makePost("post-1");
    const pageQuery = createChain([post], "offset");
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ count: 21 }], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => pageQuery) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) });

    const result = await searchPublishedPostBundles("hello", { page: 2, pageSize: 10 });

    expect(result.items).toHaveLength(1);
    expect(result.totalItems).toBe(21);
    expect(pageQuery.offset).toHaveBeenCalledWith(10);
  });

  it("listPublishedPostBundlesByCategorySlug returns null when category missing", async () => {
    selectMock.mockReturnValueOnce({ from: vi.fn(() => createChain([], "limit")) });

    await expect(listPublishedPostBundlesByCategorySlug("missing")).resolves.toBeNull();
  });

  it("listPublishedPostBundlesByCategorySlug returns category and posts", async () => {
    const category = {
      id: "cat-1",
      name: "Technology & Architecture",
      slug: "technology-architecture",
      description: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const post = makePost("post-1", { categoryId: "cat-1" });

    const pageQuery = createChain([post], "offset");
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([category], "orderBy")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ count: 26 }], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => pageQuery) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([category], "limit")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) });

    const result = await listPublishedPostBundlesByCategorySlug("software-solution-architecture", {
      page: 3, pageSize: 12,
    });

    expect(result?.category.name).toBe("Software & Solution Architecture");
    expect(result?.result.items).toHaveLength(1);
    expect(result?.result.totalItems).toBe(26);
    expect(pageQuery.offset).toHaveBeenCalledWith(24);
    expect(pageQuery.limit).toHaveBeenCalledWith(12);
  });

  it("listPublishedPostBundlesByTagSlug returns null when tag missing", async () => {
    selectMock.mockReturnValueOnce({ from: vi.fn(() => createChain([], "offset")) });

    await expect(listPublishedPostBundlesByTagSlug("missing")).resolves.toBeNull();
  });

  it("listPublishedPostBundlesByTagSlug returns tag and posts", async () => {
    const tag = {
      id: "tag-1",
      name: "TypeScript",
      slug: "typescript",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const post = makePost("post-1");

    const pageQuery = createChain([post], "offset");
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([tag], "orderBy")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ count: 21 }], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => pageQuery) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ tag }], "orderBy")) });

    const result = await listPublishedPostBundlesByTagSlug("typescript", { page: 2, pageSize: 10 });

    expect(result?.tag.slug).toBe("typescript");
    expect(result?.tag.name).toBe("typescript");
    expect(result?.result.items).toHaveLength(1);
    expect(result?.result.totalItems).toBe(21);
    expect(pageQuery.offset).toHaveBeenCalledWith(10);
    expect(pageQuery.limit).toHaveBeenCalledWith(10);
  });

  it("hydrates only selected related posts and retains editorial ranking", async () => {
    const current = makePost("current");
    const first = makePost("first", { title: "AI article", publicOrder: 1 });
    const selected = makePost("selected", { publicOrder: 2 });
    const excluded = makePost("excluded", { slug: "a-letter-to-my-past-self", publicOrder: 3 });
    const candidateQuery = createChain([first, selected, excluded]);
    const selection = { id: "editorial-architecture", slug: "software-solution-architecture",
      name: "Architecture", description: null, createdAt: new Date(0), updatedAt: new Date(0) };

    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) })
      .mockReturnValueOnce({ from: vi.fn(() => candidateQuery) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([selected], "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain([], "orderBy")) });

    const related = await listRelatedPublishedPostBundles({
      post: current,
      category: selection,
      tags: [],
      coverAsset: null,
    }, 1);

    expect(related.map(({ post }) => post.id)).toEqual(["selected"]);
    expect(selectMock.mock.calls[2]?.[0]).not.toHaveProperty("contentMarkdown");
    expect(candidateQuery.limit).toHaveBeenCalledWith(1000);
    expect(selectMock).toHaveBeenCalledTimes(6);
  });

  it("listPublicTags and listPopularTags slice results", async () => {
    const now = new Date();
    const rows = [
      {
        tag: { id: "tag-1", name: "softwareArchitecture", slug: "softwarearchitecture", createdAt: now, updatedAt: now },
        postId: "post-1",
      },
      {
        tag: { id: "tag-2", name: "cloudArchitecture", slug: "cloudarchitecture", createdAt: now, updatedAt: now },
        postId: "post-2",
      },
    ];
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain(rows, "where")) })
      .mockReturnValueOnce({ from: vi.fn(() => createChain(rows, "where")) });

    const all = await listPublicTags();
    expect(all).toHaveLength(2);
    expect(all.map((tag) => tag.slug)).toEqual(["cloud-architecture", "software-architecture"]);

    const popular = await listPopularTags(1);
    expect(popular).toHaveLength(1);
  });

  it("listPublicCategories and listPopularCategories slice results", async () => {
    for (let query = 0; query < 6; query += 1) {
      selectMock.mockReturnValueOnce({ from: vi.fn(() => createChain([])) });
    }

    const all = await listPublicCategories();
    expect(all).toHaveLength(5);
    expect(all[0]?.slug).toBe("ai-engineering");

    const popular = await listPopularCategories(1);
    expect(popular).toHaveLength(1);
  });

  it("listAllTags and listAllCategories return ordered rows", async () => {
    selectMock
      .mockReturnValueOnce({ from: vi.fn(() => createChain([{ id: "tag-1", name: "A", slug: "a" }], "orderBy")) })
      .mockReturnValueOnce({
        from: vi.fn(() =>
          createChain([{ id: "cat-1", name: "A", slug: "a", description: null }], "orderBy")
        ),
      });

    await expect(listAllTags()).resolves.toHaveLength(1);
    await expect(listAllCategories()).resolves.toHaveLength(1);
  });

  it("listPublishedSlugs returns slug rows", async () => {
    selectMock.mockReturnValueOnce({
      from: vi.fn(() => createChain([{ slug: "hello", updatedAt: new Date() }], "orderBy")),
    });

    await expect(listPublishedSlugs()).resolves.toEqual([
      { slug: "hello", updatedAt: expect.any(Date) },
    ]);
  });

  it("listPublishedPostsWithPublicOrder returns ordered posts", async () => {
    selectMock.mockReturnValueOnce({
      from: vi.fn(() => createChain([makePost("post-1", { publicOrder: 1 })], "orderBy")),
    });

    await expect(listPublishedPostsWithPublicOrder()).resolves.toHaveLength(1);
  });

  it("findAssetById returns null when missing", async () => {
    selectMock.mockReturnValueOnce({ from: vi.fn(() => createChain([], "limit")) });

    await expect(findAssetById("missing")).resolves.toBeNull();
  });

  it("findAssetById returns an asset", async () => {
    const asset = { id: "asset-1", postId: "post-1" };
    selectMock.mockReturnValueOnce({ from: vi.fn(() => createChain([asset], "limit")) });

    await expect(findAssetById("asset-1")).resolves.toEqual(asset);
  });
});
