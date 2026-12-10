import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ProfessionalPageBody } from "@/components/public/professional-page-view";
import { PROFESSIONAL_PAGES } from "@/modules/public/professional-profile";

describe("professional pages server html", () => {
  it("renders employment, skills, projects, and recruiter interests without a script runtime", () => {
    const experience = renderToStaticMarkup(<ProfessionalPageBody page="experience" baseUrl="https://example.com" />);
    const skills = renderToStaticMarkup(<ProfessionalPageBody page="skills" baseUrl="https://example.com" />);
    const projects = renderToStaticMarkup(<ProfessionalPageBody page="projects" baseUrl="https://example.com" />);
    const resume = renderToStaticMarkup(<ProfessionalPageBody page="resume" baseUrl="https://example.com" />);
    const recruiters = renderToStaticMarkup(<ProfessionalPageBody page="recruiters" baseUrl="https://example.com" />);
    const contact = renderToStaticMarkup(<ProfessionalPageBody page="contact" baseUrl="https://example.com" />);
    const openSource = renderToStaticMarkup(<ProfessionalPageBody page="openSource" baseUrl="https://example.com" />);

    expect(experience).toContain("TELUS Digital");
    expect(experience).toContain("Jan 2025");
    expect(experience).toContain("eSelf");
    expect(experience).toContain("Current");
    expect(experience).not.toContain("Invalid Date");
    expect(experience).not.toContain("gmail");
    expect(skills).toContain("Accountable leadership");
    expect(skills).toContain("Python");
    expect(projects).toContain("Limitations");
    expect(projects).toContain("approximately 50 professionals");
    expect(resume).toContain("Thiago Goulart de Oliveira");
    expect(resume).not.toContain(".pdf");
    expect(resume).not.toContain("Engineering Director");
    expect(recruiters).toContain("Roles of interest");
    expect(recruiters).toContain("Engineering Director");
    expect(recruiters).toContain("Native/Bilingual");
    expect(contact).toContain("Connect on LinkedIn");
    expect(openSource).toContain("PostForge");
    expect(openSource).toContain("Public README reviewed on 2026-12-10");
    expect(openSource).toContain("secure-auth monorepo");
    expect(openSource).toContain("consumer-demo");
    for (const page of Object.values(PROFESSIONAL_PAGES)) {
      expect(experience).toContain(`href="${page.path}"`);
    }
  });
});
