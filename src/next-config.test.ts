import { describe, expect, it } from "vitest";
import { hasLocalMatch } from "next/dist/shared/lib/match-local-pattern";
import { hasRemoteMatch } from "next/dist/shared/lib/match-remote-pattern";
import nextConfig from "../next.config";

describe("Next public deployment configuration", () => {
  it("supports forbidden responses from the admin guard", () => {
    expect(nextConfig.experimental?.authInterrupts).toBe(true);
  });

  it("keeps visibility-controlled assets outside the image optimizer cache", () => {
    const { domains = [], localPatterns, remotePatterns = [] } = nextConfig.images ?? {};
    const managedPath = "/api/assets/posts/post-id/cover.png";

    expect(hasLocalMatch(localPatterns, managedPath)).toBe(false);
    expect(hasRemoteMatch(domains, remotePatterns, new URL(managedPath, "https://www.tgoliveira11.tech"))).toBe(false);
    expect(hasLocalMatch(localPatterns, "/images/covers/static.png")).toBe(true);
  });

  it("redirects the apex hostname to the canonical www origin", async () => {
    const redirects = await nextConfig.redirects?.();

    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/:path*",
          destination: "https://www.tgoliveira11.tech/:path*",
          permanent: true,
          has: [expect.objectContaining({ type: "host", value: "tgoliveira11\\.tech" })],
        }),
      ])
    );
  });

  it("keeps strategic redirects permanent and loop-free", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];

    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/blog/software-solution-system-architecture",
          destination: "/blog/2023-06-16-software-solution-system-architecture",
          permanent: true,
        }),
        expect.objectContaining({
          source: "/categories/technology-architecture",
          destination: "/categories/software-solution-architecture",
          permanent: true,
        }),
        expect.objectContaining({
          source: "/blog/building-scaling-b2b-mobility-platform",
          destination:
            "/blog/2026-07-24-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform",
          permanent: true,
        }),
        expect.objectContaining({
          source:
            "/blog/2026-07-25-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform",
          destination:
            "/blog/2026-07-24-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform",
          permanent: true,
        }),
      ])
    );
    expect(redirects.every((redirect) => redirect.source !== redirect.destination)).toBe(true);
  });

  it("prevents caching public HTML and content-bearing feeds", async () => {
    const headers = (await nextConfig.headers?.()) ?? [];

    expect(headers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/about",
          headers: [
            expect.objectContaining({
              key: "Cache-Control",
              value: expect.stringContaining("no-store"),
            }),
          ],
        }),
        expect.objectContaining({
          source: "/rss.xml",
          headers: [
            expect.objectContaining({
              key: "Cache-Control",
              value: expect.stringContaining("no-store"),
            }),
          ],
        }),
        expect.objectContaining({
          source: "/llms-full.txt",
          headers: [
            expect.objectContaining({
              key: "Cache-Control",
              value: expect.stringContaining("no-store"),
            }),
          ],
        }),
      ])
    );
  });
});
