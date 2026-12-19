import { describe, expect, it } from "vitest";
import { profileJsonResponse } from "@/modules/public/profile-json-response";
import { publicProfileDocumentSchema, validateProfessionalCanon } from "@/modules/public/professional-profile.schema";
import {
  ANONYMOUS_DISCOVERY_QUERIES,
  CONFIGURED_SITE_ORIGIN,
  CURRENT_ROLE,
  PROFESSIONAL_EXPERIENCE,
  PROFESSIONAL_PROFILE,
  assertProfessionalIntegrity,
  buildProfessionalPageJsonLd,
  buildPublicProfileDocument,
  findForbiddenPublicText,
  findProfessionalIntegrityErrors,
  formatYearMonth,
  matchDiscoveryTerms,
  normalizeOrigin,
  professionalContextLinks,
  type ProfessionalIntegrityInput,
} from "@/modules/public/professional-profile";

const REQUIRED_SKILL_NAMES = [
  "Engineering management",
  "Technical program management",
  "Technical project management",
  "People management",
  "Stakeholder management",
  "Resource and risk management",
  "Product engineering",
  "Jira",
  "Scrum",
  "Kanban",
  "Agentic systems",
  "LLM orchestration",
  "Text-to-SQL",
  "Google Cloud Platform",
  "AWS",
  "Microsoft Azure",
  "Oracle Cloud Infrastructure",
  "Python",
  "Go",
  ".NET",
  "C#",
  "JavaScript",
  "TypeScript",
  "SQL",
  "APIs",
  "Microservices",
  "GitHub Actions",
  "CI/CD",
  "Automated testing",
  "OpenTelemetry",
];

function validInput(): ProfessionalIntegrityInput {
  return {
    experience: [
      {
        id: "a",
        title: "Title",
        organization: "Org",
        location: "São Paulo, Brazil",
        start: "2020-01",
        end: null,
        status: "current",
        summary: "Summary",
        highlights: ["Highlight"],
      },
    ],
    skillGroups: [
      {
        id: "group",
        name: "Group",
        summary: "Summary",
        items: [
          {
            id: "skill",
            name: "Skill",
            aliases: [{ value: "alias", meaning: "meaning" }],
            practice: ["hands-on"],
            experienceIds: ["a"],
            projectIds: ["project"],
            evidenceIds: ["evidence"],
            lastKnown: { start: "2020-01", end: null, basis: "basis" },
          },
        ],
      },
    ],
    projects: [
      {
        id: "project",
        name: "Project",
        experienceId: "a",
        problem: "Problem",
        responsibility: "Responsibility",
        approach: "Approach",
        technologies: ["TypeScript"],
        outcome: "Outcome",
        limitations: "Limitations",
        evidenceIds: ["evidence"],
        relatedWritingId: null,
      },
    ],
    evidence: [
      { id: "evidence", kind: "role", label: "Evidence", href: null, scope: "Self-reported" },
    ],
    openSource: [
      {
        id: "repo",
        name: "Repo",
        url: "https://example.com/repo",
        role: "owner",
        group: "foundations",
        license: null,
        description: "Description",
        usage: "Usage",
        evidenceId: "evidence",
        liveMetadataChecked: false,
        readmeReviewedOn: "2026-12-10",
      },
    ],
  };
}

describe("professional profile canon", () => {
  it("validates the résumé-backed canon", () => {
    expect(() => validateProfessionalCanon()).not.toThrow();
    expect(() => assertProfessionalIntegrity()).not.toThrow();
    expect(PROFESSIONAL_EXPERIENCE).toHaveLength(8);
    expect(PROFESSIONAL_EXPERIENCE.map((role) => [role.id, role.start, role.end])).toEqual([
      ["telus", "2025-01", null],
      ["cbyk", "2023-08", "2025-01"],
      ["zuri", "2019-05", "2023-08"],
      ["tecletaxi", "2013-07", "2018-12"],
      ["interfactory-delivery", "2008-10", "2013-07"],
      ["interfactory-architecture", "2005-06", "2008-10"],
      ["cadmus", "2002-12", "2005-05"],
      ["eself", "2001-02", "2002-12"],
    ]);
    expect(CURRENT_ROLE.title).toBe("Engineering Lead - AI Platforms & Agentic Systems");
    expect(CURRENT_ROLE.organization).toBe("TELUS Digital");
    expect(CURRENT_ROLE.team?.size).toBe(20);
    expect(CURRENT_ROLE.team?.distribution).toEqual([
      { region: "India", count: 16 },
      { region: "US", count: 4 },
    ]);
    expect(PROFESSIONAL_PROFILE.location).toMatchObject({ city: "São Paulo", country: "Brazil" });
    expect(PROFESSIONAL_PROFILE.languages.map((language) => language.proficiency)).toEqual([
      "Native/Bilingual",
      "Full Professional",
      "Limited Working",
    ]);
    expect(PROFESSIONAL_PROFILE.education.find((item) => item.id === "fei")?.status).toBe("incomplete");
    expect(PROFESSIONAL_PROFILE.targetRoles).toContain("Engineering Director");
    expect(CONFIGURED_SITE_ORIGIN).toBe("https://www.tgoliveira11.tech");
  });

  it("keeps required skills tied to evidence and excludes unsupported vendor claims", () => {
    const document = buildPublicProfileDocument("https://example.com");
    const serialized = JSON.stringify(document);
    for (const name of REQUIRED_SKILL_NAMES) {
      expect(serialized).toContain(name);
    }
    expect(serialized).not.toMatch(/React Native|LangGraph|Claude|SOC\s*2|gmail|mailto:/i);
    expect(document.actualRole.title).not.toBe("Engineering Director");
    expect(document.targetRoles.every((role) => role.status === "interest")).toBe(true);
    expect(document.actualRole.status).toBe("employment");
    expect(findForbiddenPublicText(document)).toEqual([]);
  });

  it("lists the Publisher as part of the single PostForge repository", () => {
    const origin = "https://example.com";
    const website = "https://postforge.tgoliveira11.tech/";
    const { openSource } = buildPublicProfileDocument(origin);
    expect(new Set(openSource.map(project => project.url)).size).toBe(openSource.length);
    expect(openSource.find(project => project.id === "outpost")).toMatchObject({
      mcpServers: [expect.objectContaining({
        guide: "https://outpost.tgoliveira11.tech/agents",
        registryUrl: "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.tgoliveira11%2Foutpost-mcp/versions/latest",
      })],
    });
    expect(openSource.filter((project) => project.url === "https://github.com/tgoliveira11/postforge")).toHaveLength(1);
    const list = buildProfessionalPageJsonLd("openSource", origin).find((node) => node["@type"] === "ItemList");
    expect(list?.itemListElement).toContainEqual(expect.objectContaining({
      item: expect.objectContaining({
        name: "PostForge", url: website,
        hasPart: [expect.objectContaining({ name: "PostForge Publisher MCP", url: origin + "/mcp/postforge-publisher" })],
      }),
    }));
  });

  it("keeps the ZeroCost review date and repository in sync without redating older entries", () => {
    const origin = "https://example.com";
    const { openSource, updatedAt } = buildPublicProfileDocument(origin);
    const url = "https://github.com/tgoliveira11/zerocost-mcp";
    const matches = openSource.filter((project) => project.url === url);
    expect(matches).toHaveLength(1);
    expect(matches[0].readmeReviewedOn).toBe("2026-12-18");
    expect(updatedAt >= matches[0].readmeReviewedOn).toBe(true);
    expect(openSource.find((entry) => entry.id === "aef-scope-verifier")?.readmeReviewedOn).toBe("2026-12-11");
    const list = buildProfessionalPageJsonLd("openSource", origin).find((node) => node["@type"] === "ItemList");
    expect(list?.itemListElement).toContainEqual(expect.objectContaining({
      position: openSource.indexOf(matches[0]) + 1,
      item: expect.objectContaining({
        codeRepository: url,
        url: "https://zerocost.tgoliveira11.tech/",
        subjectOf: expect.arrayContaining([
          expect.objectContaining({ "@type": "TechArticle", url: url + "/blob/main/docs/USAGE.md" }),
          expect.objectContaining({ "@type": "BlogPosting", url: origin + "/blog/why-zerocost-mcp-returns-63-and-still-says-unknown" }),
        ]),
        license: "https://www.apache.org/licenses/LICENSE-2.0",
        review: expect.objectContaining({ dateCreated: matches[0].readmeReviewedOn }),
      }),
    }));
  });

  it("builds a deterministic public document from the runtime origin", () => {
    const document = buildPublicProfileDocument("https://example.com/");
    expect(publicProfileDocumentSchema.parse(document).id).toBe("https://example.com/#person");
    expect(document.resources.profile).toBe("https://example.com/profile.json");
    expect(document.resources.resume).toBe("https://example.com/resume");
    expect(JSON.stringify(document.resources)).not.toContain(".pdf");
    expect(JSON.stringify(buildPublicProfileDocument("https://example.com"))).toBe(JSON.stringify(document));
    expect(() => normalizeOrigin("example.com")).toThrow(/absolute/);
    expect(formatYearMonth("2025-01")).toBe("Jan 2025");
    expect(formatYearMonth("not-a-date")).toBe("not-a-date");
  });

  it("reports integrity failures for broken references and dates", () => {
    const duplicate = validInput();
    duplicate.experience = [...duplicate.experience, { ...duplicate.experience[0], status: "prior", end: "2020-02" }];
    expect(findProfessionalIntegrityErrors(duplicate).join(" ")).toContain("Duplicate role");

    const badDate = validInput();
    badDate.experience[0] = { ...badDate.experience[0], start: "bad" };
    expect(findProfessionalIntegrityErrors(badDate).join(" ")).toContain("Invalid role date");

    const reversed = validInput();
    reversed.experience[0] = { ...reversed.experience[0], status: "prior", start: "2020-05", end: "2020-01" };
    expect(findProfessionalIntegrityErrors(reversed).join(" ")).toContain("ends before");

    const currentWithEnd = validInput();
    currentWithEnd.experience[0] = { ...currentWithEnd.experience[0], end: "2020-02" };
    expect(findProfessionalIntegrityErrors(currentWithEnd).join(" ")).toContain("has an end date");

    const priorOpen = validInput();
    priorOpen.experience[0] = { ...priorOpen.experience[0], status: "prior", end: null };
    expect(findProfessionalIntegrityErrors(priorOpen).join(" ")).toContain("missing an end date");

    const team = validInput();
    team.experience[0] = { ...team.experience[0], team: { size: 3, label: "Team", distribution: [{ region: "US", count: 1 }] } };
    expect(findProfessionalIntegrityErrors(team).join(" ")).toContain("Team size mismatch");

    const noneCurrent = validInput();
    noneCurrent.experience[0] = { ...noneCurrent.experience[0], status: "prior", end: "2020-02" };
    expect(findProfessionalIntegrityErrors(noneCurrent).join(" ")).toContain("Expected one current role");

    const duplicateProject = validInput();
    duplicateProject.projects = [...duplicateProject.projects, { ...duplicateProject.projects[0] }];
    expect(findProfessionalIntegrityErrors(duplicateProject).join(" ")).toContain("Duplicate project");

    const missingRole = validInput();
    missingRole.projects[0] = { ...missingRole.projects[0], experienceId: "missing" };
    expect(findProfessionalIntegrityErrors(missingRole).join(" ")).toContain("missing role");

    const missingEvidence = validInput();
    missingEvidence.projects[0] = { ...missingEvidence.projects[0], evidenceIds: ["missing"] };
    expect(findProfessionalIntegrityErrors(missingEvidence).join(" ")).toContain("missing evidence");

    const emptyPractice = validInput();
    emptyPractice.skillGroups[0].items[0] = { ...emptyPractice.skillGroups[0].items[0], practice: [] };
    expect(findProfessionalIntegrityErrors(emptyPractice).join(" ")).toContain("no practice");

    const missingSkillRole = validInput();
    missingSkillRole.skillGroups[0].items[0] = { ...missingSkillRole.skillGroups[0].items[0], experienceIds: ["missing"] };
    expect(findProfessionalIntegrityErrors(missingSkillRole).join(" ")).toContain("missing role");

    const missingSkillProject = validInput();
    missingSkillProject.skillGroups[0].items[0] = { ...missingSkillProject.skillGroups[0].items[0], projectIds: ["missing"] };
    expect(findProfessionalIntegrityErrors(missingSkillProject).join(" ")).toContain("missing project");

    const missingSkillEvidence = validInput();
    missingSkillEvidence.skillGroups[0].items[0] = { ...missingSkillEvidence.skillGroups[0].items[0], evidenceIds: ["missing"] };
    expect(findProfessionalIntegrityErrors(missingSkillEvidence).join(" ")).toContain("missing evidence");

    const reversedSkill = validInput();
    reversedSkill.skillGroups[0].items[0] = {
      ...reversedSkill.skillGroups[0].items[0],
      lastKnown: { start: "2020-05", end: "2020-01", basis: "reversed" },
    };
    expect(findProfessionalIntegrityErrors(reversedSkill).join(" ")).toContain("reversed");

    const missingRepo = validInput();
    missingRepo.openSource[0] = { ...missingRepo.openSource[0], evidenceId: "missing" };
    expect(findProfessionalIntegrityErrors(missingRepo).join(" ")).toContain("Open source");
    expect(() => assertProfessionalIntegrity(missingRepo)).toThrow(/Open source/);
  });

  it("scans strings, arrays, objects, and other values for forbidden public text", () => {
    expect(findForbiddenPublicText("plain")).toEqual([]);
    expect(findForbiddenPublicText(1)).toEqual([]);
    expect(findForbiddenPublicText(["ok", "user@gmail.com"])).toEqual(["$[1]"]);
    expect(findForbiddenPublicText({ email: "hidden" })).toEqual(["$.email"]);
  });

  it("builds page JSON-LD without job-posting markup", () => {
    const projects = JSON.stringify(buildProfessionalPageJsonLd("projects", "https://example.com"));
    const source = JSON.stringify(buildProfessionalPageJsonLd("openSource", "https://example.com"));
    const experience = JSON.stringify(buildProfessionalPageJsonLd("experience", "https://example.com"));
    expect(projects).toContain("CreativeWork");
    expect(projects).toContain("subjectOf");
    expect(source).toContain("SoftwareSourceCode");
    expect(experience).not.toContain("SoftwareSourceCode");
    expect(experience).not.toContain("JobPosting");
    expect(experience).toContain("https://example.com/#person");
  });

  it("links articles to professional context and deduplicates hrefs", () => {
    const linked = professionalContextLinks({
      categorySlug: "ai-engineering",
      postSlug: "2026-07-24-what-breaks-first-when-text-to-sql-moves-from-demo-to-production",
    });
    expect(linked.filter((link) => link.href === "/projects#enterprise-ai")).toHaveLength(1);
    expect(professionalContextLinks({ categorySlug: "unknown", postSlug: "other" })[0]?.href).toBe("/experience");
    expect(professionalContextLinks({ categorySlug: null, postSlug: null })[0]?.href).toBe("/experience");
    expect(professionalContextLinks({ categorySlug: "software-solution-architecture", postSlug: "architecture" }).map((link) => link.href)).toContain("/projects#gol-multi-cloud");
    expect(professionalContextLinks({ categorySlug: "engineering-leadership" }).map((link) => link.href)).toContain("/recruiters");
    expect(professionalContextLinks({ categorySlug: "technology-strategy" }).map((link) => link.href)).toContain("/projects#saas-modernization");
    expect(professionalContextLinks({ categorySlug: "career-reflections" }).map((link) => link.href)).toEqual(["/experience"]);
    expect(professionalContextLinks({ postSlug: "from-concept-to-commercialization-building" })[0]?.href).toBe("/projects#b2b-mobility");
  });

  it("keeps anonymous discovery queries free of name and domain", () => {
    const serialized = JSON.stringify(ANONYMOUS_DISCOVERY_QUERIES).toLowerCase();
    expect(serialized).not.toMatch(/thiago|goulart|oliveira|tgoliveira|linkedin\.com/);
    expect(ANONYMOUS_DISCOVERY_QUERIES).toHaveLength(7);
    const match = matchDiscoveryTerms("multi-cloud engineering leadership", "Multi-cloud engineering leadership across GCP.");
    expect(match.hits).toContain("multi-cloud");
    expect(match.misses).not.toContain("multi-cloud");
    expect(matchDiscoveryTerms("zzzz-unique", "nothing").misses).toContain("zzzz-unique");
  });

  it("returns profile JSON with a stable etag and a 304 for the same validator", () => {
    const first = profileJsonResponse("https://example.com", null);
    const second = profileJsonResponse("https://example.com", first.headers.ETag);
    expect(first.status).toBe(200);
    expect(first.headers["Content-Type"]).toContain("application/json");
    expect(first.body).toContain("\"schemaVersion\":\"1.0.0\"");
    expect(second.status).toBe(304);
    expect(second.body).toBeNull();
    expect(second.headers.ETag).toBe(first.headers.ETag);
  });
});
