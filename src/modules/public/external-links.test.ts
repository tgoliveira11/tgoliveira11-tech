import { load } from "cheerio";
import { expect, it } from "vitest";
import { protectExternalLinks } from "./external-links";
import { CANONICAL_ORIGIN } from "./site-origin";

it("protects external links while preserving annotations and destinations", () => {
  const $ = load('<a href="//example.org/a?b=1&amp;c=2" rel="nofollow Opener ugc" target="_self">Reference</a><a href="https://postforge.tgoliveira11.tech/">PostForge</a>', null, false);
  expect(protectExternalLinks($, CANONICAL_ORIGIN)).toBe(true);
  expect($('a[target="_blank"]')).toHaveLength(2);
  expect($("a").first().attr("href")).toBe("//example.org/a?b=1&c=2");
  expect($("a").first().attr("rel")).toBe("nofollow ugc noopener noreferrer");
  expect($("a").last().attr("rel")).toBe("noopener noreferrer");
  expect(protectExternalLinks($, CANONICAL_ORIGIN)).toBe(false);
});

it.each(["#section", "/blog", "../page", CANONICAL_ORIGIN, "https://tgoliveira11.tech/blog", "mailto:test@example.org", "tel:123", "http://["])("leaves %s alone", href => {
  const $ = load(`<a href="${href}">Link</a>`, null, false);
  expect(protectExternalLinks($, CANONICAL_ORIGIN)).toBe(false);
  expect($("a").attr("target")).toBeUndefined();
});
