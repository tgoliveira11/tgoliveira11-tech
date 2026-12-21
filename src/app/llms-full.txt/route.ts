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

export async function GET() {
  const text = await publicRead("document", ["llms-full.txt"], renderDocument);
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
