import { load } from "cheerio";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MCP_SERVERS, projectGroups, OPEN_SOURCE_PROJECTS } from "@/modules/public/open-source-portfolio";
import { solution } from "@/modules/public/solution-notes";
import { FeaturedOpenSource, ProjectNav, SolutionCatalog } from "./open-source-project";

describe("portfolio collections", () => {
  it("keeps every project discoverable and uses one technical route per repository", () => {
    const all = load(renderToStaticMarkup(<SolutionCatalog scope="all" />));
    const source = load(renderToStaticMarkup(<SolutionCatalog scope="source" />));
    const products = load(renderToStaticMarkup(<SolutionCatalog scope="products" />));
    expect(all("details:not([open]) input[type=search]")).toHaveLength(1);
    expect(all("section").first().attr("id")).toBe("mcp-servers");
    expect(source("section").first().attr("id")).toBe("foundations");
    expect(source("section").last().attr("id")).toBe("mcp-servers");
    for (const group of projectGroups) {
      expect(all("#" + group + " li")).toHaveLength(3);
      expect(all('a[href="/portfolio/category/' + group + '"]')).toHaveLength(1);
    }
    const full = load(renderToStaticMarkup(<SolutionCatalog scope="all" group="mcp-servers" />));
    expect(all("#mcp-servers button").text()).toContain("Show 1 more");
    const capture = full('a[href="https://www.selahkeep.com/capture-privacy"]').closest("li");
    expect(capture.text()).toContain("selahkeep_save_response");
    expect(capture.find('a[href*="selahkeep-capture-mcp"]')).toHaveLength(2);
    expect(capture.text()).toContain("Official MCP Registry");
    expect(capture.text()).toContain("npm package");
    for (const page of [all, source, full]) {
      const expected = page === full ? MCP_SERVERS : MCP_SERVERS.filter(({project}) => project.license);
      for (const { server } of expected) {
        if (!server.reference) continue;
        expect(page(`#mcp-servers a[href="${server.reference?.url}"]`)).toHaveLength(1);
      }
      expect(page("#mcp-servers h3").toArray().map(el => page(el).text())).toEqual(expected.map(({server}) => server.name));
    }
    const references = all('#mcp-servers a[href^="https://registry.modelcontextprotocol.io/"]').parent();
    expect(references).toHaveLength(MCP_SERVERS.filter(({project}) => project.license).length);
    references.each((_, element) => {
      expect(all(element).hasClass("col-span-full")).toBe(true);
    });
    const navigation = load(renderToStaticMarkup(<ProjectNav current="/portfolio" />));
    expect(navigation("a").toArray().map(link => link.attribs.href)).toEqual([
      "/portfolio", "/portfolio/category/mcp-servers", "/products", "/open-source",
    ]);
    expect(navigation("[aria-current=page]").text()).toBe("Overview");
    expect(all("select")).toHaveLength(3);
    expect(products("h3").toArray().map(el => products(el).text())).toEqual(["LiqSense", "PostForge", "Outpost", "SelahKeep"]);
    const notebook = products("li").filter((_, el) => products(el).find("h3").text() === "SelahKeep");
    expect(notebook.text()).toContain("Kanban");
    expect(notebook.text()).toContain("unlocking the vault");
    expect(notebook.find('a[href="https://www.selahkeep.com/#notebook"]')).toHaveLength(1);
    expect(products("#liqsense dt")).toHaveLength(3);
    expect(products("#liqsense details").text()).toContain("account IDs");
    expect(products('#liqsense a[href="https://www.liqsense.com/"]')).toHaveLength(1);
    expect(products('#liqsense a[href="https://www.liqsense.com/privacy/private-mode"]')).toHaveLength(1);
    for (const page of [all, source]) expect(page("#liqsense")).toHaveLength(0);
    for (const project of OPEN_SOURCE_PROJECTS) {
      const selector = `a[href="/portfolio/${project.id}"]`;
      const category = load(renderToStaticMarkup(<SolutionCatalog scope="all" group={project.group} />));
      expect(category(selector)).toHaveLength(1);
      expect(source(selector).length > 0).toBe(Boolean(project.license));
      expect(products(selector)).toHaveLength(solution(project).kind === "Product" ? 1 : 0);
      expect(solution(project).check).toBeTruthy();
      expect(project.documentation).toMatch(/^https:\/\//);
    }
  });

  it("protects outbound links and leaves internal destinations in the same tab", () => {
    const $ = load(renderToStaticMarkup(<><FeaturedOpenSource /><SolutionCatalog scope="products" /><SolutionCatalog scope="source" /><SolutionCatalog scope="all" /></>));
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
