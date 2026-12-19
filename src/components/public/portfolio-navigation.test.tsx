import { load } from "cheerio";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { FeaturedOpenSource, RelatedProjects } from "./open-source-project";

// Next Link and native anchors have identical server HTML. Exclude router
// links so switching the fragment back to client routing fails this test.
vi.mock("next/link", () => ({ default: () => null }));

it("uses a native, single-fragment destination on both paths to MCP Servers", () => {
  const slug = "why-zerocost-mcp-returns-63-and-still-says-unknown";
  for (const panel of [<FeaturedOpenSource key="home" />, <RelatedProjects key="article" slug={slug} />]) {
    const $ = load(renderToStaticMarkup(panel));
    const links = $('a[data-analytics-event="professional_nav_click"]');
    expect(links).toHaveLength(1);
    expect(links.attr("href")).toBe("/open-source#mcp-servers");
  }
});
