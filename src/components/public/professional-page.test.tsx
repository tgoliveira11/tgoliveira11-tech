import { existsSync } from "node:fs";
import { FeaturedOpenSource, RelatedProjects } from "./open-source-project";
import { load } from "cheerio";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AboutCtaLinks } from "@/components/public/about-cta-links";
import { HomeHero } from "@/components/public/home-hero";
import { ProfessionalContextLinks } from "@/components/public/professional-context-links";
import { ProfessionalPageBody } from "@/components/public/professional-page-view";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteNav } from "@/components/public/site-nav";
import type { BlogConfig } from "@/modules/public/blog-config";


vi.mock("next/navigation", () => ({ usePathname: () => "/experience" }));

const config: BlogConfig = {
  title: "Site",
  description: "Test site",
  baseUrl: "https://example.com",
  postsPerPage: 5,
  rssEnabled: true,
  analyticsEnabled: false,
  defaultSeoImage: "",
};

describe("professional pages server html", () => {
  it("groups the footer into three short lists with unique destinations", () => {
    const $ = load(renderToStaticMarkup(<SiteFooter config={config} />));
    expect($("footer nav h2").toArray().map(el => $(el).text())).toEqual(["Profile", "Work", "Connect"]);
    expect($("footer nav a").toArray().map(el => $(el).text())).toEqual([
      "About", "Resume", "For Recruiters", "Case Studies", "Projects", "Consulting", "Insights",
      "Contact", "LinkedIn", "GitHub", "RSS",
    ]);
    expect(new Set($("footer a").toArray().map(el => el.attribs.href)).size).toBe(12);
  });

  it("gives every open source card a distinct local image with alternative text", () => {
    const $ = load(renderToStaticMarkup(<ProfessionalPageBody page="openSource" baseUrl="https://example.com" />));
    const cards = $("section > ul > li").has("h3");
    expect(cards.length).toBeGreaterThanOrEqual(14);
    const paths = new Set<string>();
    for (const card of cards) {
      const image = $(card).children("img");
      expect(image).toHaveLength(1);
      const path = image.attr("src") ?? "";
      expect(path).toMatch(/^\/portfolio\/[a-z0-9-]+\.(svg|webp)$/);
      expect(existsSync("public" + path)).toBe(true);
      expect(image.attr("alt")?.trim()).toBeTruthy();
      paths.add(path);
    }
    expect(paths.size).toBe(cards.length);
  });

  it("places both controls in the same header actions row", () => {
    const nav = load(renderToStaticMarkup(<SiteNav><button>Theme</button></SiteNav>));
    expect(nav('.editorial-header-actions > button + a[href="/recruiters"]')).toHaveLength(1);
  });

  it("groups the responsive portrait with the current role and employer", () => {
    const hero = load(renderToStaticMarkup(<HomeHero />));
    expect(hero("figure img").attr("sizes")).toContain("96px");
    expect(hero("figure figcaption").text()).toContain("TELUS Digital");
    expect(hero("figure figcaption").text()).toContain("Engineering Lead");
    expect(hero("figure + .editorial-hero-copy h1")).toHaveLength(1);
  });

  it("connects the homepage, portfolio and matching article only", () => {
    const slug = "why-zerocost-mcp-returns-63-and-still-says-unknown";
    const home = load(renderToStaticMarkup(<FeaturedOpenSource />));
    expect(home('a[href="https://outpost.tgoliveira11.tech/"]')).toHaveLength(1);
    expect(home('a[href="https://outpost.tgoliveira11.tech/agents"]')).toHaveLength(1);
    expect(home("h3").toArray().map((el) => home(el).text())).toEqual(["ZeroCost MCP", "PostForge", "Outpost"]);
    expect(home('a[href="https://postforge.tgoliveira11.tech/"]')).toHaveLength(1);
    expect(home('a[href="/mcp/postforge-publisher"]')).toHaveLength(1);
    expect(home(`a[href="/blog/${slug}"]`)).toHaveLength(1);
    expect(home('a[href="/open-source#mcp-servers"]')).toHaveLength(1);
    const article = load(renderToStaticMarkup(<RelatedProjects slug={slug} />));
    expect(article('aside a[href*="#"]')).toHaveLength(1);
    expect(article('aside a[href*="#"]').attr("href")).toBe("/open-source#mcp-servers");
    expect(article("aside h2").text()).toBe("ZeroCost MCP");
    expect(article('a[href^="/blog/"]')).toHaveLength(0);
    expect(renderToStaticMarkup(<RelatedProjects slug="unrelated" />)).toBe("");
  });

  it("leads the MCP servers group with a single attributed ZeroCost repository link", () => {
    const $ = load(renderToStaticMarkup(<ProfessionalPageBody page="openSource" baseUrl="https://example.com" />));
    expect($("#mcp-servers h3").toArray().map(el => $(el).text())).toEqual([
      "ZeroCost MCP", "PostForge Publisher MCP", "Outpost MCP",
    ]);
    const references = $("#mcp-servers li").toArray().map(el => $(el).find('a[href*="glama.ai/"], a[href*="gatherhq.com/"], a[href*="mcprush.com/"]'));
    expect(references.map(link => link.attr("href"))).toEqual([
      "https://glama.ai/mcp/servers/tgoliveira11/zerocost-mcp",
      "https://www.gatherhq.com/a2aresearch/tools/content/tgoliveira11-postforge",
      "https://mcprush.com/thiago-goulart-de-oliveira/outpost-mcp",
    ]);
    for (const link of references) {
      expect(link).toHaveLength(1);
      expect(link.attr("target")).toBe("_blank");
      expect(link.attr("rel")).toBe("noopener noreferrer");
    }
    expect(references[2].text()).toContain("Security A · mcprush (v1.0.0)");
    const registry = $('#mcp-servers a[href^="https://registry.modelcontextprotocol.io/"]');
    expect(registry.toArray().map(el => $(el).attr("href"))).toEqual(
      ["zerocost-mcp", "postforge", "outpost-mcp"].map(name =>
        "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.tgoliveira11%2F" + name + "/versions/latest")
    );
    const outpost = "https://outpost.tgoliveira11.tech";
    for (const path of ["/agents", "/blog/local-agent-mail"]) {
      expect($('#mcp-servers a[href="' + outpost + path + '"]')).toHaveLength(1);
    }
    for (const path of ["/start", "/blog/choosing-an-outpost-deployment"]) {
      expect($('#foundations a[href="' + outpost + path + '"]')).toHaveLength(1);
    }
    expect($("#mcp-servers")).toHaveLength(1);
    const publisher = $('#mcp-servers li').filter((_, el) => $(el).find("h3").text() === "PostForge Publisher MCP");
    expect(publisher.find('a[href="/mcp/postforge-publisher"]').attr("data-analytics-event")).toBe("publisher_guide_click");
    expect($('#foundations a[href="https://postforge.tgoliveira11.tech/"]')).toHaveLength(1);
    expect($('a[href="https://github.com/tgoliveira11/postforge"]')).toHaveLength(1);
    const link = $('a[href="https://github.com/tgoliveira11/zerocost-mcp"]');
    expect(link).toHaveLength(1);
    expect(link.text()).toMatch(/Source code|GitHub/);
    expect(link.attr("data-analytics-event")).toBe("github_cta_click");
    expect(link.attr("data-analytics-component")).toBe("open_source");
    const card = $('#mcp-servers li').first();
    expect(card.find("a").toArray()).toContain(link[0]);
    expect(card.find('a[href$="/docs/USAGE.md"]')).toHaveLength(1);
    expect(card.find('a[href^="/blog/"]').text()).toContain("Why ZeroCost MCP");
    expect(card.find('a[href="https://zerocost.tgoliveira11.tech/"]')).toHaveLength(1);
    expect(card.text()).toContain("Apache-2.0");
    expect(card.find("time").attr("datetime")).toBe("2026-12-18");
  });


  it("distinguishes independent work from employment and exposes evidence before hydration", () => {
    const $ = load(renderToStaticMarkup(<ProfessionalPageBody page="skills" baseUrl="https://example.com" />));
    expect($("details[data-skills]")).toHaveLength(8);
    expect($("#ios").text()).toContain("SwiftUI");
    expect($("#ios").text()).toContain("Independent projects");
    expect($("#ios").text()).not.toContain("Open source");
    expect($("#ios a").attr("href")).toBe("/products#liqsense");
    expect($("#mcp a")).toHaveLength(4);
    expect($("#agentic-systems").text()).toContain("Hands-on");
    expect($("#browser-extensions").text()).toContain("Native Messaging");
    expect($("#text-to-sql a[href^='/blog/']")).toHaveLength(1);
    $("details[data-skills] li").each((_, el) => {
      expect($(el).find("a").length).toBeGreaterThan(0);
    });
  });

  it("renders employment, skills, projects, and recruiter interests without a script runtime", () => {
    const experience = renderToStaticMarkup(<ProfessionalPageBody page="experience" baseUrl="https://example.com" />);
    const skills = renderToStaticMarkup(<ProfessionalPageBody page="skills" baseUrl="https://example.com" />);
    const projects = renderToStaticMarkup(<ProfessionalPageBody page="projects" baseUrl="https://example.com" />);
    const resume = renderToStaticMarkup(<ProfessionalPageBody page="resume" baseUrl="https://example.com" />);
    const recruiters = renderToStaticMarkup(<ProfessionalPageBody page="recruiters" baseUrl="https://example.com" />);
    const contact = renderToStaticMarkup(<ProfessionalPageBody page="contact" baseUrl="https://example.com" />);
    const openSource = renderToStaticMarkup(<ProfessionalPageBody page="openSource" baseUrl="https://example.com" />);

    expect(experience).toContain("TELUS Digital");
    expect(experience).toContain("Jan 2025");
    expect(experience).toContain("eSelf");
    expect(experience).toContain("Current");
    expect(experience).not.toContain("Invalid Date");
    expect(experience).not.toContain("gmail");
    expect(skills).toContain("Accountable leadership");
    expect(skills).toContain("Python");
    expect(projects).not.toContain("Explore by competency");
    expect(projects).toContain("Electronic forms replaced paper reports");
    expect(resume).toContain("Thiago Goulart de Oliveira");
    expect(load(resume)('a[download][href="/resume/pdf"]')).toHaveLength(1);
    expect(load(experience)('a[href^="/projects/"]')).toHaveLength(6);
    expect(load(resume)("ol > li")).toHaveLength(8);
    expect(load(experience)("ol > li")).toHaveLength(8);
    expect(resume).toContain("Core competencies");
    expect(experience).not.toContain("Core competencies");
    for (const path of ["/experience", "/resume"]) {
      expect(load(contact)(`a[href="${path}"]`)).toHaveLength(1);
    }
    expect(contact + resume).not.toMatch(/not stated|no contact form|stays private/);
    expect(resume).not.toContain("Engineering Director");
    expect(recruiters).toContain("Where I can contribute");
    const contributions = load(recruiters)("section").first();
    expect(contributions.find("h3")).toHaveLength(3);
    expect(contributions.find("p")).toHaveLength(3);
    expect(contributions.find("details")).toHaveLength(0);
    expect(contributions.text()).not.toMatch(/Example roles|Roles of interest|Engineering Director/);
    expect(recruiters).toContain("Native/Bilingual");
    expect(contact).toContain("Connect on LinkedIn");
    expect(openSource).toContain("PostForge");
    expect(openSource).toContain("Outpost");
    expect(load(openSource)("li").text()).not.toContain("Public source · no license identified");
    expect(openSource).toContain("Contributions to other projects");
    expect(openSource).toContain("secure-auth monorepo");
    expect(openSource).toContain("consumer-demo");
    const profile = load(experience)('nav[aria-label="Professional profile"]');
    expect(profile.find("a").toArray().map(link => link.attribs.href)).toEqual(["/experience", "/skills", "/resume", "/contact"]);
    expect(profile.find('[aria-current="page"]').attr("href")).toBe("/experience");
    expect(load(projects)('nav[aria-label="Professional profile"]')).toHaveLength(0);
    expect(load(experience)('a[href="/recruiters"]')).toHaveLength(0);
  });

  it("indexes every case study in display order, with a unique keyboard-focusable destination", () => {
    const html = load(renderToStaticMarkup(<ProfessionalPageBody page="projects" baseUrl={config.baseUrl} />));
    const links = html('a[data-analytics-event="case_study_index_click"]').toArray();
    const targets = [
      "enterprise-ai", "gol-multi-cloud", "gol-aircraft-maintenance",
      "saas-modernization", "b2b-mobility", "frontpay",
    ];

    expect(links.map((link) => html(link).attr("href"))).toEqual(targets.map((id) => `/projects/${id}`));
    expect(html("li[id][tabindex]").toArray().map((item) => html(item).attr("id"))).toEqual(targets);
    links.forEach((link, index) => {
      expect(html(link).attr("data-analytics-event")).toBe("case_study_index_click");
      expect(html(link).attr("data-analytics-component")).toBe("case_study_index");
      const target = html(`#${targets[index]}`);
      expect(target).toHaveLength(1);
      expect(target.attr("tabindex")).toBe("-1");
      expect(html(link).attr("aria-label")).toContain(target.find("h3").text().trim());
    });
  });

  it("links the About hero to distinct project, article, and external destinations", () => {
    const hero = load(renderToStaticMarkup(<AboutCtaLinks />));
    expect(hero("a").toArray().map((link) => [
      hero(link).attr("href"), hero(link).attr("data-analytics-event"),
    ])).toEqual([
      ["/projects", "about_work_cta_click"],
      ["/blog", "about_cta_click"],
      ["https://www.linkedin.com/in/tgoliveira", "linkedin_cta_click"],
      ["https://github.com/tgoliveira11", "github_cta_click"],
    ]);
    const closing = load(renderToStaticMarkup(<AboutCtaLinks showContentLinks={false} />));
    expect(closing("a")).toHaveLength(2);
    expect(closing('a[target="_blank"]')).toHaveLength(2);
  });

  it("links only the PostForge name in the footer credit to the project website", () => {
    const $ = load(renderToStaticMarkup(<SiteFooter config={config} />));
    const credit = $('footer p:contains("Powered by")');
    const link = credit.find("a");
    expect(link).toHaveLength(1);
    expect(link.text().trim()).toBe("PostForge");
    expect(link.attr("href")).toBe("https://postforge.tgoliveira11.tech/");
    expect(link.attr("data-analytics-component")).toBe("site_footer");
    expect(link.attr("data-analytics-event")).toBe("project_link_click");
    expect(link.attr("data-project-id")).toBe("postforge");
  });

  it("assigns exactly one recruiter event to each entry link", () => {
    const placements = [
      [renderToStaticMarkup(<HomeHero />), "home_hero"],
      [renderToStaticMarkup(<SiteNav />), "site_nav"],
      [renderToStaticMarkup(<SiteFooter config={config} />), "site_footer"],
      [renderToStaticMarkup(<ProfessionalContextLinks categorySlug="engineering-leadership" />), "article_professional_context"],
    ];

    for (const [html, component] of placements) {
      const links = html.match(/<a\b[^>]*href="\/recruiters"[^>]*>/g) ?? [];
      expect(links).toHaveLength(1);
      expect(links[0]?.match(/data-analytics-event="[^"]+"/g)).toEqual(['data-analytics-event="recruiter_cta_click"']);
      expect(links[0]).toContain(`data-analytics-component="${component}"`);
    }
  });

  it("exposes the case studies, article section, and résumé as explicit destinations", () => {
    const home = renderToStaticMarkup(<HomeHero />);
    expect(home).toContain("Engineering leadership for enterprise AI");
    expect(home).toMatch(/href="\/projects"[^>]*>Explore Case Studies/);
    expect(home).toMatch(/href="\/experience"[^>]*>View Experience/);

    const recruiters = renderToStaticMarkup(<ProfessionalPageBody page="recruiters" baseUrl={config.baseUrl} />);
    expect(load(recruiters)("h1").text()).toBe(load(home)("h1").text());
    expect(load(recruiters)("h1").attr("class")).toBe(load(home)("h1").attr("class"));
    expect(recruiters).toMatch(/href="\/resume"[^>]*>View résumé/);
  });

  it("keeps one set of recruiter actions and attributes LinkedIn to the introduction", () => {
    const recruiters = renderToStaticMarkup(<ProfessionalPageBody page="recruiters" baseUrl={config.baseUrl} />);
    const links = recruiters.match(/<a\b[^>]*data-analytics-event="linkedin_cta_click"[^>]*>/g) ?? [];
    expect(links).toHaveLength(1);
    expect(links[0]).toContain('data-analytics-source="recruiter_top"');
    const $ = load(recruiters);
    for (const path of ["/experience", "/resume", "/projects"]) {
      expect($(`a[href="${path}"]`)).toHaveLength(1);
    }
    expect(recruiters).not.toContain("Contact and resources");
    expect(recruiters).not.toContain("Professional profile");

    const contact = renderToStaticMarkup(<ProfessionalPageBody page="contact" baseUrl={config.baseUrl} />);
    expect(contact).not.toContain('data-analytics-source="recruiter_');
  });
});
