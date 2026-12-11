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

  it("uses a hamburger menu for mobile public navigation", () => {
    const headerSource = readSource("src/components/public/site-header.tsx");
    const navSource = readSource("src/components/public/site-nav.tsx");

    expect(navSource).toContain('{isOpen ? "Close" : "Menu"}');
    expect(navSource).not.toContain('aria-label="Toggle navigation"');
    expect(navSource).toContain("aria-expanded");
    expect(readSource("src/app/(public)/editorial.css")).toMatch(
      /@media \(min-width: 1024px\) \{\s*\.editorial-nav-toggle \{ display: none; \}/,
    );
    expect(navSource).toContain("absolute left-4 right-4 top-full");
    expect(headerSource).toContain("grid-cols-[minmax(0,1fr)_auto]");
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

  it("shows the theme toggle only from the desktop navigation breakpoint", () => {
    const source = readSource("src/components/public/site-header.tsx");

    expect(source).toContain('className="hidden shrink-0 items-center gap-2 lg:flex"');
  });
});
