import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PROFESSIONAL_PAGES } from "@/modules/public/professional-profile";

const fixture = JSON.parse(
  readFileSync(resolve(process.cwd(), "scripts/fixtures/professional-http-smoke.json"), "utf8"),
);

describe("professional HTTP smoke fixture", () => {
  it("lists the public HTML pages once and keeps the runner off the network gate", () => {
    expect(fixture.allowedHosts).toEqual(["127.0.0.1", "localhost"]);
    expect(fixture.htmlPages).toEqual([
      "/",
      "/about",
      "/experience",
      "/skills",
      "/projects",
      "/resume",
      "/recruiters",
      "/contact",
      "/open-source",
    ]);
    for (const page of Object.values(PROFESSIONAL_PAGES)) {
      expect(fixture.htmlPages).toContain(page.path);
    }
    expect(new Set(fixture.htmlPages).size).toBe(fixture.htmlPages.length);
    expect(fixture.experienceCount).toBe(8);
    expect(fixture.textRoutes).toEqual(["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/rss.xml"]);
    expect(fixture.profilePath).toBe("/profile.json");
    expect(fixture.adminStatuses).toContain(307);
    expect(fixture.htmlPages).not.toContain(fixture.profilePath);
  });
});
