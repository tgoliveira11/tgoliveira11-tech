import { expect, it } from "vitest";
import { insightsPath } from "./insight-filter";

it("restores one topic and the current archive page on a fixed local path", () => {
  expect(insightsPath({ category: "ai-engineering", page: "2" })).toBe("/blog?category=ai-engineering&page=2");
  expect(insightsPath({ tag: "cloud", page: "1" })).toBe("/blog?tag=cloud");
  expect(insightsPath({ category: "cloud", tag: "other" })).toBe("/blog?category=cloud");
  expect(insightsPath({ tag: "//example.org", page: "-1" })).toBe("/blog");
  expect(insightsPath({ tag: ["a", "b"] })).toBe("/blog");
});
