import { discoveryRequest } from "@/modules/public/catalog-request";
import { readCatalog } from "@/modules/public/catalog";
import { publicRead } from "@/modules/public/reader-revisions";
import { NextResponse } from "next/server";
import { getBlogConfig } from "@/modules/public/blog-config";
import { buildRssXml } from "@/modules/public/rss";
import { listPublishedPostsForFeed } from "@/modules/public/public-posts.service";

export const dynamic = "force-dynamic";

export async function GET(request?: Request) {
  return discoveryRequest(render, request?.signal);
}

async function render() {
  const config = await getBlogConfig();

  if (!config.rssEnabled) {
    return new NextResponse("RSS feed disabled", { status: 404 });
  }

  const data = await readCatalog();
  const xml = data ? buildRssXml(config, data.cards.slice(0,50)) : await publicRead("document", ["rss.xml", config], async () => {
    const bundles = await listPublishedPostsForFeed(50, "index");
    return buildRssXml(config, bundles);
  });

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
    },
  });
}
