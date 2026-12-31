import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OPEN_SOURCE_PROJECTS } from "@/modules/public/open-source-portfolio";
import { GOOGLE_ANALYTICS_MEASUREMENT_ID } from "@/modules/public/google-analytics";
import {
  GoogleAnalytics,
  loadGoogleAnalytics,
  trackGoogleAnalyticsArticleEvent,
  trackGoogleAnalyticsClick,
  trackGoogleAnalyticsNavigation,
  trackGoogleAnalyticsWebVitals,
} from "./google-analytics";

const measurementId = "G-LOCALTEST";

function readSource(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

function stubBrowser(location: string, referrer: string) {
  const gtag = vi.fn();
  const scriptElement = {};
  const document = {
    referrer,
    title: "A page title that repeats private@example.test",
    getElementById: vi.fn(() => null),
    createElement: vi.fn(() => scriptElement),
    head: { append: vi.fn() },
  };
  const storage = new Map();
  const browser = {
    location: new URL(location),
    gtag,
    sessionStorage: {
      getItem: (key: string) => storage.get(key),
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  };
  vi.stubGlobal("window", browser);
  vi.stubGlobal("document", document);

  const events = () => gtag.mock.calls.filter(([command]) => command === "event");
  return { browser, document, events, gtag, scriptElement };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Google Analytics public wiring", () => {
  it("loads GA only from the public route group layout", () => {
    for (const group of ["(public)", "(profile)"]) {
      expect(readSource(`src/app/${group}/layout.tsx`)).toContain("PublicPageFrame");
    }
    const publicLayout = readSource("src/components/public/public-page-frame.tsx");
    const rootLayout = readSource("src/app/layout.tsx");

    expect(GOOGLE_ANALYTICS_MEASUREMENT_ID).toBe("G-XJ5W80DYKL");
    expect(publicLayout).toContain("GoogleAnalytics");
    expect(publicLayout).toContain("config.analyticsEnabled");
    expect(rootLayout).not.toContain("GoogleAnalytics");
  });

  it("requires explicit confirmation of a manual-only stream", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_MANUAL_ONLY", "");
    expect(GoogleAnalytics({ measurementId })).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_GA4_MANUAL_ONLY", "true");
    expect(GoogleAnalytics({ measurementId, enabled: false })).toBeNull();
    expect(GoogleAnalytics({ measurementId })).not.toBeNull();
  });

  it("seeds sanitized SDK context before loading the tag and suppresses the request referrer", () => {
    const { document, gtag, scriptElement } = stubBrowser(
      "https://example.test/search?q=private%40example.test#private-fragment",
      "https://referrer.test/private-path?q=private%40example.test",
    );

    loadGoogleAnalytics(measurementId);
    expect(gtag).toHaveBeenCalledWith("config", measurementId, expect.objectContaining({
      page_path: "/search",
      page_location: "https://example.test/search",
      page_referrer: "https://referrer.test",
      send_page_view: false,
    }));
    expect(document.head.append).toHaveBeenCalledWith(expect.objectContaining({
      id: "google-analytics-src",
      src: "https://www.googletagmanager.com/gtag/js?id=G-LOCALTEST",
      referrerPolicy: "no-referrer",
    }));
    expect(gtag.mock.invocationCallOrder.at(-1)).toBeLessThan(document.head.append.mock.invocationCallOrder[0]);
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("private");

    document.getElementById.mockReturnValueOnce(scriptElement as never);
    loadGoogleAnalytics(measurementId);
    expect(document.head.append).toHaveBeenCalledOnce();
  });

  it("limits project clicks to curated links and relevant pages", () => {
    const { browser, events } = stubBrowser("https://example.test/", "");
    const data = { analyticsEvent: "project_link_click", analyticsComponent: "open_source", projectId: "zerocost-mcp" };
    const site = "https://zerocost.tgoliveira11.tech/";
    const repo = "https://github.com/tgoliveira11/zerocost-mcp";
    const article = "https://example.test/blog/why-zerocost-mcp-returns-63-and-still-says-unknown";
    trackGoogleAnalyticsClick(measurementId, site + "?private#private", data);
    trackGoogleAnalyticsClick(measurementId, article, data);
    trackGoogleAnalyticsClick(measurementId, site + "private", data);
    browser.location = new URL(article);
    trackGoogleAnalyticsClick(measurementId, repo, data);
    browser.location = new URL("https://example.test/open-source");
    trackGoogleAnalyticsClick(measurementId, repo + "/blob/main/docs/USAGE.md", data);
    browser.location = new URL("https://example.test/blog/unrelated");
    trackGoogleAnalyticsClick(measurementId, site, data);
    expect(events()[1]?.[2].article_slug).toBe("why-zerocost-mcp-returns-63-and-still-says-unknown");
    expect(events().map(([, , payload]) => payload.project_target)).toEqual([
      "website", "article", "repository", "documentation",
    ]);
    expect(JSON.stringify(events())).not.toContain("private");
  });

  it("attributes only the public PostForge website to the footer", () => {
    const { browser, events } = stubBrowser("https://example.test/blog/example", "");
    const data = { analyticsEvent: "project_link_click", analyticsComponent: "site_footer", projectId: "postforge" };
    const url = "https://postforge.tgoliveira11.tech/";
    trackGoogleAnalyticsClick(measurementId, url + "?private#private", data);
    trackGoogleAnalyticsClick(measurementId, "https://github.com/tgoliveira11/postforge", data);
    trackGoogleAnalyticsClick(measurementId, "https://zerocost.tgoliveira11.tech/", { ...data, projectId: "zerocost-mcp" });
    browser.location = new URL("https://example.test/admin");
    trackGoogleAnalyticsClick(measurementId, url, data);
    expect(events()).toEqual([["event", "project_link_click", expect.objectContaining({
      component: "site_footer", repository_id: "tgoliveira11/postforge", project_target: "website", link_url: url,
    })]]);
  });

  it("attributes registry and Outpost links only on the curated surfaces", () => {
    const { browser, events } = stubBrowser("https://example.test/open-source", "");
    const data = { analyticsEvent: "project_link_click", analyticsComponent: "open_source", projectId: "outpost" };
    const registry = "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.tgoliveira11%2Foutpost-mcp/versions/latest";
    const site = "https://outpost.tgoliveira11.tech";
    trackGoogleAnalyticsClick(measurementId, registry + "?private#private", data);
    trackGoogleAnalyticsClick(measurementId, "https://mcprush.com/thiago-goulart-de-oliveira/outpost-mcp?private", data);
    trackGoogleAnalyticsClick(measurementId, "https://mcprush.com/unlisted", data);
    trackGoogleAnalyticsClick(measurementId, registry.replace("outpost-mcp", "postforge"), data);
    trackGoogleAnalyticsClick(measurementId, site + "/blog/local-agent-mail", data);
    trackGoogleAnalyticsClick(measurementId, site + "/blog/unlisted", data);
    browser.location = new URL("https://example.test/");
    trackGoogleAnalyticsClick(measurementId, site + "/agents", data);
    trackGoogleAnalyticsClick(measurementId, registry, data);
    expect(events().map(([, , fields]) => fields.project_target)).toEqual(["registry", "external_reference", "article", "mcp_guide"]);
    expect(events()[0][2]).toMatchObject({ link_url: registry, repository_id: "tgoliveira11/outpost" });
    expect(JSON.stringify(events())).not.toContain("private");
  });

  it("limits Publisher events to public entry points and known guide sections", () => {
    const { browser, events } = stubBrowser("https://example.test/open-source", "");
    const guide = "https://example.test/mcp/postforge-publisher";
    const data = { analyticsEvent: "publisher_guide_click", analyticsComponent: "open_source" };
    const section = { analyticsEvent: "publisher_section_click", analyticsComponent: "publisher_guide" };
    trackGoogleAnalyticsClick(measurementId, guide + "?private=1#private", data);
    trackGoogleAnalyticsClick(measurementId, "https://example.test/api/mcp", data);
    trackGoogleAnalyticsClick(measurementId, guide + "#section-1", section);
    browser.location = new URL("https://example.test/");
    trackGoogleAnalyticsClick(measurementId, guide, data);
    trackGoogleAnalyticsClick(measurementId, guide, { ...data, analyticsComponent: "site_footer" });
    browser.location = new URL(guide + "?private=1#private");
    trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, browser.location.searchParams);
    for (const hash of ["section-1", "section-7", "private", "section-8", "section-1-private"]) {
      trackGoogleAnalyticsClick(measurementId, guide + "?private=1#" + hash, section);
    }
    trackGoogleAnalyticsClick(measurementId, "https://other.test/mcp/postforge-publisher#section-1", section);
    expect(events().map(([, name]) => name)).toEqual([
      "publisher_guide_click", "publisher_guide_click", "page_view", "publisher_guide_view",
      "publisher_section_click", "publisher_section_click",
    ]);
    expect(events()[0][2]).toMatchObject({ link_url: guide, component: "open_source" });
    expect(events()[1][2].component).toBe("open_source");
    expect(events()[4][2]).toMatchObject({ link_url: guide, section_id: "section-1" });
    expect(events()[5][2].section_id).toBe("section-7");
    expect(JSON.stringify(events())).not.toContain("private");
  });

  it("attributes every listed Open source repository without sending queries or fragments", () => {
    const { events } = stubBrowser("https://example.test/open-source", "");
    const data = { analyticsEvent: "github_cta_click", analyticsComponent: "open_source" };
    for (const { url } of OPEN_SOURCE_PROJECTS) {
      trackGoogleAnalyticsClick(measurementId, `${url}?token=private#private`, data);
    }

    expect(events()).toEqual(OPEN_SOURCE_PROJECTS.map(({ url }) => [
      "event", "github_cta_click", expect.objectContaining({
        component: "open_source",
        repository_id: new URL(url).pathname.slice(1),
        link_url: url,
        page_path: "/open-source",
      }),
    ]));
    expect(new Set(events().map(([, , payload]) => payload.repository_id)).size).toBe(OPEN_SOURCE_PROJECTS.length);
    expect(JSON.stringify(events())).not.toContain("private");
  });

  it("rejects unlisted repository destinations and keeps other GitHub CTAs separate", () => {
    const { browser, events } = stubBrowser("https://example.test/open-source", "");
    const data = { analyticsEvent: "github_cta_click", analyticsComponent: "open_source" };
    for (const url of [
      "https://github.com/tgoliveira11",
      "https://github.com/someone-else/outpost",
      "https://github.com/tgoliveira11/outpost/issues/1",
      "https://example.test/tgoliveira11/outpost",
    ]) {
      trackGoogleAnalyticsClick(measurementId, url, data);
    }
    browser.location = new URL("https://example.test/about");
    trackGoogleAnalyticsClick(measurementId, "https://github.com/tgoliveira11/outpost", data);
    expect(events()).toEqual([]);

    trackGoogleAnalyticsClick(measurementId, "https://github.com/tgoliveira11", {
      ...data, analyticsComponent: "about_cta",
    });
    expect(events()).toHaveLength(1);
    expect(events()[0]?.[2]).not.toHaveProperty("repository_id");
  });

  it("limits resume downloads to the public document without queries or fragments", () => {
    const { browser, events } = stubBrowser("https://example.test/resume", "");
    const data = { analyticsEvent: "resume_download", analyticsComponent: "professional_page" };
    const link = "https://example.test/resume/pdf";
    trackGoogleAnalyticsClick(measurementId, link + "?private=1#private", data);
    trackGoogleAnalyticsClick(measurementId, "https://other.test/resume/pdf", data);
    trackGoogleAnalyticsClick(measurementId, link + "/private", data);
    browser.location = new URL("https://example.test/contact");
    trackGoogleAnalyticsClick(measurementId, link, data);
    expect(events()).toHaveLength(1);
    expect(events()[0][2].link_url).toBe(link);
  });

  it("tracks canonical case and technical detail journeys with curated paths", () => {
    const { browser, events } = stubBrowser("https://example.test/", "");
    const data = { analyticsEvent: "case_study_index_click", analyticsComponent: "case_study_index" };
    trackGoogleAnalyticsClick(measurementId, "https://example.test/projects/enterprise-ai?private", data);
    trackGoogleAnalyticsClick(measurementId, "https://example.test/projects/private", data);
    browser.location = new URL("https://example.test/products");
    trackGoogleAnalyticsClick(measurementId, "https://example.test/portfolio/postforge", {
      analyticsEvent: "project_link_click", analyticsComponent: "open_source", projectId: "postforge",
    });
    expect(events()).toHaveLength(2);
    expect(events()[0][2].case_study_id).toBe("enterprise-ai");
    expect(events()[1][2].project_target).toBe("technical_details");
    expect(JSON.stringify(events())).not.toContain("private");
  });

  it("reports the six approved Projects index IDs and drops invalid destinations", () => {
    const { events } = stubBrowser("https://example.test/projects?private=1", "");
    const data = { analyticsEvent: "case_study_index_click", analyticsComponent: "case_study_index" };
    const ids = [
      "enterprise-ai", "gol-multi-cloud", "gol-aircraft-maintenance",
      "saas-modernization", "b2b-mobility", "frontpay",
    ];
    for (const id of ids) {
      trackGoogleAnalyticsClick(measurementId, `https://example.test/projects?private=2#${id}`, data);
    }
    for (const href of [
      "https://example.test/projects#private",
      "https://example.test/projects",
      "https://example.test/resume#frontpay",
      "https://elsewhere.test/projects#frontpay",
    ]) {
      trackGoogleAnalyticsClick(measurementId, href, data);
    }
    trackGoogleAnalyticsClick(measurementId, "https://example.test/projects#frontpay", {
      ...data, analyticsComponent: "home_hero",
    });

    expect(events()).toEqual(ids.map((id) => [
      "event", "case_study_index_click", expect.objectContaining({
        case_study_id: id, component: "case_study_index", page_path: "/projects",
        link_url: "https://example.test/projects",
      }),
    ]));
    expect(JSON.stringify(events())).not.toContain("private");
  });

  it("tracks query-page views without copying search, UTM, fragment, or title text", () => {
    const { browser, events, gtag } = stubBrowser(
      "https://example.test/search?q=private%40example.test&utm_term=private#private-fragment",
      "https://example.test/search?q=private-previous",
    );

    trackGoogleAnalyticsNavigation(measurementId, "/search", browser.location.searchParams);
    browser.location = new URL("https://example.test/about?q=private-about#private");
    trackGoogleAnalyticsNavigation(measurementId, "/about", browser.location.searchParams);
    browser.location = new URL("https://example.test/recruiters?q=private-recruiter");
    trackGoogleAnalyticsNavigation(measurementId, "/recruiters", browser.location.searchParams);

    expect(events().map(([, name, fields]) => [name, fields.page_path, fields.page_referrer])).toEqual([
      ["page_view", "/search", "https://example.test"],
      ["view_search_results", "/search", "https://example.test"],
      ["page_view", "/about", "https://example.test/search"],
      ["about_page_visit", "/about", "https://example.test/search"],
      ["page_view", "/recruiters", "https://example.test/about"],
      ["professional_page_view", "/recruiters", "https://example.test/about"],
    ]);
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/private|search_term|utm_|\?/);
  });

  it("keeps entry attribution for external referrers and sends only safe URL components", () => {
    const { browser, events, gtag } = stubBrowser(
      "https://example.test/blog/hello-world?q=private-location",
      "https://referrer.test/private-path?private-search",
    );

    trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, browser.location.searchParams);
    trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, browser.location.searchParams);

    expect(events().map(([, name]) => name)).toEqual(["page_view", "entry_article", "page_view"]);
    expect(events()[1][2]).toMatchObject({
      article_path: "/blog/hello-world",
      page_referrer: "https://referrer.test",
    });
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("private");
  });

  it("does not consume the entry marker on internal navigation", () => {
    const { browser, events } = stubBrowser(
      "https://example.test/blog/hello-world", "https://example.test/blog",
    );

    trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, browser.location.searchParams);

    expect(events().map(([, name]) => name)).toEqual(["page_view"]);
    expect(browser.sessionStorage.getItem("tgo_entry_article_tracked")).toBeUndefined();
  });

  it("records one external entry when session storage is blocked", () => {
    const { browser, events } = stubBrowser(
      "https://example.test/blog/hello-world", "https://referrer.test/private-path",
    );
    browser.sessionStorage.getItem = () => { throw new Error("blocked"); };

    trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, browser.location.searchParams);
    trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, browser.location.searchParams);
    expect(events().map(([, name]) => name)).toEqual(["page_view", "entry_article", "page_view"]);
  });

  it.each(["javascript:private", "https://name:private@referrer.test/path", "private"])(
    "omits an invalid referrer %s and buckets unknown paths",
    (referrer) => {
      const { events } = stubBrowser("https://example.test/private?q=secret", referrer);
      trackGoogleAnalyticsNavigation(measurementId, "/private", new URLSearchParams("q=secret"));

      expect(events()).toEqual([
        ["event", "page_view", expect.objectContaining({
          page_location: "https://example.test/404",
          page_referrer: "",
        })],
      ]);
    },
  );

  it("keeps approved click attribution without sending DOM text, private hrefs, or arbitrary metadata", () => {
    const { events, gtag } = stubBrowser("https://example.test/search?q=private", "");

    trackGoogleAnalyticsClick(measurementId, "https://www.linkedin.com/in/tgoliveira?private=1#private", {
      analyticsEvent: "linkedin_cta_click",
      analyticsComponent: "professional_contact",
      analyticsSource: "recruiter_top",
      analyticsLabel: "private label",
      analyticsFile: "private file",
    });
    trackGoogleAnalyticsClick(measurementId, "https://example.test/blog/hello-world?private=1", {
      analyticsEvent: "article_card_click",
      analyticsArticleSlug: "private slug",
      analyticsComponent: "invalid_private",
    });
    trackGoogleAnalyticsClick(measurementId, "https://external.test/private", {
      analyticsEvent: "github_cta_click",
      analyticsSource: "private source",
    });
    trackGoogleAnalyticsClick(measurementId, "https://example.test/search?private", {
      analyticsEvent: "private_event",
    });

    expect(events()).toEqual([
      ["event", "linkedin_cta_click", expect.objectContaining({
        link_url: "https://www.linkedin.com/in/tgoliveira",
        component: "professional_contact",
        source: "recruiter_top",
        page_location: "https://example.test/search",
      })],
      ["event", "article_card_click", expect.objectContaining({
        link_url: "https://example.test/blog/hello-world",
        article_slug: "hello-world",
        component: undefined,
      })],
      ["event", "github_cta_click", expect.objectContaining({ link_url: undefined, source: undefined })],
    ]);
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("private");
  });

  it.each(["/experience", "/skills", "/projects", "/resume", "/recruiters", "/open-source", "/contact"])(
    "tracks the professional page view for %s",
    (path) => {
      const { events } = stubBrowser(`https://example.test${path}`, "");
      trackGoogleAnalyticsNavigation(measurementId, path, new URLSearchParams());
      expect(events().map(([, name]) => name)).toEqual(["page_view", "professional_page_view"]);
      expect(events()[1]?.[2]).toMatchObject({ page_path: path });
    },
  );

  it("tracks the About visit without duplicating its page view", () => {
    const { events } = stubBrowser("https://example.test/about", "");
    trackGoogleAnalyticsNavigation(measurementId, "/about", new URLSearchParams());
    expect(events().map(([, name]) => name)).toEqual(["page_view", "about_page_visit"]);
  });

  it.each(["CLS", "FCP", "INP", "LCP", "TTFB"] as const)("emits the active %s Web Vital", (name) => {
    const { events } = stubBrowser("https://example.test/", "");
    trackGoogleAnalyticsWebVitals(measurementId, {
      name, value: 0.02, delta: 0.02, id: "local-metric", entries: [],
      rating: "good", navigationType: "navigate",
    });
    expect(events()).toEqual([["event", name, expect.objectContaining({
      metric_name: name, metric_value: 0.02, non_interaction: true,
    })]]);
  });

  it("emits the article milestones and completion using the current article", () => {
    const { events } = stubBrowser("https://example.test/blog/fixture-article", "");
    for (const depth of [25, 50, 75]) {
      trackGoogleAnalyticsArticleEvent(measurementId, "article_scroll_depth", { scroll_depth: depth });
    }
    trackGoogleAnalyticsArticleEvent(measurementId, "article_completion", { scroll_depth: 94 });

    expect(events().map(([, name, fields]) => [name, fields.article_slug, fields.scroll_depth])).toEqual([
      ["article_scroll_depth", "fixture-article", 25],
      ["article_scroll_depth", "fixture-article", 50],
      ["article_scroll_depth", "fixture-article", 75],
      ["article_completion", "fixture-article", 94],
    ]);
  });

  it("sanitizes programmatic article and web-vitals event context", () => {
    const { events, gtag } = stubBrowser("https://example.test/blog/hello-world?private=1", "");

    trackGoogleAnalyticsArticleEvent(measurementId, "article_scroll_depth", {
      scroll_depth: 50, article_slug: "private slug", search_term: "private search",
      page_location: "private override",
    });
    trackGoogleAnalyticsArticleEvent(measurementId, "article_completion", { scroll_depth: "private depth" });
    trackGoogleAnalyticsWebVitals(measurementId, {
      name: "CLS", value: 0.02, delta: 0.02, id: "private id", entries: [],
      rating: "good", navigationType: "navigate",
    });

    expect(events()).toEqual([
      ["event", "article_scroll_depth", expect.objectContaining({
        scroll_depth: 50,
        article_slug: "hello-world",
        page_location: "https://example.test/blog/hello-world",
      })],
      ["event", "CLS", expect.objectContaining({
        metric_value: 0.02,
        metric_rating: "good",
        page_location: "https://example.test/blog/hello-world",
      })],
    ]);
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("private");
  });
});

it("measures consulting referrals and LinkedIn intent without private query data", () => {
  const path = "/consulting/mcp-development";
  const { events } = stubBrowser("https://example.com" + path + "?token=hidden", "https://chatgpt.com/c/private-session");
  trackGoogleAnalyticsNavigation(measurementId, path, new URLSearchParams());
  const discussionData = { analyticsEvent: "project_discussion_click", analyticsComponent: "consulting" };
  trackGoogleAnalyticsClick(measurementId, "https://example.com/unknown", discussionData);
  trackGoogleAnalyticsClick(measurementId, "https://www.linkedin.com/in/tgoliveira?private=hidden", discussionData);
  expect(events().map(event => event[1])).toEqual(["page_view", "service_view", "project_discussion_click"]);
  expect(events()[1][2]).toMatchObject({ referral_channel: "chatgpt.com", service_id: "mcp-development" });
  expect(JSON.stringify(events())).not.toMatch(/hidden|private-session|2A6jcwsf55462cQS9/);
});

it("preserves AI entry through article and service navigation without attributing internal campaigns", () => {
  const { events, browser, gtag } = stubBrowser("https://example.com/blog/example", "");
  trackGoogleAnalyticsNavigation(measurementId, "/blog/example", new URLSearchParams("utm_source=chatgpt.com&utm_campaign=private&utm_medium=referral"));
  browser.location = new URL("https://example.com/consulting/cloud-migration");
  trackGoogleAnalyticsNavigation(measurementId, browser.location.pathname, new URLSearchParams("utm_source=github"));
  trackGoogleAnalyticsClick(measurementId, "https://www.linkedin.com/in/tgoliveira", { analyticsEvent: "project_discussion_click", analyticsComponent: "consulting" });
  expect(events().map(e => e[1])).toEqual(["page_view", "entry_article", "page_view", "service_view", "project_discussion_click"]);
  expect(events()[0][2].page_title).toBe("/blog/example");
  expect(events()[3][2].referral_channel).toBe("internal");
  expect(events().every(e => e[2].entry_channel === "chatgpt.com")).toBe(true);
  expect(JSON.stringify(gtag.mock.calls)).toContain("campaign_source");
  expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/private|github/);
});

it("rejects spoofed hosts and unknown campaigns even without storage", () => {
  const { browser, events, gtag } = stubBrowser("https://example.com/", "https://chatgpt.com.example.net/");
  Object.defineProperty(browser, "sessionStorage", { get() { throw new Error("blocked"); } });
  trackGoogleAnalyticsNavigation(measurementId, "/", new URLSearchParams("utm_source=private"));
  expect(events()[0][2].entry_channel).toBe("other");
  expect(JSON.stringify(gtag.mock.calls)).not.toContain("private");
});
