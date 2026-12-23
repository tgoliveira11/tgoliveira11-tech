import { consultingPaths } from "../src/modules/public/consulting-paths";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { trackGoogleAnalyticsClick, trackGoogleAnalyticsNavigation } from "../src/components/public/google-analytics";
import { categoryPaths, MCP_SERVERS, OPEN_SOURCE_PROJECTS } from "../src/modules/public/open-source-portfolio";
import { CASES } from "../src/modules/public/case-studies";
import fixture from "./fixtures/professional-http-smoke.json";

const measurementId = "G-LOCALTEST";

async function main() {
  const base = new URL(process.argv[2] ?? "http://127.0.0.1:3011");
  assert.equal(base.protocol, "http:");
  assert(fixture.allowedHosts.includes(base.hostname), "Use a loopback preview");

  const guide = "/mcp/postforge-publisher";
  const references = new Set<string>();
  const registryProjects = new Set<string>();
  const guideSources = new Set<string>();
  const sections = new Set<string>();
  const routes = [...consultingPaths, ...fixture.htmlPages, ...categoryPaths, guide, "/products", "/portfolio",
    ...OPEN_SOURCE_PROJECTS.map(item => "/portfolio/" + item.id),
    ...CASES.map(item => "/projects/" + item.id), ...fixture.seeded.listingPaths, fixture.seeded.articlePath];
  const tested = new Set<string>();
  let activations = 0;

  for (const route of routes) {
    const location = new URL(route, base);
    const response = await fetch(location, { redirect: "manual", signal: AbortSignal.timeout(15_000) });
    assert.equal(response.status, 200, route);

    const html = load(await response.text());
    for (const anchor of html("a[href]").toArray()) {
      const link = html(anchor);
      const url = URL.parse(link.attr("href")!, location);
      if (!url || !["http:", "https:"].includes(url.protocol) || url.origin === location.origin) continue;
      const rel = new Set(link.attr("rel")?.split(/\s+/));
      assert.equal(link.attr("target"), "_blank", route);
      assert(rel.has("noopener") && rel.has("noreferrer") && !rel.has("opener"), route);
    }
    const capture: { name: string; fields: Record<string, unknown> }[] = [];
    Object.assign(globalThis, {
      document: { referrer: "" },
      window: {
        location,
        gtag(command: string, name: string, fields: Record<string, unknown>) {
          if (command === "event") capture.push({ name, fields });
        },
      },
    });

    if (consultingPaths.includes(route)) {
      trackGoogleAnalyticsNavigation(measurementId, route, location.searchParams);
      assert.deepEqual(capture.map(({ name }) => name), ["page_view", route === "/consulting" ? "consulting_view" : "service_view"]);
      assert.equal(capture[1].fields.service_id, route.split("/")[2] ?? "overview");
    }
    if (route === guide) {
      trackGoogleAnalyticsNavigation(measurementId, route, location.searchParams);
      assert.deepEqual(capture.map(({ name }) => name), ["page_view", "publisher_guide_view"]);
      assert.equal(capture[1].fields.page_path, route);
    }

    for (const anchor of html("a[data-analytics-event]").toArray()) {
      const link = html(anchor);
      const analyticsEvent = link.attr("data-analytics-event");
      const analyticsComponent = link.attr("data-analytics-component");
      const analyticsSource = link.attr("data-analytics-source");
      const href = link.attr("href");
      assert(href && analyticsEvent && analyticsComponent, route);
      const destination = new URL(href, location);
      const before = capture.length;
      trackGoogleAnalyticsClick(measurementId, destination.href, {
        analyticsEvent, analyticsComponent, analyticsSource, projectId: link.attr("data-project-id"),
      });
      assert.equal(capture.length, before + 1, `${route}: ${analyticsEvent} must emit once`);
      const { name, fields } = capture[before];
      assert.equal(name, analyticsEvent);
      assert.equal(fields.component, analyticsComponent);
      assert.equal(fields.page_path, location.pathname);
      assert.equal(fields.send_to, measurementId);
      assert.equal(fields.source, analyticsSource);
      if (name === "recruiter_booking_click" || name === "consulting_booking_click") {
        assert.equal(fields.link_url, undefined, "The external booking URL stays out of analytics");
      } else {
        assert.equal(fields.link_url, destination.origin + destination.pathname);
      }
      if (name === "publisher_guide_click") {
        assert.equal(destination.pathname, guide);
        guideSources.add(analyticsComponent);
      }
      if (name === "publisher_section_click") {
        assert.equal(route, guide);
        assert.equal(fields.section_id, destination.hash.slice(1));
        sections.add(destination.hash.slice(1));
      }
      if (name === "project_link_click") {
        assert(fields.repository_id);
        if (fields.project_target === "registry") {
          assert(["/portfolio", "/open-source", "/portfolio/category/mcp-servers"].includes(route));
          assert.equal(fields.source, "mcp_servers");
          assert.equal(destination.hostname, "registry.modelcontextprotocol.io");
          assert.equal(decodeURIComponent(destination.pathname.split("/")[3]), fields.mcp_name);
          registryProjects.add(String(fields.repository_id));
        }
        if (fields.project_target === "external_reference") {
          const match = MCP_SERVERS.find(({ server }) => server.registryName === fields.mcp_name);
          assert(match);
          assert.equal(fields.source, "mcp_servers");
          assert.equal(match.server.reference?.url, destination.href);
          assert.equal(fields.repository_id, new URL(match.project.url).pathname.slice(1));
          references.add(String(fields.repository_id));
        }
        assert(["external_reference", "website", "documentation", "article", "repository", "mcp_guide", "registry", "technical_details"].includes(String(fields.project_target)));
      }
      if (name === "case_study_index_click") {
        assert.equal(fields.case_study_id, destination.hash.slice(1) || destination.pathname.split("/").pop());
      }
      if (name === "github_cta_click" && analyticsComponent === "open_source") {
        assert.equal(fields.repository_id, destination.pathname.slice(1));
      }
      if (destination.origin === base.origin && destination.pathname.startsWith("/blog/")) {
        assert.equal(fields.article_slug, destination.pathname.slice("/blog/".length));
      }

      tested.add(name);
      activations++;
    }
  }

  for (const repository of ["outpost", "postforge", "zerocost-mcp", "selahkeep"]) {
    assert(references.has("tgoliveira11/" + repository), repository);
    assert(registryProjects.has("tgoliveira11/" + repository), repository);
  }
  assert.deepEqual([...guideSources].sort(), ["open_source"]);
  assert.deepEqual([...sections].sort(), Array.from({ length: 7 }, (_, i) => "section-" + (i + 1)));
  assert.deepEqual([...tested].sort(), [
    "about_cta_click", "about_selected_work_click", "about_work_cta_click",
    "article_author_about_click", "article_card_click", "article_cta_click",
    "case_study_index_click", "consulting_booking_click", "github_cta_click", "home_explore_work_click",
    "home_featured_insight_click", "linkedin_cta_click", "professional_nav_click",
    "project_discussion_click", "project_link_click", "publisher_guide_click", "publisher_section_click",
    "recruiter_booking_click", "recruiter_cta_click", "related_article_click", "resume_download", "service_evidence_click",
  ]);
  console.log(`Checked ${activations} rendered anchors across ${routes.length} routes and ${tested.size} click events with a local collector.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
