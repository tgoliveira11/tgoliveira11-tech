import { afterEach, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { encodeCatalog, digest, parseCatalog, projected } from "./catalog";
import * as store from "./catalog-store";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });
const namespace = randomUUID();
const date = new Date(0);
const tag = { id:"test", name:"Test", slug:"test", createdAt:date, updatedAt:date, postCount:3 };
const category = { ...tag, slug:"ai-engineering", description:null };
const cards = [1,2,3].map(i => ({
  post:{ id:randomUUID(), slug:String(i), title:"Test", excerpt:null, publishedAt:date, updatedAt:date,
    featured:false, pinned:false, categoryId:null, coverAssetId:null, readingTimeMinutes:null },
  category:{id:"c", name:"AI", slug:category.slug, description:null, createdAt:date, updatedAt:date},
  tags:[{id:"t", name:"Test", slug:"test", createdAt:date, updatedAt:date}], coverAsset:null,
}));
const data = {cards, tags:[tag], categories:[category], media:[]};
function wrap(value: unknown) {
  const payload = JSON.stringify(value);
  return JSON.stringify({schema:1,namespace,generation:randomUUID(),state:"ready",payload,digest:digest(payload)});
}
function enable() {
  vi.stubEnv("READER_SETTINGS_NAMESPACE",namespace);
  vi.stubEnv("READER_CATALOG","true");
  vi.stubEnv("READER_SETTINGS_STORE","fixture");
  vi.stubEnv("VERCEL",undefined);
  vi.stubEnv("DATABASE_URL","postgres://127.0.0.1/site_audit_smoke");
}

it("requires an intact, bounded and eligible catalog from this environment", () => {
  expect(parseCatalog(wrap(data),namespace)).toEqual(data);
  expect(parseCatalog(encodeCatalog(wrap(data)),namespace)).toEqual(data);
  expect(parseCatalog(encodeCatalog(wrap(data)),randomUUID())).toBeUndefined();
  expect(() => parseCatalog("gz1:invalid",namespace)).toThrow();
  expect(() => encodeCatalog("x".repeat(store.limit+1))).toThrow();
  expect(parseCatalog(wrap(data),randomUUID())).toBeUndefined();
  expect(parseCatalog(wrap(data).replace("Test","Other"),namespace)).toBeUndefined();
  expect(parseCatalog(" ".repeat(store.limit+1),namespace)).toBeUndefined();
  expect(parseCatalog(wrap({...data,cards:[{...cards[0],post:{...cards[0].post,
    publishedAt:new Date(Date.now()+60000)}}]}),namespace)).toBeUndefined();
  expect(() => parseCatalog(wrap({...data,contentMarkdown:"private"}),namespace)).toThrow();
});

it("serves complete indexes and clamped pages without SQL, falling back on pending and outage", async () => {
  enable();
  const live = vi.fn(async () => "live");
  const read = vi.spyOn(store,"readObject").mockResolvedValue({body:wrap(data),etag:"abc"});
  vi.stubEnv("READER_CATALOG_READS","off");
  expect(await projected(["home"],live)).toBe("live");
  expect(read).not.toHaveBeenCalled();
  live.mockClear();
  vi.stubEnv("READER_CATALOG_READS","true");
  expect(await projected(["home"],live)).toEqual(cards);
  expect(await projected(["listPublicTags"],live)).toEqual(data.tags);
  expect(await projected(["listPublicCategories"],live)).toEqual(data.categories);
  for (const [name, slug] of [["Tag","test"],["Category","ai-engineering"]]) {
    const key = "listPublishedPostBundlesBy"+name+"Slug";
    expect(await projected([key,slug,{page:99,pageSize:2}],live))
      .toMatchObject({result:{page:2,totalItems:3,items:[cards[2]]}});
    expect(await projected([key,"unknown",{pageSize:1}],live)).toBeNull();
  }
  expect(await projected(["blog",1,2],live)).toMatchObject({
    items:cards.slice(0,2),totalItems:3,totalPages:2,hasNextPage:true,hasPreviousPage:false,
  });
  expect(await projected(["blog",99,2],live)).toMatchObject({
    items:[cards[2]],page:2,hasNextPage:false,hasPreviousPage:true,
  });
  read.mockResolvedValueOnce({body:wrap({cards:[],tags:[],categories:[],media:[]}),etag:"empty"});
  expect(await projected(["blog",1,2],live)).toMatchObject({items:[],page:1,totalItems:0,totalPages:1});
  expect(live).not.toHaveBeenCalled();
  read.mockResolvedValueOnce({body:'{"state":"pending"}',etag:"new"});
  expect(await projected(["home"],live)).toBe("live");
  read.mockRejectedValueOnce(Error("offline"));
  expect(await projected(["blog",1,2],live)).toBe("live");
  read.mockRejectedValueOnce(Error("offline"));
  expect(await projected(["home"],live)).toBe("live");
  vi.stubEnv("READER_SETTINGS_STORE","private");
  vi.stubEnv("VERCEL_ENV","preview");
  expect(await projected(["home"],live)).toBe("live");
  vi.stubEnv("READER_CATALOG","false");
  expect(await projected(["home"],live)).toBe("live");
});

it("binds article bodies to one generation, namespace and exact public card set", async () => {
  const { decodeArticles } = await import("./article-snapshot");
  const generation = randomUUID();
  const snapshot = { generation, data };
  const rows = cards.map(({post}) => ({
    id: post.id, slug: post.slug, updatedAt: date, images:[], contentMarkdown: "Visible",
    canonicalUrl: null, seoTitle: null, seoDescription: null, ogTitle: null, ogDescription: null, ogAssetId: null,
  }));
  function encode(value: unknown) {
    const payload = JSON.stringify(value);
    return encodeCatalog(JSON.stringify({namespace,generation,payload,digest:digest(payload)}));
  }
  expect(decodeArticles(encode(rows),snapshot,namespace)).toEqual(rows);
  expect(decodeArticles(encode(rows),snapshot,randomUUID())).toBeUndefined();
  expect(decodeArticles(encode(rows),{...snapshot,generation:randomUUID()},namespace)).toBeUndefined();
  expect(decodeArticles(encode(rows.slice(1)),snapshot,namespace)).toBeUndefined();
  expect(decodeArticles(encode(rows),{...snapshot,data:{...data,cards:cards.slice(1)}},namespace)).toBeUndefined();
  expect(decodeArticles(encode(rows.map(r=>({...r,updatedAt:new Date(1)}))),snapshot,namespace)).toBeUndefined();
  expect(() => decodeArticles(encode(rows.map(r=>({...r,createdBy:"private"}))),snapshot,namespace)).toThrow();
});

it("serves article navigation from the current publication and stops on withdrawal", async () => {
  enable();
  vi.stubEnv("READER_CATALOG_READS","true");
  const { articlePage } = await import("./article-snapshot");
  const current = wrap(data);
  const {generation} = JSON.parse(current);
  const payload = JSON.stringify(cards.map(({post}) => ({
    id:post.id,slug:post.slug,updatedAt:date,contentMarkdown:"Published",
    canonicalUrl:null,seoTitle:null,seoDescription:null,ogTitle:null,ogDescription:null,ogAssetId:null,
  })));
  const side = encodeCatalog(JSON.stringify({namespace,generation,payload,digest:digest(payload)}));
  const read = vi.spyOn(store,"readObject").mockImplementation(async target => ({
    body:target.file.endsWith(".articles") ? side : current, etag:"test",
  }));
  expect(await articlePage("missing")).toBeUndefined();
  expect(await articlePage("2")).toMatchObject({
    bundle:{post:{slug:"2",contentMarkdown:"Published"}},
    neighbors:{previous:{slug:"1"},next:{slug:"3"}},
    related:[{post:{slug:"1"}},{post:{slug:"3"}}],
  });
  expect((await articlePage("1"))?.neighbors.previous).toBeNull();
  expect((await articlePage("3"))?.neighbors.next).toBeNull();
  read.mockResolvedValueOnce({body:'{"state":"pending"}',etag:"pending"});
  expect(await articlePage("2")).toBeUndefined();
  vi.stubEnv("READER_ARTICLES","off");
  expect(await articlePage("2")).toBeUndefined();
});

it("indexes only exact image sources for one intact media generation", async () => {
  const { activeImageSources, validMediaIndex } = await import("./media-index");
  const generation = randomUUID();
  const asset = { id:randomUUID(),postId:cards[0].post.id,storageKey:"posts/"+cards[0].post.id+"/a.jpg",
    storageProvider:"vercel-blob-private",mimeType:"image/jpeg",hash:null };
  const url = "/api/assets/"+asset.storageKey;
  expect((await activeImageSources(`<p>${url}</p><a href="${url}">link</a><img data-src="${url}">`)).size).toBe(0);
  expect(await activeImageSources(`<img src="${url}"><img src="${url}">`)).toEqual(new Set([url]));
  const encode = (entries:typeof asset[]) => JSON.stringify({namespace,generation,entries,
    digest:digest(JSON.stringify([namespace,generation,entries]))});
  const body = encode([asset]);
  expect(validMediaIndex(body,namespace,generation)).toEqual([asset]);
  expect(validMediaIndex(body,namespace,randomUUID())).toBeUndefined();
  expect(validMediaIndex(body,randomUUID(),generation)).toBeUndefined();
  expect(validMediaIndex(body.replace("a.jpg","x.jpg"),namespace,generation)).toBeUndefined();
  expect(validMediaIndex(encode([asset,asset]),namespace,generation)).toBeUndefined();
});
