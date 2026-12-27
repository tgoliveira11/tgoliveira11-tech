import { discoveryRequest } from "@/modules/public/catalog-request";
import { readCatalog } from "@/modules/public/catalog";
import { publicRead } from "@/modules/public/reader-revisions";
import { NextResponse } from "next/server";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildLlmsTxt } from "@/modules/public/ai-discovery";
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
  const data = await readCatalog();
  const text = data ? buildLlmsTxt({config:await getBlogConfig(),posts:data.cards,tags:data.tags,categories:data.categories})
    : await publicRead("document", ["llms.txt"], renderDocument);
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
    listPublishedPostsForFeed(1000, "index"),
    listPublicTags(),
    listPublicCategories(),
  ]);

  return buildLlmsTxt({ config, posts, tags, categories });
}
