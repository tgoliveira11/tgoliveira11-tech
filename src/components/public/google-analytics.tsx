"use client";

import { booking, consultingPaths } from "@/modules/public/consulting-paths";
import { listenForMediaDelivery } from "./media-telemetry";
import { Suspense, useCallback, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { isValidSlug } from "@/modules/posts/slug";
import { categoryPaths, OPEN_SOURCE_PROJECTS, registryUrl } from "@/modules/public/open-source-portfolio";
import { parsePublicHttpUrl } from "@/modules/public/site-origin";

type GtagArguments =
  | ["js", Date]
  | ["config", string, Record<string, unknown>]
  | ["event", string, Record<string, unknown>];
type WebVitalsMetric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];
type SearchParamsLike = Pick<URLSearchParams, "get">;

const PROFESSIONAL_PAGE_PATHS = new Set([
  "/portfolio", "/products", ...categoryPaths,
  "/experience",
  "/skills",
  "/projects",
  "/resume",
  "/recruiters",
  "/open-source",
  "/contact",
]);
const PUBLISHER_GUIDE = "/mcp/postforge-publisher";
const PUBLISHER_SECTIONS = new Set([
  "section-1", "section-2", "section-3", "section-4", "section-5", "section-6", "section-7",
]);
const PUBLIC_PAGE_PATHS = new Set([
  ...consultingPaths, "/", "/blog", "/categories", "/tags", "/search", "/about", PUBLISHER_GUIDE, ...PROFESSIONAL_PAGE_PATHS,
]);
const CLICK_EVENTS = new Set([
  "service_evidence_click", "project_discussion_click", "consulting_booking_click",
  "home_explore_work_click", "home_featured_insight_click", "about_cta_click",
  "about_work_cta_click", "about_selected_work_click", "linkedin_cta_click",
  "professional_nav_click", "recruiter_cta_click", "recruiter_booking_click", "github_cta_click",
  "article_cta_click", "article_author_about_click", "related_article_click", "article_card_click",
  "resume_download", "case_study_index_click", "project_link_click", "publisher_guide_click", "publisher_section_click",
]);
const CLICK_COMPONENTS = new Set([
  "consulting",
  "home_hero", "site_nav", "site_footer", "professional_page", "professional_contact",
  "open_source", "post_card", "article_author_box", "about_cta", "featured_insights",
  "article_professional_context", "about_selected_work", "related_articles", "case_study_index",
]);
const CASE_STUDY_IDS = new Set([
  "enterprise-ai", "gol-multi-cloud", "gol-aircraft-maintenance",
  "saas-modernization", "b2b-mobility", "frontpay",
]);
const CLICK_SOURCES = new Set(["recruiter_top"]);
const OUTBOUND_DESTINATIONS = new Set([
  "https://www.linkedin.com/in/tgoliveira",
  "https://github.com/tgoliveira11",
  "https://github.com/tgoliveira11/postforge",
  "https://github.com/tgoliveira11/tgoliveira11-tech",
  "https://github.com/tgoliveira11/next-secure-auth-starter",
]);
const PORTFOLIO_REPOSITORIES = new Map(
  OPEN_SOURCE_PROJECTS.map(({ url }) => [url, new URL(url).pathname.slice(1)]),
);
const VITAL_NAMES = new Set(["CLS", "FCP", "FID", "INP", "LCP", "TTFB"]);
const VITAL_RATINGS = new Set(["good", "needs-improvement", "poor"]);
const NAVIGATION_TYPES = new Set([
  "navigate", "reload", "back-forward", "back-forward-cache", "prerender", "restore",
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArguments) => void;
    __googleAnalyticsInitialized?: Record<string, boolean>;
    __googleAnalyticsPreviousLocation?: string;
    __googleAnalyticsReferrer?: string;
    tgoTrackPublicEvent?: (
      eventName: string,
      parameters?: Record<string, unknown>
    ) => void;
  }
}

function publicAnalyticsPath(pathname: string): string | null {
  if (pathname.startsWith("/projects/") && CASE_STUDY_IDS.has(pathname.slice(10))) return pathname;
  if (OPEN_SOURCE_PROJECTS.some(project => pathname === "/portfolio/" + project.id)) return pathname;
  if (PUBLIC_PAGE_PATHS.has(pathname)) {
    return pathname;
  }

  const match = /^\/(blog|categories|tags)\/([^/]+)$/.exec(pathname);
  return match && match[2].length <= 200 && isValidSlug(match[2]) ? pathname : null;
}

function documentReferrerOrigin(): string {
  return parsePublicHttpUrl(document.referrer)?.origin ?? "";
}

function pageContext(pathname = window.location.pathname) {
  const pagePath = publicAnalyticsPath(pathname) ?? "/404";
  return {
    page_location: `${window.location.origin}${pagePath}`,
    page_path: pagePath,
    page_referrer: window.__googleAnalyticsReferrer ?? documentReferrerOrigin(),
    page_title: pagePath.startsWith("/blog/") ? "Article" : pagePath,
  };
}

function ensureGoogleAnalytics(measurementId: string): void {
  window.dataLayer ??= [];
  window.gtag ??= function gtag() {
    // The Google tag consumes queued arguments objects before the script is ready.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.__googleAnalyticsInitialized ??= {};

  if (window.__googleAnalyticsInitialized[measurementId]) {
    return;
  }

  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    ...pageContext(),
    send_page_view: false,
    transport_type: "beacon",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  window.__googleAnalyticsInitialized[measurementId] = true;
}

export function loadGoogleAnalytics(measurementId: string): void {
  ensureGoogleAnalytics(measurementId);
  if (document.getElementById("google-analytics-src")) {
    return;
  }

  const script = document.createElement("script");
  script.id = "google-analytics-src";
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(script);
}

function emitEvent(
  measurementId: string,
  eventName: string,
  fields: Record<string, unknown> = {},
  context = pageContext(),
): void {
  ensureGoogleAnalytics(measurementId);
  window.gtag?.("event", eventName, {
    ...fields,
    ...context,
    send_to: measurementId,
    transport_type: "beacon",
  });
}

function shouldTrackEntryArticle(pathname: string, referrer: string): boolean {
  if (!pathname.startsWith("/blog/")) {
    return false;
  }

  if (parsePublicHttpUrl(referrer)?.origin === window.location.origin) return false;
  try {
    if (window.sessionStorage.getItem("tgo_entry_article_tracked")) {
      return false;
    }
    window.sessionStorage.setItem("tgo_entry_article_tracked", "true");
  } catch {
    // The preceding in-memory location still prevents repeat SPA events.
    return true;
  }

  return true;
}

export function trackGoogleAnalyticsNavigation(
  measurementId: string,
  pathname: string,
  searchParams: SearchParamsLike,
): void {
  const previousLocation = window.__googleAnalyticsPreviousLocation || document.referrer;
  window.__googleAnalyticsReferrer = window.__googleAnalyticsPreviousLocation || documentReferrerOrigin();
  const context = pageContext(pathname);
  ensureGoogleAnalytics(measurementId);

  // Apply the same safe defaults to SDK lifecycle events between app events.
  window.gtag?.("config", measurementId, {
    ...context,
    update: true,
    send_page_view: false,
  });
  emitEvent(measurementId, "page_view", {}, context);
  if (consultingPaths.includes(pathname)) {
    const source = parsePublicHttpUrl(previousLocation)?.hostname;
    const engines = ["chatgpt.com", "perplexity.ai", "claude.ai", "gemini.google.com", "copilot.microsoft.com", "google.com", "bing.com"];
    const channel = engines.find(host => source === host || source?.endsWith("." + host))
      ?? (previousLocation ? (parsePublicHttpUrl(previousLocation)?.origin === window.location.origin ? "internal" : "other") : "direct");
    emitEvent(measurementId, pathname === "/consulting" ? "consulting_view" : "service_view",
      { service_id: pathname.split("/")[2] ?? "overview", referral_channel: channel }, context);
  }
  window.__googleAnalyticsPreviousLocation = context.page_location;

  if (context.page_path === "/search" && searchParams.get("q")?.trim()) {
    emitEvent(measurementId, "view_search_results", {}, context);
  }
  if (context.page_path === PUBLISHER_GUIDE) {
    emitEvent(measurementId, "publisher_guide_view", {}, context);
  }
  if (context.page_path === "/about") {
    emitEvent(measurementId, "about_page_visit", {}, context);
  }
  if (PROFESSIONAL_PAGE_PATHS.has(context.page_path)) {
    emitEvent(measurementId, "professional_page_view", {}, context);
  }
  if (shouldTrackEntryArticle(context.page_path, previousLocation)) {
    emitEvent(measurementId, "entry_article", { article_path: context.page_path }, context);
  }
}

function controlledValue(value: unknown, values: ReadonlySet<string>): string | undefined {
  return typeof value === "string" && values.has(value) ? value : undefined;
}

function clickDestination(href: string | undefined): string | undefined {
  if (!href) {
    return undefined;
  }

  // The DOM anchor supplies an absolute URL. Only public destinations are reported.
  const url = parsePublicHttpUrl(href);
  if (!url) {
    return undefined;
  }

  const destination = `${url.origin}${url.pathname}`;
  if (url.origin === window.location.origin && publicAnalyticsPath(url.pathname)) {
    return destination;
  }

  return OUTBOUND_DESTINATIONS.has(destination) ? destination : undefined;
}

export function trackGoogleAnalyticsClick(measurementId: string, href: string, data: DOMStringMap): void {
  const eventName = controlledValue(data.analyticsEvent, CLICK_EVENTS);
  if (!eventName) {
    return;
  }

  if (["service_evidence_click", "project_discussion_click", "consulting_booking_click"].includes(eventName)) {
    const { pathname, origin } = window.location;
    if (!consultingPaths.includes(pathname) || data.analyticsComponent !== "consulting") return;
    const link = parsePublicHttpUrl(href);
    if (!link) return;
    const destination = link.origin + link.pathname;
    if (eventName === "consulting_booking_click" && destination !== booking) return;
    if (eventName === "project_discussion_click" && destination !== "https://www.linkedin.com/in/tgoliveira") return;
    if (eventName === "service_evidence_click" && (pathname === "/consulting" || link.origin !== origin || !publicAnalyticsPath(link.pathname))) return;
    emitEvent(measurementId, eventName, {
      service_id: pathname.split("/")[2] ?? "overview", component: "consulting",
      link_url: eventName === "consulting_booking_click" ? undefined : destination,
    });
    return;
  }

  if (eventName === "resume_download") {
    const link = parsePublicHttpUrl(href);
    if (window.location.pathname === "/resume" && data.analyticsComponent === "professional_page" &&
      link?.origin === window.location.origin && link.pathname === "/resume/pdf") {
      emitEvent(measurementId, eventName, { component: "professional_page", link_url: link.origin + link.pathname });
    }
    return;
  }

  const mcpSource = ["/open-source", "/portfolio", "/portfolio/category/mcp-servers"].includes(window.location.pathname) && data.analyticsComponent === "open_source" &&
    data.analyticsSource === "mcp_servers" ? "mcp_servers" : undefined;

  if (eventName === "publisher_guide_click" || eventName === "publisher_section_click") {
    const { origin, pathname } = window.location;
    const url = parsePublicHttpUrl(href);
    if (!url || url.origin !== origin || url.pathname !== PUBLISHER_GUIDE) return;

    const component = data.analyticsComponent;
    const linkUrl = origin + PUBLISHER_GUIDE;
    if (eventName === "publisher_guide_click") {
      const portfolio = component === "open_source" && ["/", "/open-source", "/portfolio", "/portfolio/category/mcp-servers"].includes(pathname);
      if (portfolio) {
        emitEvent(measurementId, eventName, {
          component, link_url: linkUrl, source: mcpSource,
          repository_id: "tgoliveira11/postforge", project_target: "mcp_guide",
        });
      }
    } else if (component === "publisher_guide" && pathname === PUBLISHER_GUIDE) {
      const sectionId = controlledValue(url.hash.slice(1), PUBLISHER_SECTIONS);
      if (sectionId) {
        emitEvent(measurementId, eventName, { component, link_url: linkUrl, section_id: sectionId });
      }
    }
    return;
  }

  if (eventName === "project_link_click") {
    const project = OPEN_SOURCE_PROJECTS.find(({ id }) => id === data.projectId);
    const url = parsePublicHttpUrl(href);
    if (!project || !url) return;
    const component = data.analyticsComponent;
    const { origin, pathname } = window.location;
    const articles = project.articles?.map(({ slug }) => `/blog/${slug}`) ?? [];
    const home = pathname === "/" && project.featured;
    const portfolio = pathname === "/open-source";
    const catalog = portfolio || categoryPaths.includes(pathname) || pathname === "/products" || pathname === "/portfolio" ||
      pathname === "/portfolio/" + project.id;
    const article = articles.includes(pathname);
    const destination = `${url.origin}${url.pathname}`;
    if (component === "site_footer") {
      if (project.id !== "postforge" || destination !== project.website || !publicAnalyticsPath(pathname)) return;
    } else if (component !== "open_source" || (!home && !catalog && !article)) return;

    const server = project.mcpServers?.find(item =>
      destination === registryUrl(item) || destination === item.reference?.url || destination === item.guide || destination === item.reading?.url);
    const target = destination === origin + "/portfolio/" + project.id ? "technical_details"
      : destination === project.website ? "website"
      : catalog && destination === server?.reference?.url ? "external_reference"
      : catalog && server && destination === registryUrl(server) ? "registry"
      : catalog && (destination === project.reading?.url || destination === server?.reading?.url) ? "article"
      : (catalog || home || article) && destination === project.documentation ? "documentation"
      : (home || catalog) && destination === server?.guide ? "mcp_guide"
      : !portfolio && destination === project.url ? "repository"
      : !article && url.origin === origin && articles.includes(url.pathname) ? "article"
      : undefined;
    if (target) {
      emitEvent(measurementId, eventName, {
        component,
        repository_id: new URL(project.url).pathname.slice(1),
        link_url: destination,
        project_target: target,
        source: mcpSource,
        mcp_name: server?.registryName,
        article_slug: target === "article" && url.origin === origin ? url.pathname.slice("/blog/".length) : undefined,
      });
    }
    return;
  }

  if (eventName === "github_cta_click" && data.analyticsComponent === "open_source") {
    const url = parsePublicHttpUrl(href);
    const linkUrl = url && `${url.origin}${url.pathname}`;
    const repositoryId = linkUrl && PORTFOLIO_REPOSITORIES.get(linkUrl);
    if (window.location.pathname === "/open-source" && repositoryId) {
      emitEvent(measurementId, eventName, {
        component: "open_source",
        repository_id: repositoryId,
        source: mcpSource,
        link_url: linkUrl,
      });
    }
    return;
  }

  const linkUrl = clickDestination(href);
  if (eventName === "case_study_index_click") {
    const url = parsePublicHttpUrl(href);
    if (!url || !linkUrl || url.origin !== window.location.origin ||
      !["/", "/projects", "/experience"].includes(window.location.pathname) || data.analyticsComponent !== "case_study_index") return;
    const id = url.pathname === "/projects" ? url.hash.slice(1) : url.pathname.match(/^\/projects\/([^/]+)$/)?.[1];
    const caseStudyId = controlledValue(id, CASE_STUDY_IDS);
    if (caseStudyId) {
      emitEvent(measurementId, eventName, {
        case_study_id: caseStudyId,
        component: "case_study_index",
        link_url: linkUrl,
      });
    }
    return;
  }

  const articleSlug = linkUrl?.startsWith(`${window.location.origin}/blog/`)
    ? new URL(linkUrl).pathname.slice("/blog/".length)
    : undefined;

  emitEvent(measurementId, eventName, {
    link_url: linkUrl,
    article_slug: articleSlug,
    component: controlledValue(data.analyticsComponent, CLICK_COMPONENTS),
    source: controlledValue(data.analyticsSource, CLICK_SOURCES),
  });
}

export function trackGoogleAnalyticsArticleEvent(
  measurementId: string,
  eventName: string,
  parameters: Record<string, unknown> = {},
): void {
  const context = pageContext();
  if (!context.page_path.startsWith("/blog/")) {
    return;
  }

  const depth = parameters.scroll_depth;
  const validDepth = eventName === "article_scroll_depth"
    ? depth === 25 || depth === 50 || depth === 75
    : eventName === "article_completion" && typeof depth === "number" &&
      Number.isInteger(depth) && depth >= 0 && depth <= 100;

  if (validDepth) {
    emitEvent(measurementId, eventName, {
      article_slug: context.page_path.slice("/blog/".length),
      scroll_depth: depth,
    }, context);
  }
}

export function trackGoogleAnalyticsWebVitals(measurementId: string, metric: WebVitalsMetric): void {
  if (!VITAL_NAMES.has(metric.name) || !Number.isFinite(metric.value) || !Number.isFinite(metric.delta)) {
    return;
  }

  emitEvent(measurementId, metric.name, {
    event_category: "Web Vitals",
    metric_delta: metric.delta,
    metric_name: metric.name,
    metric_navigation_type: controlledValue(metric.navigationType, NAVIGATION_TYPES),
    metric_rating: controlledValue(metric.rating, VITAL_RATINGS),
    metric_value: metric.value,
    non_interaction: true,
    value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
  });
}

function GoogleAnalyticsRouteEvents({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname) {
      trackGoogleAnalyticsNavigation(measurementId, pathname, searchParams);
    }
  }, [measurementId, pathname, searchParams]);

  return null;
}

function GoogleAnalyticsBrowserEvents({ measurementId }: { measurementId: string }) {
  useEffect(() => {
    loadGoogleAnalytics(measurementId);
    window.tgoTrackPublicEvent = (eventName, parameters) => {
      trackGoogleAnalyticsArticleEvent(measurementId, eventName, parameters);
    };

    function handleTrackedClick(event: MouseEvent) {
      const target = event.target instanceof Element
        ? event.target.closest("[data-analytics-event]")
        : null;
      if (target instanceof HTMLAnchorElement) {
        trackGoogleAnalyticsClick(measurementId, target.href, target.dataset);
      }
    }

    document.addEventListener("click", handleTrackedClick, { capture: true });

    return () => {
      document.removeEventListener("click", handleTrackedClick, { capture: true });
      delete window.tgoTrackPublicEvent;
    };
  }, [measurementId]);

  useEffect(() => listenForMediaDelivery(
    window,
    (path) => !!publicAnalyticsPath(path),
    (fields) => {
      window.gtag?.("event", "media_delivery", {
        ...fields,
        page_location: window.location.origin + "/",
        page_path: "/",
        page_title: "/",
        page_referrer: "",
        non_interaction: true,
        send_to: measurementId,
        transport_type: "beacon",
      });
    },
  ), [measurementId]);

  const reportWebVitals = useCallback(
    (metric: WebVitalsMetric) => trackGoogleAnalyticsWebVitals(measurementId, metric),
    [measurementId],
  );

  useReportWebVitals(reportWebVitals);
  return null;
}

export function GoogleAnalytics({
  measurementId,
  enabled = true,
}: {
  measurementId: string;
  enabled?: boolean;
}) {
  // Enhanced Measurement is configured at the data stream and can send its
  // own history/search events. Require confirmation of a manual-only stream.
  if (!enabled || process.env.NEXT_PUBLIC_GA4_MANUAL_ONLY !== "true") {
    return null;
  }

  return (
    <>
      <Suspense fallback={null}>
        <GoogleAnalyticsRouteEvents measurementId={measurementId} />
      </Suspense>
      <GoogleAnalyticsBrowserEvents measurementId={measurementId} />
    </>
  );
}
