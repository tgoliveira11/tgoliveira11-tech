import { load } from "cheerio";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OPEN_SOURCE_PROJECTS } from "@/modules/public/open-source-portfolio";
import { solution } from "@/modules/public/solution-notes";
import { FeaturedOpenSource, SolutionCatalog } from "./open-source-project";

describe("portfolio collections", () => {
  it("keeps every project discoverable and uses one technical route per repository", () => {
    const all = load(renderToStaticMarkup(<SolutionCatalog scope="all" />));
    const source = load(renderToStaticMarkup(<SolutionCatalog scope="source" />));
    const products = load(renderToStaticMarkup(<SolutionCatalog scope="products" />));
    expect(all("select")).toHaveLength(3);
    expect(products("h3").toArray().map(el => products(el).text())).toEqual(["PostForge", "Outpost", "SelahKeep"]);
    for (const project of OPEN_SOURCE_PROJECTS) {
      const selector = `a[href="/portfolio/${project.id}"]`;
      expect(all(selector)).toHaveLength(1);
      expect(source(selector).length > 0).toBe(Boolean(project.license));
      expect(products(selector)).toHaveLength(solution(project).kind === "Product" ? 1 : 0);
      expect(solution(project).check).toBeTruthy();
      expect(project.documentation).toMatch(/^https:\/\//);
    }
  });

  it("protects outbound links and leaves internal destinations in the same tab", () => {
    const $ = load(renderToStaticMarkup(<><FeaturedOpenSource /><SolutionCatalog scope="source" /><SolutionCatalog scope="all" /></>));
    expect($('img[src^="/portfolio/"]').length).toBeGreaterThanOrEqual(4);
    for (const item of $("a").toArray()) {
      const link = $(item);
      if (link.attr("href")?.startsWith("https:")) {
        expect(link.attr("target")).toBe("_blank");
        expect(link.attr("rel")).toBe("noopener noreferrer");
        expect(link.text()).toContain("opens in a new tab");
      } else {
        expect(link.attr("target")).toBeUndefined();
      }
    }
  });
});
