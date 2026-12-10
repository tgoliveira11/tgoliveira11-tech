import { describe, expect, it } from "vitest";
import { getArticleScrollDepth } from "./post-view-tracker";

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
