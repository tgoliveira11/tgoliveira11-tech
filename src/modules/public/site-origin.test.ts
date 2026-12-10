import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import {
  CANONICAL_ORIGIN,
  normalizeProductionPublicUrl,
  normalizePublicSiteOrigin,
  parsePublicHttpUrl,
} from "./site-origin";

describe("public site origin", () => {
  it.each([
    ["https://tgoliveira11.tech", CANONICAL_ORIGIN],
    ["http://www.tgoliveira11.tech/", CANONICAL_ORIGIN],
    ["http://localhost:3011/", "http://localhost:3011"],
    ["http://127.0.0.1:3011", "http://127.0.0.1:3011"],
    ["https://preview.example.com/", "https://preview.example.com"],
  ])("normalizes configured origin %s to %s", (input, expected) => {
    expect(normalizePublicSiteOrigin(input)).toBe(expected);
  });

  it.each(["javascript:alert(1)", "/blog", "https://user:secret@example.com"])(
    "rejects unsupported origins %s",
    (input) => {
      expect(parsePublicHttpUrl(input)).toBeNull();
      expect(() => normalizePublicSiteOrigin(input)).toThrow(/absolute HTTP/);
    },
  );

  it("rewrites only production hosts while keeping the full resource path", () => {
    expect(normalizeProductionPublicUrl("http://tgoliveira11.tech/blog/post?page=2#details"))
      .toBe(`${CANONICAL_ORIGIN}/blog/post?page=2#details`);
    expect(normalizeProductionPublicUrl("https://example.com/blog/post"))
      .toBe("https://example.com/blog/post");
  });

  it("redirects the exact production apex host to the same www origin", async () => {
    const redirects = await nextConfig.redirects?.();
    const apexRedirect = redirects?.find((redirect) => redirect.source === "/:path*");
    expect(apexRedirect).toMatchObject({
      destination: `${CANONICAL_ORIGIN}/:path*`,
      permanent: true,
    });

    const hostMatch = apexRedirect?.has?.find((condition) => condition.type === "host");
    const pattern = new RegExp(`^${hostMatch?.value}$`);
    expect(pattern.test("tgoliveira11.tech")).toBe(true);
    expect(pattern.test("tgoliveira11-tech")).toBe(false);
    expect(pattern.test("localhost")).toBe(false);
  });
});
