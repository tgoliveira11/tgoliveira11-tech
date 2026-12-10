import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { HomeHero } from "@/components/public/home-hero";
import { ProfessionalPageBody } from "@/components/public/professional-page-view";
import {
  PROFESSIONAL_PAGES,
  buildPublicProfileDocument,
  type ProfessionalPageKey,
} from "@/modules/public/professional-profile";

const PUBLIC_SOURCE_ROOTS = [
  "src/app/(public)",
  "src/app/llms-full.txt",
  "src/app/llms.txt",
  "src/app/rss.xml",
  "src/components/public",
  "src/modules/public",
];

const EMAIL_ADDRESS = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

function listSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return listSourceFiles(path);
    }
    if (![".ts", ".tsx"].includes(extname(entry.name)) || entry.name.includes(".test.")) {
      return [];
    }
    return [path];
  });
}

/** The denylist names `mailto:` on purpose. Skip that definition, not any other line. */
function withoutDenylistDefinition(source: string): string {
  return source.replace(/const FORBIDDEN_PUBLIC_TEXT\s*=\s*\/[\s\S]*?\/[a-z]*\s*;/, "");
}

function emailViolations(value: string): string[] {
  const violations: string[] = [];
  if (value.toLowerCase().includes("mailto:")) {
    violations.push("mailto:");
  }
  if (EMAIL_ADDRESS.test(value)) {
    violations.push("email address");
  }
  if (value.includes("email_contact_click")) {
    violations.push("email_contact_click");
  }
  return violations;
}

describe("public privacy boundaries", () => {
  it("does not expose direct email contact details or tracking", () => {
    const repositoryRoot = process.cwd();
    const violations = PUBLIC_SOURCE_ROOTS.flatMap((sourceRoot) =>
      listSourceFiles(resolve(repositoryRoot, sourceRoot)).flatMap((path) => {
        const source = withoutDenylistDefinition(readFileSync(path, "utf8"));
        return emailViolations(source).length > 0 ? [relative(repositoryRoot, path)] : [];
      })
    );

    expect(violations).toEqual([]);

    const profileJson = JSON.stringify(buildPublicProfileDocument("https://example.com"));
    expect(emailViolations(profileJson)).toEqual([]);

    const pages = Object.keys(PROFESSIONAL_PAGES) as ProfessionalPageKey[];
    const publicHtml = [
      renderToStaticMarkup(createElement(HomeHero, { primaryPostsHref: "/blog" })),
      ...pages.map((page) =>
        renderToStaticMarkup(createElement(ProfessionalPageBody, { page, baseUrl: "https://example.com" })),
      ),
    ].join("\n");
    expect(emailViolations(publicHtml)).toEqual([]);
    expect(PROFESSIONAL_PAGES.resume.description).not.toMatch(/pdf|owner review/i);
    expect(PROFESSIONAL_PAGES.contact.description).not.toMatch(/e-?mail/i);
  });
});
