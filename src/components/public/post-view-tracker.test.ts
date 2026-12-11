import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getArticleScrollDepth, PostViewTracker } from "./post-view-tracker";

vi.mock("react", () => ({ useEffect: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("article scroll depth", () => {
  it("starts at zero when the reading content has not entered the viewport", () => {
    expect(getArticleScrollDepth(900, 1000, 800)).toBe(0);
  });

  it("measures the article body reaching the viewport, independent of page chrome", () => {
    expect(getArticleScrollDepth(100, 1000, 800)).toBe(70);
    expect(getArticleScrollDepth(-100, 1000, 800)).toBe(90);
    expect(getArticleScrollDepth(-500, 1000, 800)).toBe(100);
  });

  it("does not count empty article bodies", () => {
    expect(getArticleScrollDepth(100, 0, 800)).toBe(0);
  });
});


it("posts the local view and reports each depth and completion only once after scrolling", () => {
  const fetch = vi.fn().mockResolvedValue({ ok: true });
  const track = vi.fn();
  const browser = {
    scrollY: 0,
    innerHeight: 800,
    tgoTrackPublicEvent: track,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    requestAnimationFrame: vi.fn<(callback: FrameRequestCallback) => number>().mockReturnValue(1),
    cancelAnimationFrame: vi.fn(),
  };
  const bounds = { top: 800, height: 1_000 };
  vi.stubGlobal("window", browser);
  vi.stubGlobal("document", { getElementById: () => ({ getBoundingClientRect: () => bounds }) });
  vi.stubGlobal("fetch", fetch);

  PostViewTracker({ slug: "fixture-article" });
  const [startView, startScroll] = vi.mocked(useEffect).mock.calls.map(([effect]) => effect);
  startView();
  const cleanup = startScroll();
  const scroll = browser.addEventListener.mock.calls[0][1];
  assertScroll(0, -100);
  expect(track).not.toHaveBeenCalled();

  assertScroll(250, 550);
  assertScroll(500, 300);
  assertScroll(750, 50);
  assertScroll(900, -100);
  assertScroll(950, -150);

  expect(track.mock.calls).toEqual([
    ["article_scroll_depth", { article_slug: "fixture-article", scroll_depth: 25 }],
    ["article_scroll_depth", { article_slug: "fixture-article", scroll_depth: 50 }],
    ["article_scroll_depth", { article_slug: "fixture-article", scroll_depth: 75 }],
    ["article_completion", { article_slug: "fixture-article", scroll_depth: 90 }],
  ]);
  expect(fetch).toHaveBeenCalledExactlyOnceWith("/api/analytics/post-view", expect.objectContaining({
    method: "POST", body: JSON.stringify({ slug: "fixture-article" }), keepalive: true,
  }));
  cleanup?.();
  expect(browser.removeEventListener).toHaveBeenCalledWith("scroll", scroll);

  function assertScroll(scrollY: number, top: number) {
    browser.scrollY = scrollY;
    bounds.top = top;
    scroll();
    browser.requestAnimationFrame.mock.lastCall?.[0](0);
  }
});
