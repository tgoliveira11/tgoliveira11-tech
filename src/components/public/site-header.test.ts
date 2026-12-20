import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function readSource(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("site header admin convenience link", () => {
  it("renders Admin link when showAdminLink is true", () => {
    const source = readSource("src/components/public/site-header.tsx");

    expect(source).toContain("showAdminLink");
    expect(source).toContain("AdminConvenienceLink");
    expect(source).toContain("showAdminLink ? <AdminConvenienceLink /> : null");
  });

  it("loads session server-side in public layout", () => {
    const source = readSource("src/components/public/public-layout.tsx");

    expect(source).toContain("hasAuthenticatedSession");
    expect(source).toContain("showAdminLink={showAdminLink}");
  });

  it("points Admin convenience link to /admin", () => {
    const source = readSource("src/components/public/admin-convenience-link.tsx");

    expect(source).toContain('href="/admin"');
    expect(source).toContain("Admin");
  });

  it("keeps priority destinations visible and offers a keyboard-accessible projects menu", () => {
    const nav = readSource("src/components/public/site-nav.tsx");
    expect(readSource("src/components/public/site-header.tsx")).toContain("sticky top-0");
    expect(nav).toContain('aria-label="Search"');
    expect(nav).toContain('<summary>Projects');
    expect(nav).toContain('event.key === "Escape"');
    for (const path of ["/experience", "/projects", "/recruiters", "/portfolio", "/products", "/open-source"]) {
      expect(nav).toContain('"' + path + '"');
    }
  });

  it("places a keyboard-visible native skip link before the header and targets focusable main content", () => {
    const source = readSource("src/components/public/public-layout.tsx");
    const link = source.indexOf('<a href="#main-content"');

    expect(link).toBeGreaterThanOrEqual(0);
    expect(link).toBeLessThan(source.indexOf("<SiteHeader"));
    expect(source).toContain("sr-only focus:not-sr-only");
    expect(source).toContain('<main id="main-content" tabIndex={-1}');
    expect(readSource("src/app/(public)/editorial.css")).toMatch(/\.public-main\s*\{\s*scroll-margin-block-start:/);
  });

  it("offers a compact theme control on both mobile and desktop", () => {
    const source = readSource("src/components/public/site-header.tsx");

    expect(source.match(/<ThemeToggle compact \/>/g)).toHaveLength(2);
  });
});
