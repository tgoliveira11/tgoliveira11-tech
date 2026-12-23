/**
 * Canonical public professional identity.
 *
 * Sources: the sanitized résumé and documented project work. Claims are
 * self-reported. Public URLs use the normalized runtime blog origin.
 *
 * Editing: change this module, keep evidence ids referentially valid, and run
 * the professional profile tests. dataUpdatedAt changes only when the public
 * facts change.
 */

import { consultingFocus, consultingPaths } from "./consulting-paths";
import { OPEN_SOURCE_PROJECTS, registryUrl, type OpenSourceProject } from "./open-source-portfolio";
import { CANONICAL_ORIGIN, normalizePublicSiteOrigin } from "./site-origin";

export { OPEN_SOURCE_PROJECTS } from "./open-source-portfolio";
export { CANONICAL_ORIGIN as CONFIGURED_SITE_ORIGIN } from "./site-origin";
export const LEADERSHIP_HEADLINE = "Engineering leadership for enterprise AI and scalable technology platforms.";
export const PROFILE_JSON_PATH = "/profile.json";
export const PROFESSIONAL_SCHEMA_VERSION = "1.0.0";
export const PROFESSIONAL_DATA_UPDATED_AT = "2026-12-23";

const YEAR_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export const PRACTICE_LABELS = {
  "hands-on": "Hands-on",
  "accountable-leadership": "Accountable leadership",
  writing: "Writing",
} as const;

export type PracticeMode = keyof typeof PRACTICE_LABELS;

export type YearMonth = string;

export type Evidence = {
  id: string;
  kind: "product" | "role" | "writing" | "repository" | "education" | "certification";
  label: string;
  href: string | null;
  scope: string;
};

export type ExperienceRole = {
  id: string;
  title: string;
  organization: string;
  start: YearMonth;
  end: YearMonth | null;
  status: "current" | "prior";
  summary: string;
  highlights: readonly string[];
  scopeNote?: string;
  team?: {
    size: number;
    label: string;
    distribution: readonly { region: string; count: number }[];
  };
  organizationScale?: {
    approximateProfessionals: number;
    scope: string;
  };
  funding?: {
    year: number;
    amount: null;
    note: string;
  };
};

export type SkillItem = {
  id: string;
  name: string;
  aliases: readonly { value: string; meaning: string }[];
  practice: readonly PracticeMode[];
  experienceIds: readonly string[];
  projectIds: readonly string[];
  evidenceIds: readonly string[];
  lastKnown: { start: YearMonth; end: YearMonth | null; basis: string } | null;
};

export type SkillGroup = {
  id: string;
  name: string;
  summary: string;
  items: readonly SkillItem[];
};

export type PublishedWriting = {
  id: string;
  path: string;
  label: string;
  relationship: string;
};

export type ProfessionalProject = {
  id: string;
  name: string;
  experienceId: string;
  problem: string;
  responsibility: string;
  approach: string;
  technologies: readonly string[];
  outcome: string;
  limitations: string;
  evidenceIds: readonly string[];
  relatedWritingId: string | null;
};

export type ProfessionalPageKey =
  | "experience"
  | "skills"
  | "projects"
  | "resume"
  | "recruiters"
  | "openSource"
  | "contact";

export type ProfessionalIntegrityInput = {
  experience: readonly ExperienceRole[];
  skillGroups: readonly SkillGroup[];
  projects: readonly ProfessionalProject[];
  evidence: readonly Evidence[];
  openSource: readonly OpenSourceProject[];
};

export type ContextLink = {
  href: string;
  label: string;
  note?: string;
};

export const PUBLISHED_WRITING = {
  textToSql: {
    id: "text-to-sql",
    path: "/blog/2026-07-24-what-breaks-first-when-text-to-sql-moves-from-demo-to-production",
    label: "What Breaks First When Text-to-SQL Moves from Demo to Production?",
    relationship:
      "Published article on the topic. It is not a client deliverable and it does not add production metrics.",
  },
  b2bMobility: {
    id: "b2b-mobility",
    path: "/blog/2026-07-24-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform",
    label: "From Concept to Commercialization: Building and Scaling a B2B Mobility Platform",
    relationship: "Published article about the TecleTaxi commercialization experience. Self-reported, consistent with the résumé.",
  },
  architectureScope: {
    id: "architecture-scope",
    path: "/blog/2023-06-16-software-solution-system-architecture",
    label: "Software vs. Solution vs. System Architecture: Scope, Decisions and Accountability",
    relationship: "Published writing on architecture scope. It is not evidence of a specific client outcome.",
  },
  agenticObservability: {
    id: "agentic-observability",
    path: "/blog/2026-07-24-observability-agentic-systems",
    label: "Observability for Agentic Systems: Tracing Decisions, Tools, Data and Failure",
    relationship: "Published writing. The TELUS role names OpenTelemetry standards; the article does not add client metrics.",
  },
} as const satisfies Record<string, PublishedWriting>;

export const PROFESSIONAL_EVIDENCE = [
  { id: "ev-product-liqsense", kind: "product", label: "LiqSense", href: "/products#liqsense", scope: "Independent product development across web and native iOS. Source code is private." },
  { id: "ev-role-telus", kind: "role", label: "TELUS Digital role on the résumé", href: null, scope: "Self-reported current employment." },
  { id: "ev-role-cbyk", kind: "role", label: "CBYK / GOL Airlines role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-role-zuri", kind: "role", label: "Zuri role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-role-tecletaxi", kind: "role", label: "TecleTaxi role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-role-interfactory-delivery", kind: "role", label: "Interfactory project-management role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-role-interfactory-architecture", kind: "role", label: "Interfactory architecture role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-role-cadmus", kind: "role", label: "Cadmus role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-role-eself", kind: "role", label: "eSelf role on the résumé", href: null, scope: "Self-reported prior employment." },
  { id: "ev-writing-text-to-sql", kind: "writing", label: PUBLISHED_WRITING.textToSql.label, href: PUBLISHED_WRITING.textToSql.path, scope: PUBLISHED_WRITING.textToSql.relationship },
  { id: "ev-writing-b2b", kind: "writing", label: PUBLISHED_WRITING.b2bMobility.label, href: PUBLISHED_WRITING.b2bMobility.path, scope: PUBLISHED_WRITING.b2bMobility.relationship },
  { id: "ev-writing-architecture", kind: "writing", label: PUBLISHED_WRITING.architectureScope.label, href: PUBLISHED_WRITING.architectureScope.path, scope: PUBLISHED_WRITING.architectureScope.relationship },
  { id: "ev-writing-observability", kind: "writing", label: PUBLISHED_WRITING.agenticObservability.label, href: PUBLISHED_WRITING.agenticObservability.path, scope: PUBLISHED_WRITING.agenticObservability.relationship },
  ...OPEN_SOURCE_PROJECTS.map((project) => ({
    id: project.evidenceId,
    kind: "repository" as const,
    label: `${project.name} repository`,
    href: project.url,
    scope: `Public README and GitHub repository metadata reviewed on ${project.readmeReviewedOn}. ${project.usage}`,
  })),
  { id: "ev-education-anhembi", kind: "education", label: "Management Processes, Universidade Anhembi Morumbi, 2018", href: null, scope: "Completed program named on the résumé." },
  { id: "ev-education-fei", kind: "education", label: "Engineering studies, FEI", href: null, scope: "Incomplete studies named on the résumé." },
  { id: "ev-cert-api-designer", kind: "certification", label: "API Designer", href: null, scope: "Selected certification named on the résumé." },
  { id: "ev-cert-api-product", kind: "certification", label: "API Product Manager", href: null, scope: "Selected certification named on the résumé." },
  { id: "ev-cert-scrum", kind: "certification", label: "Scrum Foundation Professional Certificate", href: null, scope: "Selected certification named on the résumé." },
] as const satisfies readonly Evidence[];

export const PROFESSIONAL_EXPERIENCE = [
  {
    id: "telus",
    title: "Engineering Lead - AI Platforms & Agentic Systems",
    organization: "TELUS Digital",
    start: "2025-01",
    end: null,
    status: "current",
    summary:
      "Leads a 20-person distributed enterprise AI organization across the United States and India, combining people leadership, technical strategy, and end-to-end delivery.",
    scopeNote: "The 20 people are the distributed organization in scope: 16 in India and 4 in the United States.",
    team: {
      size: 20,
      label: "Distributed organization in scope",
      distribution: [
        { region: "India", count: 16 },
        { region: "US", count: 4 },
      ],
    },
    highlights: [
      "Leads team development, capacity planning, resource allocation, roadmap execution, delivery risk, and production readiness across a 16-person India team and a 4-person US team.",
      "Coordinates the US product-refactoring workstream and India-based delivery across AI/LLM, backend, frontend, platform/DevOps, QA, architecture, UX, and integrations.",
      "Partners with Product and Delivery on priorities, dependencies, backlogs, sprints, roadmaps, releases, and dashboards using Jira and Scrum.",
      "Guides architecture and delivery of enterprise conversational and agentic AI using GCP, Python, Go, LLM orchestration, Text-to-SQL, APIs, and structured data.",
      "Establishes standards for automated testing, GitHub Actions CI/CD, OpenTelemetry observability, security, reliability, and AI-assisted engineering.",
      "Coaches engineers through one-on-ones, feedback, development plans, ownership, and technical quality standards.",
    ],
  },
  {
    id: "cbyk",
    title: "Senior Solutions Architect - GOL Airlines, via CBYK",
    organization: "CBYK Consultoria",
    start: "2023-08",
    end: "2025-01",
    status: "prior",
    summary:
      "Led solution architecture and technical delivery for GOL Airlines across business, engineering, data, infrastructure, security, and operations.",
    highlights: [
      "Translated requirements into target architectures, roadmaps, and incremental delivery plans.",
      "Coordinated dependencies across concurrent cloud, data, integration, API, security, and platform workstreams.",
      "Used Jira and Scrum for backlog refinement, sprint planning, roadmap and release tracking, and cross-team visibility.",
      "Designed multi-cloud solutions across AWS, Azure, GCP, and OCI using Azure Data Factory, Synapse Analytics, Data Lake, serverless services, microservices, and enterprise APIs, balancing security, resilience, cost, and delivery.",
    ],
  },
  {
    id: "zuri",
    title: "Senior Solutions Architect | Senior Consulting Software Engineer",
    organization: "Zuri",
    start: "2019-05",
    end: "2023-08",
    status: "prior",
    summary:
      "Led a cross-functional engineering team through the refactoring of a client-server product into a SaaS platform.",
    highlights: [
      "Partnered with Product to turn business requirements into roadmaps, prioritized backlogs, and incremental delivery plans.",
      "Used Jira and Scrum for backlog management, sprint planning, refinement, reviews, retrospectives, release tracking, and delivery dashboards.",
      "Led the refactoring to SaaS with Azure, .NET Core, SQL Server, APIs, integrations, and cloud-native patterns.",
      "Introduced automated testing, CI/CD, observability, security, and code-quality standards, and coached engineers on system design, SOLID, Clean Code, and ownership.",
    ],
  },
  {
    id: "tecletaxi",
    title: "Co-Founder & Managing Director - TecleTaxi Corporativo",
    organization: "TecleTaxi Corporativo | Human Bios Group",
    start: "2013-07",
    end: "2018-12",
    status: "prior",
    summary:
      "Co-founded and led a B2B mobility and digital-payments venture from concept through commercialization.",
    organizationScale: {
      approximateProfessionals: 50,
      scope: "Multidisciplinary organization. The résumé does not state this number as an engineering headcount.",
    },
    funding: {
      year: 2015,
      amount: null,
      note: "Led a funding round in 2015. The résumé does not state an amount.",
    },
    highlights: [
      "Defined product vision, roadmap, priorities, and go-to-market direction with engineering, product, design, commercial, and operations, using customer validation, operational data, technical risk, and Kanban.",
      "Led the platform from concept through commercialization for corporate mobility, payment automation, trip management, and operational control.",
      "Directed cross-functional execution across engineering, product, design, marketing, commercial, operations, and administration.",
      "Led a funding round in 2015 and helped scale the multidisciplinary organization to approximately 50 professionals.",
      "Oversaw an AWS platform using .NET, JavaScript/TypeScript, native Android and iOS, SQL, managed databases, autoscaling, load balancing, DNS, queues, APIs, geolocation, Google Maps, payments, and integrations.",
      "Defined KPIs for availability, incident resolution, customer satisfaction, adoption, and contract growth, and established one-on-ones, feedback, and career development while supporting active corporate contracts.",
    ],
  },
  {
    id: "interfactory-delivery",
    title: "Project Manager",
    organization: "Interfactory Soluções de Tecnologia | Human Bios Group",
    start: "2008-10",
    end: "2013-07",
    status: "prior",
    summary:
      "Led a portfolio of web, mobile-payment, digital-identity, and connected-device projects with distributed teams in Brazil, Belarus, and Switzerland.",
    highlights: [
      "Owned planning, prioritization, resource coordination, risk and dependency management, stakeholder communication, and cross-country delivery.",
      "Used Kanban and Extreme Programming for iterative execution.",
      "Led FrontPay across .NET, JavaScript/TypeScript, native Android and iOS, SQL, APIs, cloud services, and financial integrations, and contributed to European patent initiatives.",
    ],
  },
  {
    id: "interfactory-architecture",
    title: "Solutions Architect",
    organization: "Interfactory Soluções de Tecnologia | Human Bios Group",
    start: "2005-06",
    end: "2008-10",
    status: "prior",
    summary:
      "Led architecture and engineering for authentication, digital identity, payments, and financial-technology solutions.",
    highlights: [
      "Delivered SSO, biometric and voice authentication, digital accounts, prepaid cards, and enterprise integrations.",
      "Guided integration design, security requirements, technical risks, and production delivery, and helped establish the foundation for FrontPay, including European patent initiatives.",
    ],
  },
  {
    id: "cadmus",
    title: "Lead Software Engineer | Software Engineer",
    organization: "Cadmus Soluções em TI",
    start: "2002-12",
    end: "2005-05",
    status: "prior",
    summary:
      "Led architecture and delivery for web platforms and custom enterprise systems, and developed applications and integration services.",
    highlights: [
      "Worked across retail, logistics, hospitality, banking, and insurance.",
      "Developed enterprise applications and integration services using .NET, C#, JavaScript, SQL Server, and web technologies.",
    ],
  },
  {
    id: "eself",
    title: "Software Engineer",
    organization: "eSelf",
    start: "2001-02",
    end: "2002-12",
    status: "prior",
    summary: "Developed web applications and digital platforms.",
    highlights: [
      "Developed web applications and digital platforms for organizations including Microsoft Brazil, Reuters, CIAB, and MSN Brazil.",
    ],
  },
] as const satisfies readonly ExperienceRole[];

const ongoingLeadership = {
  start: "2025-01",
  end: null,
  basis: "Named in the current TELUS Digital role, which began January 2025. The practice recorded here is accountable leadership of that delivery, not a separate claim of daily individual coding.",
} as const;

export const PROFESSIONAL_SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: "leadership",
    name: "Engineering & Technology Leadership",
    summary: "Team development, technical direction and delivery risk.",
    items: [
      {
        id: "engineering-management",
        name: "Engineering management",
        aliases: [{ value: "engineering leadership", meaning: "I lead a distributed team of 20 across the United States and India, setting technical direction and delivery standards." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "zuri", "tecletaxi"],
        projectIds: ["enterprise-ai", "saas-modernization", "b2b-mobility"],
        evidenceIds: ["ev-role-telus", "ev-role-zuri", "ev-role-tecletaxi"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "people-management",
        name: "People management",
        aliases: [{ value: "coaching", meaning: "One-on-ones, feedback, development plans, and ownership standards in the current role and earlier leadership roles." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "zuri", "tecletaxi"],
        projectIds: ["enterprise-ai", "saas-modernization", "b2b-mobility"],
        evidenceIds: ["ev-role-telus", "ev-role-zuri", "ev-role-tecletaxi"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "stakeholder-management",
        name: "Stakeholder management",
        aliases: [{ value: "cross-functional delivery", meaning: "I coordinate releases and resolve dependencies with product, security and operations teams." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "cbyk", "zuri", "tecletaxi", "interfactory-delivery"],
        projectIds: ["enterprise-ai", "gol-multi-cloud", "saas-modernization", "b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-telus", "ev-role-cbyk", "ev-role-zuri", "ev-role-tecletaxi", "ev-role-interfactory-delivery"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "resource-risk-management",
        name: "Resource and risk management",
        aliases: [{ value: "capacity planning", meaning: "Resource allocation and delivery risk in the current 20-person organization and in earlier portfolio roles." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "interfactory-delivery", "tecletaxi"],
        projectIds: ["enterprise-ai", "frontpay", "b2b-mobility"],
        evidenceIds: ["ev-role-telus", "ev-role-interfactory-delivery", "ev-role-tecletaxi"],
        lastKnown: ongoingLeadership,
      },
    ],
  },
  {
    id: "delivery",
    name: "Product & Delivery Management",
    summary: "Product roadmaps, project coordination and agile delivery.",
    items: [
      {
        id: "product-engineering",
        name: "Product engineering",
        aliases: [{ value: "product and engineering leadership", meaning: "Roadmap, commercialization, and incremental delivery with product partners." }],
        practice: ["accountable-leadership"],
        experienceIds: ["tecletaxi", "zuri", "telus"],
        projectIds: ["b2b-mobility", "saas-modernization", "enterprise-ai"],
        evidenceIds: ["ev-role-tecletaxi", "ev-role-zuri", "ev-role-telus", "ev-writing-b2b"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "technical-program-management",
        name: "Technical program management",
        aliases: [{ value: "delivery management", meaning: "Coordination of concurrent workstreams, releases, and delivery risk." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "cbyk", "zuri", "tecletaxi", "interfactory-delivery"],
        projectIds: ["enterprise-ai", "gol-multi-cloud", "saas-modernization", "b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-telus", "ev-role-cbyk", "ev-role-zuri", "ev-role-tecletaxi", "ev-role-interfactory-delivery"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "technical-project-management",
        name: "Technical project management",
        aliases: [{ value: "project manager", meaning: "At Interfactory, I coordinated delivery across Brazil, Belarus and Switzerland for mobile payments and financial integrations." }],
        practice: ["accountable-leadership"],
        experienceIds: ["interfactory-delivery", "cbyk", "zuri"],
        projectIds: ["frontpay", "gol-multi-cloud", "saas-modernization"],
        evidenceIds: ["ev-role-interfactory-delivery", "ev-role-cbyk", "ev-role-zuri"],
        lastKnown: { start: "2023-08", end: "2025-01", basis: "Most recent explicit delivery-management context is the GOL Airlines engagement via CBYK, through January 2025." },
      },
      {
        id: "jira",
        name: "Jira",
        aliases: [{ value: "roadmap execution", meaning: "Backlogs, sprints, roadmaps, releases, and dashboards in Jira." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "cbyk", "zuri"],
        projectIds: ["enterprise-ai", "gol-multi-cloud", "saas-modernization"],
        evidenceIds: ["ev-role-telus", "ev-role-cbyk", "ev-role-zuri"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "scrum",
        name: "Scrum",
        aliases: [{ value: "Scrum Foundation Professional Certificate", meaning: "Selected certification plus Scrum practice in the TELUS, CBYK, and Zuri roles." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "cbyk", "zuri"],
        projectIds: ["enterprise-ai", "gol-multi-cloud", "saas-modernization"],
        evidenceIds: ["ev-role-telus", "ev-role-cbyk", "ev-role-zuri", "ev-cert-scrum"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "kanban",
        name: "Kanban",
        aliases: [{ value: "flow-based delivery", meaning: "Used Kanban to track work across TecleTaxi and the Interfactory project portfolio." }],
        practice: ["accountable-leadership"],
        experienceIds: ["tecletaxi", "interfactory-delivery"],
        projectIds: ["b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-tecletaxi", "ev-role-interfactory-delivery"],
        lastKnown: { start: "2008-10", end: "2018-12", basis: "Most recent résumé mention is TecleTaxi, through December 2018. Later roles name Scrum rather than Kanban." },
      },
    ],
  },
  {
    id: "enterprise-ai",
    name: "AI & Agentic Engineering",
    summary: "Enterprise AI platforms, agent tools and human approval workflows.",
    items: [
      {
        id: "agentic-systems",
        name: "Agentic systems",
        aliases: [{ value: "Enterprise AI Platforms · Conversational AI", meaning: "I lead enterprise AI delivery at TELUS Digital. In my own projects, I build tools that limit what an agent can read or change." }],
        practice: ["accountable-leadership", "hands-on"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus", "ev-repo-postforge", "ev-repo-selahkeep"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "mcp",
        name: "Model Context Protocol (MCP)",
        aliases: [{ value: "AI agent integration · stdio · Streamable HTTP", meaning: "Built four servers for cloud estimates, publishing, transactional mail and private note capture. Each exposes a limited set of tools." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-zerocost-mcp", "ev-repo-postforge", "ev-repo-outpost", "ev-repo-selahkeep"],
        lastKnown: null,
      },
      {
        id: "agent-permissions",
        name: "Agent permissions & human review",
        aliases: [{ value: "Machine-to-machine authentication · API keys", meaning: "PostForge accepts an article from an authenticated agent and requires editorial approval by default. SelahKeep lets an agent add a note without reading the vault." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-postforge", "ev-repo-selahkeep"],
        lastKnown: null,
      },
      {
        id: "llm-orchestration",
        name: "LLM orchestration",
        aliases: [{ value: "LLM", meaning: "I guide the architecture and delivery of enterprise systems that coordinate language models with tools and structured data." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "text-to-sql",
        name: "Text-to-SQL",
        aliases: [{ value: "structured enterprise data", meaning: "I lead delivery of systems that translate natural language questions into queries against enterprise data." }],
        practice: ["accountable-leadership", "writing"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus", "ev-writing-text-to-sql"],
        lastKnown: ongoingLeadership,
      },
    ],
  },
  {
    id: "multi-cloud",
    name: "Cloud & Distributed Systems",
    summary: "Multi-cloud architecture, service boundaries and infrastructure costs.",
    items: [
      {
        id: "serverless",
        name: "Serverless architecture & cost optimization",
        aliases: [{ value: "Vercel · Neon · PostgreSQL · CDN caching", meaning: "Moved public reads to a shared catalog so eligible requests can leave the database asleep. Coordinated writes invalidate outdated content." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-site", "ev-repo-postforge"],
        lastKnown: null,
      },
      {
        id: "microservices",
        name: "Microservices",
        aliases: [{ value: "distributed services", meaning: "Designed service boundaries as part of the multi-cloud architecture for GOL Airlines." }],
        practice: ["accountable-leadership"],
        experienceIds: ["cbyk"],
        projectIds: ["gol-multi-cloud"],
        evidenceIds: ["ev-role-cbyk"],
        lastKnown: { start: "2023-08", end: "2025-01", basis: "Named in the GOL multi-cloud solution design via CBYK." },
      },
      {
        id: "opentelemetry",
        name: "OpenTelemetry",
        aliases: [{ value: "observability", meaning: "I set OpenTelemetry standards for enterprise AI delivery and write about tracing agent behavior." }],
        practice: ["accountable-leadership", "writing"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus", "ev-writing-observability"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "gcp",
        name: "Google Cloud Platform",
        aliases: [{ value: "GCP", meaning: "I oversee Google Cloud delivery at TELUS Digital and worked on multi-cloud architecture for GOL Airlines." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "cbyk"],
        projectIds: ["enterprise-ai", "gol-multi-cloud"],
        evidenceIds: ["ev-role-telus", "ev-role-cbyk"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "aws",
        name: "AWS",
        aliases: [{ value: "Amazon Web Services", meaning: "Used in the GOL multi-cloud architecture and as the platform overseen at TecleTaxi." }],
        practice: ["accountable-leadership"],
        experienceIds: ["cbyk", "tecletaxi"],
        projectIds: ["gol-multi-cloud", "b2b-mobility"],
        evidenceIds: ["ev-role-cbyk", "ev-role-tecletaxi"],
        lastKnown: { start: "2013-07", end: "2025-01", basis: "Most recent résumé context is the GOL multi-cloud architecture via CBYK, through January 2025. The current TELUS role names GCP rather than AWS." },
      },
      {
        id: "azure",
        name: "Microsoft Azure",
        aliases: [{ value: "Azure", meaning: "Used for the Zuri SaaS refactor and in the GOL multi-cloud architecture, including Azure Data Factory and Synapse Analytics." }],
        practice: ["accountable-leadership"],
        experienceIds: ["cbyk", "zuri"],
        projectIds: ["gol-multi-cloud", "saas-modernization"],
        evidenceIds: ["ev-role-cbyk", "ev-role-zuri"],
        lastKnown: { start: "2019-05", end: "2025-01", basis: "Most recent résumé context is the GOL engagement through January 2025. Zuri is the hands-on-adjacent SaaS refactor through August 2023." },
      },
      {
        id: "oci",
        name: "Oracle Cloud Infrastructure",
        aliases: [{ value: "OCI", meaning: "One of the four clouds in the GOL multi-cloud architecture." }],
        practice: ["accountable-leadership"],
        experienceIds: ["cbyk"],
        projectIds: ["gol-multi-cloud"],
        evidenceIds: ["ev-role-cbyk"],
        lastKnown: { start: "2023-08", end: "2025-01", basis: "Named for the GOL Airlines architecture via CBYK. No later role repeats OCI." },
      },
    ],
  },
  {
    id: "software",
    name: "Software & Platform Engineering",
    summary: "Web applications, languages, APIs, testing and release automation.",
    items: [
      {
        id: "web-platforms",
        name: "React & Next.js",
        aliases: [{ value: "TypeScript · Server Components", meaning: "Built server-rendered portfolio pages with interactive filters and a publishing workflow shared across sites." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-site", "ev-repo-postforge"],
        lastKnown: null,
      },
      {
        id: "developer-tools",
        name: "Developer tooling & distribution",
        aliases: [{ value: "npm · MCP Registry · open source", meaning: "Published installable agent tools with versioned packages, setup guides and registry metadata." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-zerocost-mcp", "ev-repo-outpost", "ev-repo-selahkeep"],
        lastKnown: null,
      },
      {
        id: "devsecops",
        name: "DevSecOps & automation",
        aliases: [{ value: "CodeQL · Semgrep · Gitleaks", meaning: "Integrated code analysis, dependency review and secret scanning into pull request checks." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-site"],
        lastKnown: null,
      },
      {
        id: "python",
        name: "Python",
        aliases: [{ value: "Python services", meaning: "I oversee engineering teams delivering Python services for enterprise AI." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "go",
        name: "Go",
        aliases: [{ value: "Golang", meaning: "I guide architecture and operational standards for teams delivering Go services." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "dotnet",
        name: ".NET",
        aliases: [{ value: ".NET Core", meaning: "Platform for the Zuri SaaS refactor, and earlier .NET delivery at TecleTaxi, FrontPay, and Cadmus." }],
        practice: ["hands-on", "accountable-leadership"],
        experienceIds: ["cadmus", "zuri", "tecletaxi", "interfactory-delivery"],
        projectIds: ["saas-modernization", "b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-cadmus", "ev-role-zuri", "ev-role-tecletaxi", "ev-role-interfactory-delivery"],
        lastKnown: { start: "2002-12", end: "2023-08", basis: "Hands-on .NET and C# delivery is described at Cadmus through May 2005. The later résumé context is leading the Zuri SaaS refactor through August 2023." },
      },
      {
        id: "csharp",
        name: "C#",
        aliases: [{ value: "C Sharp", meaning: "Developed enterprise applications and integration services at Cadmus." }],
        practice: ["hands-on"],
        experienceIds: ["cadmus"],
        projectIds: [],
        evidenceIds: ["ev-role-cadmus"],
        lastKnown: { start: "2002-12", end: "2005-05", basis: "The résumé names C# for application development at Cadmus. Later .NET work is described at the platform level." },
      },
      {
        id: "javascript",
        name: "JavaScript",
        aliases: [{ value: "JS", meaning: "Used in hands-on delivery at Cadmus and in platforms overseen at TecleTaxi and FrontPay." }],
        practice: ["hands-on", "accountable-leadership"],
        experienceIds: ["cadmus", "tecletaxi", "interfactory-delivery"],
        projectIds: ["b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-cadmus", "ev-role-tecletaxi", "ev-role-interfactory-delivery"],
        lastKnown: { start: "2002-12", end: "2018-12", basis: "Most recent employer context is TecleTaxi through December 2018. Current public TypeScript work is recorded separately as an owned repository." },
      },
      {
        id: "typescript",
        name: "TypeScript",
        aliases: [{ value: "TS", meaning: "I build this site in TypeScript and previously led delivery on platforms using it at TecleTaxi and FrontPay." }],
        practice: ["hands-on", "accountable-leadership"],
        experienceIds: ["tecletaxi", "interfactory-delivery"],
        projectIds: ["b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-tecletaxi", "ev-role-interfactory-delivery", "ev-repo-site"],
        lastKnown: { start: "2008-10", end: null, basis: "Employer delivery context runs through TecleTaxi in December 2018. Hands-on TypeScript continues in this owned website repository." },
      },
      {
        id: "sql",
        name: "SQL",
        aliases: [{ value: "SQL Server", meaning: "Worked with SQL Server at Cadmus and Zuri. Today I lead teams building natural language access to structured data." }],
        practice: ["hands-on", "accountable-leadership"],
        experienceIds: ["telus", "zuri", "tecletaxi", "interfactory-delivery", "cadmus"],
        projectIds: ["enterprise-ai", "saas-modernization", "b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-telus", "ev-role-zuri", "ev-role-tecletaxi", "ev-role-interfactory-delivery", "ev-role-cadmus"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "apis",
        name: "APIs",
        aliases: [{ value: "REST APIs", meaning: "Designed and delivered APIs across SaaS, mobility and payments platforms." }],
        practice: ["accountable-leadership", "hands-on"],
        experienceIds: ["telus", "cbyk", "zuri", "tecletaxi", "interfactory-delivery", "cadmus"],
        projectIds: ["enterprise-ai", "gol-multi-cloud", "saas-modernization", "b2b-mobility", "frontpay"],
        evidenceIds: ["ev-role-telus", "ev-role-cbyk", "ev-role-zuri", "ev-role-tecletaxi", "ev-role-interfactory-delivery", "ev-role-cadmus", "ev-cert-api-designer", "ev-cert-api-product"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "github-actions",
        name: "GitHub Actions",
        aliases: [{ value: "CI workflows", meaning: "Standards for GitHub Actions CI/CD in the current role." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus"],
        projectIds: ["enterprise-ai"],
        evidenceIds: ["ev-role-telus"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "cicd",
        name: "CI/CD",
        aliases: [{ value: "continuous delivery", meaning: "Standards introduced at Zuri and established for the current enterprise AI delivery." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "zuri"],
        projectIds: ["enterprise-ai", "saas-modernization"],
        evidenceIds: ["ev-role-telus", "ev-role-zuri"],
        lastKnown: ongoingLeadership,
      },
      {
        id: "automated-testing",
        name: "Automated testing",
        aliases: [{ value: "test automation", meaning: "Introduced testing standards during the Zuri modernization and set them for enterprise AI delivery." }],
        practice: ["accountable-leadership"],
        experienceIds: ["telus", "zuri"],
        projectIds: ["enterprise-ai", "saas-modernization"],
        evidenceIds: ["ev-role-telus", "ev-role-zuri"],
        lastKnown: ongoingLeadership,
      },
    ],
  },
  {
    id: "mobile",
    name: "Mobile & Client Engineering",
    summary: "Native iOS apps, browser extensions and desktop integrations.",
    items: [
      {
        id: "ios",
        name: "Native iOS development",
        aliases: [{ value: "Swift · SwiftUI · Swift Package Manager", meaning: "Built the LiqSense iPhone client with native views for lending risk, liquidity positions and alerts, backed by a shared Swift package." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-product-liqsense"],
        lastKnown: null,
      },
      {
        id: "browser-extensions",
        name: "Browser extensions & desktop integration",
        aliases: [{ value: "Brave · Native Messaging · macOS", meaning: "Connected a browser extension to a native companion. An incoming capture can notify an unlocked vault without repeatedly querying the server." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-selahkeep"],
        lastKnown: null,
      },
    ],
  },
  {
    id: "security",
    name: "Security, Identity & Privacy",
    summary: "Passkeys, encrypted storage and privacy by design.",
    items: [
      {
        id: "identity",
        name: "Identity & access management",
        aliases: [{ value: "WebAuthn · Passkeys · Keychain", meaning: "Integrated passkey sign-in and secure credential storage. SelahKeep keeps account recovery separate from the keys that unlock notes." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-secure-auth", "ev-repo-selahkeep", "ev-product-liqsense"],
        lastKnown: null,
      },
      {
        id: "privacy",
        name: "Privacy engineering & applied cryptography",
        aliases: [{ value: "Client-side encryption · Encrypted vaults", meaning: "Encrypted captures on the Mac before upload. In LiqSense, monitoring records omit the account identifier and private alerts use content-free push notifications." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-repo-selahkeep", "ev-product-liqsense"],
        lastKnown: null,
      },
    ],
  },
  {
    id: "blockchain",
    name: "Blockchain & Financial Technology",
    summary: "Read-only monitoring for lending risk and liquidity positions.",
    items: [
      {
        id: "defi",
        name: "DeFi lending risk",
        aliases: [{ value: "Ethereum · Base · Solana · EVM", meaning: "Built read-only monitoring for lending positions on Aave V3, Spark Lend, Compound V3, Morpho Blue and Kamino Borrow." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-product-liqsense"],
        lastKnown: null,
      },
      {
        id: "liquidity",
        name: "Liquidity pool analytics",
        aliases: [{ value: "Uniswap · Raydium CLMM · Kamino Liquidity", meaning: "Built tools to discover liquidity positions and estimate profit and loss in USD across EVM networks and Solana." }],
        practice: ["hands-on"],
        experienceIds: [],
        projectIds: [],
        evidenceIds: ["ev-product-liqsense"],
        lastKnown: null,
      },
    ],
  },
];

export const PROFESSIONAL_PROJECTS = [
  {
    id: "enterprise-ai",
    name: "TELUS enterprise conversational and agentic AI",
    experienceId: "telus",
    problem: "Deliver conversational and agentic AI that uses structured enterprise data, with production readiness across a distributed organization.",
    responsibility: "Lead the 20-person organization and guide architecture and delivery. This is organization scope, not a personal claim of authorship for every service.",
    approach: "Coordinate US product refactoring and India delivery across AI/LLM, backend, frontend, platform, QA, architecture, UX, and integrations. Set standards for testing, CI/CD, observability, security, and reliability.",
    technologies: ["GCP", "Python", "Go", "LLM orchestration", "Text-to-SQL", "APIs", "OpenTelemetry", "GitHub Actions"],
    outcome: "The résumé describes standards and operating ownership for testing, CI/CD, observability, and production readiness. It does not state a numeric improvement.",
    limitations: "Public description is limited to organization scope and the capabilities named on the résumé. Proprietary architecture, unlisted client systems, and production metrics are omitted.",
    evidenceIds: ["ev-role-telus", "ev-writing-text-to-sql"],
    relatedWritingId: "textToSql",
  },
  {
    id: "gol-multi-cloud",
    name: "GOL Airlines multi-cloud architecture",
    experienceId: "cbyk",
    problem: "Coordinate concurrent cloud, data, integration, API, security, and platform workstreams for GOL Airlines.",
    responsibility: "Led solution architecture and technical delivery via CBYK Consultoria.",
    approach: "Turned requirements into target architectures, roadmaps, and incremental plans, and designed across AWS, Azure, GCP, and OCI while balancing security, resilience, cost, and delivery.",
    technologies: ["AWS", "Azure", "GCP", "OCI", "Azure Data Factory", "Synapse Analytics", "Data Lake", "Microservices", "Enterprise APIs"],
    outcome: "The engagement coordinated workstream dependencies across business, data, platform, security, and operations. No performance or savings figure is stated.",
    limitations: "Client work was delivered via CBYK. Undisclosed airline systems and any metric not on the résumé are omitted.",
    evidenceIds: ["ev-role-cbyk", "ev-writing-architecture"],
    relatedWritingId: "architectureScope",
  },
  {
    id: "saas-modernization",
    name: "Zuri client-server to SaaS modernization",
    experienceId: "zuri",
    problem: "Refactor a client-server product so it could operate as a SaaS platform.",
    responsibility: "Led the cross-functional engineering team and partnered with Product on incremental releases.",
    approach: "Refactored the application and integrations with Azure, .NET Core, SQL Server, APIs, and cloud-native patterns, and introduced testing, CI/CD, observability, and code-quality standards.",
    technologies: ["Azure", ".NET Core", "SQL Server", "APIs", "CI/CD"],
    outcome: "The résumé describes the SaaS refactoring and the engineering standards introduced with it. It does not state user or revenue figures.",
    limitations: "Product and customer details beyond the résumé are omitted.",
    evidenceIds: ["ev-role-zuri"],
    relatedWritingId: null,
  },
  {
    id: "b2b-mobility",
    name: "TecleTaxi Corporativo B2B mobility and payments",
    experienceId: "tecletaxi",
    problem: "Take a B2B mobility and payments platform from concept to commercialization, including trip management, payment automation, and operational control.",
    responsibility: "Co-founded TecleTaxi and led product, technology, delivery, operations, and organizational growth.",
    approach: "Set the roadmap with customer validation and Kanban, and oversaw an AWS platform with web, native mobile, payments, geolocation, and operational integrations.",
    technologies: ["AWS", ".NET", "JavaScript", "TypeScript", "Android", "iOS", "SQL", "Geolocation"],
    outcome: "Commercialized the platform, led a 2015 funding round, and helped scale a multidisciplinary organization to approximately 50 professionals.",
    limitations: "The organization size is approximate and is not an engineering headcount. The funding amount is not stated. Native mobile work is oversight of Android and iOS, not a current mobile-specialist claim.",
    evidenceIds: ["ev-role-tecletaxi", "ev-writing-b2b"],
    relatedWritingId: "b2bMobility",
  },
  {
    id: "frontpay",
    name: "FrontPay and mobile payments",
    experienceId: "interfactory-delivery",
    problem: "Deliver a mobile payments platform with financial integrations, after earlier architecture work had established its foundation.",
    responsibility: "Led FrontPay delivery with distributed teams in Brazil, Belarus, and Switzerland. The earlier architect role contributed the foundation.",
    approach: "Coordinated resources, dependencies, risk, and iterative delivery with Kanban and Extreme Programming across .NET, JavaScript/TypeScript, native mobile, SQL, APIs, and financial integrations.",
    technologies: [".NET", "JavaScript", "TypeScript", "Android", "iOS", "SQL", "APIs"],
    outcome: "Led the FrontPay workstream and contributed to European patent initiatives. Patent identifiers are not listed on the résumé.",
    limitations: "No payment volume, country-by-country architecture, or patent number is published here. Native Android and iOS are delivery context from that period.",
    evidenceIds: ["ev-role-interfactory-delivery", "ev-role-interfactory-architecture"],
    relatedWritingId: null,
  },
] as const satisfies readonly ProfessionalProject[];

export const PROFESSIONAL_PROFILE = {
  name: "Thiago Goulart de Oliveira",
  alternateNames: ["Thiago Goulart", "tgoliveira11"],
  headline: "Engineering Leader · Engineering Management · Technical Program & Delivery Management",
  summary:
    "Engineering and delivery leader with 24+ years across software engineering, solution architecture, cloud platforms, product development, project management, and people leadership.",
  availability: {
    statement: "Open to 100% remote roles with global companies hiring across LATAM",
    startDate: null,
  },
  statedMinimumYears: 24,
  careerStart: "2001-02",
  dataUpdatedAt: PROFESSIONAL_DATA_UPDATED_AT,
  profiles: {
    website: CANONICAL_ORIGIN,
    github: "https://github.com/tgoliveira11",
    linkedIn: "https://www.linkedin.com/in/tgoliveira",
  },
  targetRoles: [
    "Engineering Director",
    "Head of Engineering",
    "Engineering Manager",
    "Engineering Lead",
    "AI Engineering Lead",
    "Technical Program Manager",
    "Senior Solutions Architect",
  ],
  languages: [
    { code: "pt", name: "Portuguese", proficiency: "Native/Bilingual" },
    { code: "en", name: "English", proficiency: "Full Professional" },
    { code: "es", name: "Spanish", proficiency: "Limited Working" },
  ],
  education: [
    { id: "anhembi", program: "Management Processes", institution: "Universidade Anhembi Morumbi", year: 2018, status: "completed", evidenceId: "ev-education-anhembi" },
    { id: "fei", program: "Engineering studies", institution: "Faculdade de Engenharia Industrial (FEI)", year: null, status: "incomplete", evidenceId: "ev-education-fei" },
  ],
  certifications: [
    { id: "api-designer", name: "API Designer", evidenceId: "ev-cert-api-designer" },
    { id: "api-product-manager", name: "API Product Manager", evidenceId: "ev-cert-api-product" },
    { id: "scrum-foundation", name: "Scrum Foundation Professional Certificate", evidenceId: "ev-cert-scrum" },
  ],
} as const;

export const PUBLIC_IDENTITY_FACTS = [
  { id: "years", label: "Experience", text: "24+ years, beginning February 2001." },
  { id: "scope", label: "Current organization", text: "20-person distributed enterprise AI organization: 16 in India and 4 in the United States." },
  { id: "cloud", label: "Multi-cloud", text: "Solution architecture across GCP, AWS, Azure, and OCI." },
  { id: "growth", label: "Organization growth", text: "Helped scale a multidisciplinary TecleTaxi organization to approximately 50 professionals and led a funding round in 2015." },
] as const;

export const PROFESSIONAL_PAGES = {
  experience: { path: "/experience", label: "Experience", description: "I started building web applications in 2001. Since then, I’ve designed payment systems, co-founded a mobility company and led engineering teams building enterprise AI." },
  skills: { path: "/skills", label: "Skills", description: "Explore the teams I lead and the software I build. Each skill links to work experience, a case study, a project or an article." },
  projects: { path: "/projects", label: "Case Studies", description: "Explore six decisions in engineering leadership, from enterprise AI and cloud architecture to mobility and payments." },
  resume: { path: "/resume", label: "Resume", description: "Executive résumé for Thiago Goulart de Oliveira covering engineering leadership, enterprise AI, cloud architecture and product delivery." },
  recruiters: { path: "/recruiters", label: "For Recruiters", description: "Open to leadership opportunities across enterprise AI, technology platforms, architecture and product engineering." },
  openSource: { path: "/open-source", label: "Open Source", description: "Platforms, libraries, applications, developer tools and MCP servers by Thiago Goulart de Oliveira, with source code, documentation and contributions to other projects." },
  contact: { path: "/contact", label: "Contact", description: "Get in touch about an independent project or an engineering leadership role." },
} as const satisfies Record<ProfessionalPageKey, { path: string; label: string; description: string }>;

export const CURRENT_ROLE = PROFESSIONAL_EXPERIENCE[0];

export const PROFESSIONAL_CANON = {
  profile: PROFESSIONAL_PROFILE,
  experience: PROFESSIONAL_EXPERIENCE,
  skillGroups: PROFESSIONAL_SKILL_GROUPS,
  projects: PROFESSIONAL_PROJECTS,
  evidence: PROFESSIONAL_EVIDENCE,
  openSource: OPEN_SOURCE_PROJECTS,
  writing: PUBLISHED_WRITING,
} as const;

const FORBIDDEN_PUBLIC_TEXT =
  /gmail|mailto:|\bemail\b|\bphone\b|\bsalary\b|\bcompensation\b|\buruguay\b|\bresidency\b|soc\s*2/i;

export function formatYearMonth(value: string): string {
  const match = YEAR_MONTH.exec(value);
  if (!match) {
    return value;
  }

  return `${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

export function normalizeOrigin(baseUrl: string): string {
  return normalizePublicSiteOrigin(baseUrl);
}

export function skillContexts(item: SkillItem): string[] {
  const projects = OPEN_SOURCE_PROJECTS.filter(p => item.evidenceIds.includes(p.evidenceId));
  const contexts: string[] = [];
  if (projects.length || PROFESSIONAL_EVIDENCE.some(e => e.kind === "product" && item.evidenceIds.includes(e.id))) contexts.push("Independent projects");
  if (projects.some(p => p.license)) contexts.push("Open source");
  return contexts;
}

export function publicKnowsAboutTopics(): string[] {
  const topics = new Set<string>();
  for (const group of PROFESSIONAL_SKILL_GROUPS) {
    topics.add(group.name);
    for (const item of group.items) {
      topics.add(item.name);
      for (const alias of item.aliases) {
        for (const keyword of alias.value.split(" · ")) topics.add(keyword);
      }
    }
  }

  return [...topics];
}

export function findForbiddenPublicText(value: unknown, path = "$"): string[] {
  if (typeof value === "string") {
    return FORBIDDEN_PUBLIC_TEXT.test(value) ? [path] : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => findForbiddenPublicText(entry, `${path}[${index}]`));
  }

  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) => {
      const nextPath = `${path}.${key}`;
      const keyHit = FORBIDDEN_PUBLIC_TEXT.test(key) ? [nextPath] : [];
      return [...keyHit, ...findForbiddenPublicText(entry, nextPath)];
    });
  }

  return [];
}

export function findProfessionalIntegrityErrors(input: ProfessionalIntegrityInput): string[] {
  const errors: string[] = [];
  const roleIds = new Set<string>();
  const evidenceIds = new Set(input.evidence.map((item) => item.id));
  const projectIds = new Set<string>();
  let currentCount = 0;

  for (const role of input.experience) {
    if (roleIds.has(role.id)) {
      errors.push(`Duplicate role id ${role.id}`);
    }
    roleIds.add(role.id);
    if (!YEAR_MONTH.test(role.start) || (role.end !== null && !YEAR_MONTH.test(role.end))) {
      errors.push(`Invalid role date ${role.id}`);
    } else if (role.end !== null && role.end < role.start) {
      errors.push(`Role ${role.id} ends before it starts`);
    }
    if (role.status === "current") {
      currentCount += 1;
      if (role.end !== null) {
        errors.push(`Current role ${role.id} has an end date`);
      }
    } else if (role.end === null) {
      errors.push(`Prior role ${role.id} is missing an end date`);
    }
    if (role.team) {
      const distributed = role.team.distribution.reduce((sum, item) => sum + item.count, 0);
      if (distributed !== role.team.size) {
        errors.push(`Team size mismatch for ${role.id}`);
      }
    }
  }

  if (currentCount !== 1) {
    errors.push(`Expected one current role, found ${currentCount}`);
  }

  for (const project of input.projects) {
    if (projectIds.has(project.id)) {
      errors.push(`Duplicate project id ${project.id}`);
    }
    projectIds.add(project.id);
    if (!roleIds.has(project.experienceId)) {
      errors.push(`Project ${project.id} references missing role ${project.experienceId}`);
    }
    for (const evidenceId of project.evidenceIds) {
      if (!evidenceIds.has(evidenceId)) {
        errors.push(`Project ${project.id} references missing evidence ${evidenceId}`);
      }
    }
  }

  for (const group of input.skillGroups) {
    for (const item of group.items) {
      if (!item.experienceIds.length && !item.evidenceIds.some(id => input.evidence.some(e => e.id === id && (e.kind === "product" || e.kind === "repository")))) {
        errors.push(`Skill ${item.id} needs role or project evidence`);
      }
      if (item.practice.length === 0) {
        errors.push(`Skill ${item.id} has no practice`);
      }
      for (const roleId of item.experienceIds) {
        if (!roleIds.has(roleId)) {
          errors.push(`Skill ${item.id} references missing role ${roleId}`);
        }
      }
      for (const projectId of item.projectIds) {
        if (!projectIds.has(projectId)) {
          errors.push(`Skill ${item.id} references missing project ${projectId}`);
        }
      }
      for (const evidenceId of item.evidenceIds) {
        if (!evidenceIds.has(evidenceId)) {
          errors.push(`Skill ${item.id} references missing evidence ${evidenceId}`);
        }
      }
      if (item.lastKnown && item.lastKnown.end !== null && item.lastKnown.end < item.lastKnown.start) {
        errors.push(`Skill ${item.id} last-known period is reversed`);
      }
    }
  }

  for (const project of input.openSource) {
    if (!evidenceIds.has(project.evidenceId)) {
      errors.push(`Open source ${project.id} references missing evidence ${project.evidenceId}`);
    }
  }

  return errors;
}

export function assertProfessionalIntegrity(input: ProfessionalIntegrityInput = PROFESSIONAL_CANON): void {
  const errors = findProfessionalIntegrityErrors(input);
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
}

export function buildPublicProfileDocument(baseUrl: string) {
  const origin = normalizeOrigin(baseUrl);
  const absolute = (path: string) => new URL(path, `${origin}/`).href;
  const writing = Object.values(PUBLISHED_WRITING);

  return {
    schemaVersion: PROFESSIONAL_SCHEMA_VERSION,
    id: `${origin}/#person`,
    independentConsulting: {
      description: consultingFocus,
      serviceUrls: consultingPaths.slice(1).map(absolute),
    },
    updatedAt: PROFESSIONAL_PROFILE.dataUpdatedAt,
    name: PROFESSIONAL_PROFILE.name,
    alternateNames: PROFESSIONAL_PROFILE.alternateNames,
    headline: PROFESSIONAL_PROFILE.headline,
    summary: PROFESSIONAL_PROFILE.summary,
    availability: PROFESSIONAL_PROFILE.availability,
    experienceYears: {
      statedMinimum: PROFESSIONAL_PROFILE.statedMinimumYears,
      careerStart: PROFESSIONAL_PROFILE.careerStart,
    },
    actualRole: {
      id: CURRENT_ROLE.id,
      title: CURRENT_ROLE.title,
      organization: CURRENT_ROLE.organization,
      start: CURRENT_ROLE.start,
      end: CURRENT_ROLE.end,
      status: "employment",
    },
    targetRoles: PROFESSIONAL_PROFILE.targetRoles.map((name) => ({ name, status: "interest" })),
    experience: PROFESSIONAL_EXPERIENCE,
    skills: PROFESSIONAL_SKILL_GROUPS.map(group => ({
      ...group,
      items: group.items.map(item => ({ ...item, contexts: skillContexts(item) })),
    })),
    projects: PROFESSIONAL_PROJECTS,
    writing,
    education: PROFESSIONAL_PROFILE.education,
    certifications: PROFESSIONAL_PROFILE.certifications,
    languages: PROFESSIONAL_PROFILE.languages,
    openSource: OPEN_SOURCE_PROJECTS.map(project => {
      if (!project.mcpServers) return project;
      // Preserve the original Publisher field for profile clients.
      const publisher = project.mcpServers.find(server => server.guide === "/mcp/postforge-publisher");
      return {
        ...project,
        ...(publisher && { publisher }),
        mcpServers: project.mcpServers.map(server => ({
          ...server, guide: absolute(server.guide), registryUrl: registryUrl(server),
        })),
      };
    }),
    evidence: PROFESSIONAL_EVIDENCE,
    resources: {
      about: absolute("/about"),
      experience: absolute(PROFESSIONAL_PAGES.experience.path),
      skills: absolute(PROFESSIONAL_PAGES.skills.path),
      consulting: absolute("/consulting"),
      services: absolute("/services.json"),
      projects: absolute(PROFESSIONAL_PAGES.projects.path),
      resume: absolute(PROFESSIONAL_PAGES.resume.path),
      recruiters: absolute(PROFESSIONAL_PAGES.recruiters.path),
      openSource: absolute(PROFESSIONAL_PAGES.openSource.path),
      contact: absolute(PROFESSIONAL_PAGES.contact.path),
      profile: absolute(PROFILE_JSON_PATH),
      llms: absolute("/llms.txt"),
      llmsFull: absolute("/llms-full.txt"),
    },
  };
}

export function buildProfessionalPageJsonLd(page: ProfessionalPageKey, baseUrl: string): Record<string, unknown>[] {
  const origin = normalizeOrigin(baseUrl);
  const details = PROFESSIONAL_PAGES[page];
  const pageUrl = `${origin}${details.path}`;
  const nodes: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: details.label,
      description: details.description,
      inLanguage: "en",
      about: { "@id": `${origin}/#person` },
      isPartOf: { "@id": `${origin}/#website` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: details.label, item: pageUrl },
      ],
    },
  ];

  if (page === "skills") {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": pageUrl + "#areas",
      itemListElement: PROFESSIONAL_SKILL_GROUPS.map((group, index) => ({
        "@type": "ListItem", position: index + 1, name: group.name, url: pageUrl + "#" + group.id,
        description: group.items.map(item => item.name).join(", "),
      })),
    });
  }
  if (page === "projects") {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: PROFESSIONAL_PROJECTS.flatMap<{ id: string; name: string; problem: string; relatedWritingId: keyof typeof PUBLISHED_WRITING | null }>(project => project.id === "gol-multi-cloud"
        ? [project, { id: "gol-aircraft-maintenance", name: "Paper Records to Maintenance Data", problem: "Digitizing maintenance records at GOL.", relatedWritingId: null }]
        : [project]).map((project, index) => {
        const writing = project.relatedWritingId ? PUBLISHED_WRITING[project.relatedWritingId] : null;
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: project.name,
            description: project.problem,
            url: origin + "/projects/" + project.id,
            ...(writing ? { subjectOf: { "@type": "Article", name: writing.label, url: `${origin}${writing.path}` } } : {}),
          },
        };
      }),
    });
  }

  if (page === "openSource") {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: OPEN_SOURCE_PROJECTS.filter(project => project.license).map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "SoftwareSourceCode",
          name: project.name,
          codeRepository: project.url,
          ...(project.website && { url: project.website }),
          ...(project.mcpServers?.length && {
            hasPart: project.mcpServers.map(server => ({
              "@type": "SoftwareSourceCode",
              name: server.name,
              description: server.description,
              url: new URL(server.guide, origin).href,
              identifier: server.registryName,
              sameAs: registryUrl(server),
              ...(server.reading && { subjectOf: { "@type": "BlogPosting", url: server.reading.url, headline: server.reading.title } }),
            })),
          }),
          ...((project.documentation || project.reading || project.articles?.length) && {
            subjectOf: [
              ...(project.documentation ? [{ "@type": "TechArticle", url: project.documentation }] : []),
              ...(project.reading ? [{ "@type": "BlogPosting", url: project.reading.url, headline: project.reading.title }] : []),
              ...(project.articles ?? []).map(({ slug, title }) => ({
                "@type": "BlogPosting", url: `${origin}/blog/${slug}`, headline: title,
              })),
            ],
          }),
          ...(project.license === "Apache-2.0" && { license: "https://www.apache.org/licenses/LICENSE-2.0" }),
          ...(project.website && project.readmeReviewedOn && {
            review: {
              "@type": "Review",
              dateCreated: project.readmeReviewedOn,
              reviewBody: "README and license checked for the portfolio entry.",
            },
          }),
          description: project.description,
          author: { "@id": `${origin}/#person` },
        },
      })),
    });
  }

  return nodes;
}

const CONTEXT_BY_SLUG: readonly { includes: string; links: readonly ContextLink[] }[] = [
  {
    includes: "text-to-sql",
    links: [{ href: "/projects#enterprise-ai", label: "Enterprise AI project", note: "The article is illustrative and is not a client report." }],
  },
  {
    includes: "from-concept-to-commercialization",
    links: [{ href: "/projects#b2b-mobility", label: "TecleTaxi case study" }],
  },
];

const CONTEXT_BY_CATEGORY: Record<string, readonly ContextLink[]> = {
  "ai-engineering": [
    { href: "/projects#enterprise-ai", label: "Enterprise AI project" },
    { href: "/experience#telus", label: "Current role" },
  ],
  "software-solution-architecture": [
    { href: "/projects#gol-multi-cloud", label: "Multi-cloud case study" },
    { href: "/skills#multi-cloud", label: "Multi-cloud skills" },
  ],
  "engineering-leadership": [
    { href: "/experience", label: "Experience" },
    { href: "/recruiters", label: "For recruiters" },
  ],
  "technology-strategy": [
    { href: "/projects#b2b-mobility", label: "TecleTaxi case study" },
    { href: "/projects#saas-modernization", label: "SaaS modernization" },
  ],
  "career-reflections": [{ href: "/experience", label: "Experience" }],
};

export function professionalContextLinks(input: {
  categorySlug?: string | null;
  postSlug?: string | null;
}): ContextLink[] {
  const links: ContextLink[] = [];
  const slug = input.postSlug ?? "";

  for (const rule of CONTEXT_BY_SLUG) {
    if (slug.includes(rule.includes)) {
      links.push(...rule.links);
    }
  }

  const categoryLinks = input.categorySlug ? CONTEXT_BY_CATEGORY[input.categorySlug] : undefined;
  if (categoryLinks) {
    links.push(...categoryLinks);
  }

  if (links.length === 0) {
    links.push({ href: "/experience", label: "Experience" });
  }

  const seen = new Set<string>();
  return links.filter((link) => {
    if (seen.has(link.href)) {
      return false;
    }
    seen.add(link.href);
    return true;
  });
}

export const ANONYMOUS_DISCOVERY_QUERIES = [
  { id: "latam-ai-cloud-leadership", query: "engineering directors leaders LATAM enterprise AI cloud" },
  { id: "agentic-engineering-managers", query: "hands-on engineering managers agentic AI" },
  { id: "text-to-sql-architects", query: "AI solutions architects Text-to-SQL LATAM" },
  { id: "multi-cloud-leadership", query: "multi-cloud engineering leadership" },
  { id: "ai-cicd-leadership", query: "AI-assisted CI/CD leadership" },
  { id: "delivery-managers-latam", query: "technical program delivery managers AI platforms LATAM" },
  { id: "open-source-next", query: "open-source technical leaders Next.js TypeScript" },
] as const;

export function matchDiscoveryTerms(query: string, documentText: string): { terms: string[]; hits: string[]; misses: string[] } {
  const terms = [...new Set(query.toLowerCase().split(/[^a-z0-9.+-]+/).filter((term) => term.length > 2))];
  const haystack = documentText.toLowerCase();
  const hits = terms.filter((term) => haystack.includes(term));
  const misses = terms.filter((term) => !haystack.includes(term));
  return { terms, hits, misses };
}
