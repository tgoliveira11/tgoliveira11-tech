import { discoveryRequest } from "@/modules/public/catalog-request";
import { articleRows } from "@/modules/public/article-snapshot";
import { readSnapshot } from "@/modules/public/catalog";
import { publicRead } from "@/modules/public/reader-revisions";
import { NextResponse } from "next/server";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildLlmsFullTxt } from "@/modules/public/ai-discovery";
import {
  listPublicCategories,
  listPublicTags,
  listPublishedPostsForFeed,
} from "@/modules/public/public-posts.repository";

export const dynamic = "force-dynamic";

export async function GET(request?: Request) {
  return discoveryRequest(render, request?.signal);
}

async function render() {
  const snapshot = await readSnapshot();
  const data = snapshot?.data;
  const rows = snapshot && await articleRows(snapshot);
  const byId = new Map(rows?.map(row => [row.id, row.contentMarkdown]));
  const text = data && rows && data.cards.every(c => byId.has(c.post.id))
    ? buildLlmsFullTxt({config:await getBlogConfig(),tags:data.tags,categories:data.categories,
      posts:data.cards.map(c => ({...c,post:{...c.post,contentMarkdown:byId.get(c.post.id)!}}))})
    : await publicRead("document", ["llms-full.txt"], renderDocument);
  return new NextResponse(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
    },
  });
}

async function renderDocument() {
  const [config, posts, tags, categories] = await Promise.all([
    getBlogConfig(),
    listPublishedPostsForFeed(1000),
    listPublicTags(),
    listPublicCategories(),
  ]);

  return buildLlmsFullTxt({ config, posts, tags, categories });
}
