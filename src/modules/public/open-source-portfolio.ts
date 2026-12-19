import { POSTFORGE_SITE_URL } from "./postforge-meta";

export const PUBLIC_PROJECT_GROUPS = {
  "mcp-servers": "MCP Servers",
  foundations: "Platforms and libraries",
  applications: "Applications and architecture samples",
  tools: "Developer tools and components",
} as const;

type ProjectGroup = keyof typeof PUBLIC_PROJECT_GROUPS;

export type OpenSourceProject = {
  id: string;
  name: string;
  url: string;
  featured?: boolean;
  publisher?: { name: string; guide: string; description: string; policy: string };
  topic?: string;
  website?: string;
  documentation?: string;
  interfaces?: readonly string[];
  articles?: readonly { slug: string; title: string }[];
  role: "owner";
  group: ProjectGroup;
  license: string | null;
  description: string;
  usage: string;
  evidenceId: string;
  liveMetadataChecked: boolean;
  readmeReviewedOn: string;
};

const github = "https://github.com/tgoliveira11";
const reviewedOn = "2026-12-11";

const projects = [
  {
    id: "zerocost-mcp", name: "ZeroCost MCP", repository: "zerocost-mcp",
    group: "mcp-servers", license: "Apache-2.0", evidenceId: "ev-repo-zerocost-mcp",
    featured: true,
    topic: "Cloud architecture",
    website: "https://zerocost.tgoliveira11.tech/",
    documentation: "https://github.com/tgoliveira11/zerocost-mcp/blob/main/docs/USAGE.md",
    interfaces: ["MCP", "REST", "CLI"],
    articles: [{
      slug: "why-zerocost-mcp-returns-63-and-still-says-unknown",
      title: "Why ZeroCost MCP Returns 63 and Still Says Unknown",
    }],
    readmeReviewedOn: "2026-12-18",
    description: "Compare cloud free tiers and estimate how much of a published quota your workload might use.",
    usage: "ZeroCost reports unknown eligibility when the available evidence is incomplete. Actual account balances and charges can differ.",
  },
  {
    id: "postforge", name: "PostForge", repository: "postforge",
    group: "foundations", license: "MIT", evidenceId: "ev-repo-postforge",
    featured: true,
    topic: "Publishing platform",
    website: POSTFORGE_SITE_URL,
    readmeReviewedOn: "2026-12-18",
    description: "I built this site with PostForge. Try its Markdown editor and explore how articles move from draft to publication.",
    publisher: {
      name: "PostForge Publisher MCP",
      guide: "/mcp/postforge-publisher",
      description: "Draft and revise Markdown articles, upload images, and choose categories and tags from an MCP client.",
      policy: "Request immediate or scheduled publication. An administrator approves requests by default.",
    },
    usage: "A Next.js template with search, authentication and editorial review.",
  },
  {
    id: "outpost", name: "Outpost", repository: "outpost",
    group: "foundations", license: "MIT", evidenceId: "ev-repo-outpost",
    description: "Transactional messaging outbox for Next.js with durable storage, idempotent enqueueing, pluggable delivery providers, and lifecycle tracking.",
    usage: "Used by this site's application stack.",
  },
  {
    id: "secure-auth-starter", name: "secure-auth", repository: "next-secure-auth-starter",
    group: "foundations", license: "MIT", evidenceId: "ev-repo-secure-auth",
    description: "Experimental secure-auth monorepo for Next.js and PostgreSQL, with a reusable account and authentication package and a reference consumer-demo.",
    usage: "This site uses a local build of the package. The upstream project describes its maturity as experimental.",
  },
  {
    id: "vault-core", name: "vault-core", repository: "vault-core",
    group: "foundations", license: "MIT", evidenceId: "ev-repo-vault-core",
    description: "Framework-independent vault cryptography primitives with password and recovery envelopes, passkey support, and optional React session helpers.",
    usage: "Reusable library extracted from an application codebase.",
  },
  {
    id: "professional-site", name: "tgoliveira11-tech", repository: "tgoliveira11-tech",
    group: "applications", license: "MIT", evidenceId: "ev-repo-site",
    description: "The Next.js application behind this site, combining technical publishing, professional case studies, and structured public profile data.",
    usage: "Live application built on PostForge.",
  },
  {
    id: "selahkeep", name: "SelahKeep", repository: "selahkeep",
    group: "applications", license: null, evidenceId: "ev-repo-selahkeep",
    description: "Encrypted notes and letters vault MVP exploring client-side encryption, passkeys, and recovery codes.",
    usage: "Public implementation of a privacy-focused product prototype.",
  },
  {
    id: "workforce-management", name: "Workforce Management System", repository: "wms",
    group: "applications", license: null, evidenceId: "ev-repo-wms",
    description: "Runnable workforce management MVP with a React frontend and a GraphQL gateway connecting identity, organization, and attendance services.",
    usage: "Architecture sample with separate PostgreSQL databases for the three services.",
  },
  {
    id: "cashflow", name: "CashFlow", repository: "CashFlow",
    group: "applications", license: "AGPL-3.0", evidenceId: "ev-repo-cashflow",
    description: "ASP.NET Core application for recording debits and credits and generating daily cash flow reports.",
    usage: "Documented .NET architecture sample with MVC, REST, Entity Framework Core, and unit tests.",
  },
  {
    id: "aef-scope-verifier", name: "AEF Scope Verifier", repository: "aef-scope-verifier",
    group: "tools", license: "MIT", evidenceId: "ev-repo-aef",
    description: "Experimental Git scope checker that captures change evidence and verifies committed diffs against independently supplied integrity pins.",
    usage: "Python and Git research prototype with repeatable demonstrations.",
  },
  {
    id: "wallet-address-import", name: "Wallet Address Import", repository: "wallet-address-import",
    group: "tools", license: "MIT", evidenceId: "ev-repo-wallet-address-import",
    description: "Reusable browser library for read-only discovery and review of EVM and Solana wallet addresses.",
    usage: "Packages the account import flow for reuse across applications.",
  },
  {
    id: "horizontal-carousel", name: "Horizontal Carousel", repository: "horizontal-carousel",
    group: "tools", license: "MIT", evidenceId: "ev-repo-horizontal-carousel",
    description: "Reusable React carousel with arrow navigation and pointer dragging.",
    usage: "Component extracted from an application and documented for reuse.",
  },
  {
    id: "netscanner", name: "NetScanner", repository: "netscanner",
    group: "tools", license: "MIT", evidenceId: "ev-repo-netscanner",
    description: "Local-network device inventory and classification tool with a live dashboard.",
    usage: "Networking and observability project for networks the operator administers.",
  },
] satisfies readonly (Omit<OpenSourceProject, "url" | "role" | "liveMetadataChecked" | "readmeReviewedOn"> & { repository: string; readmeReviewedOn?: string })[];


export const OPEN_SOURCE_PROJECTS: readonly OpenSourceProject[] = projects.map(({ repository, ...project }) => ({
  ...project,
  url: `${github}/${repository}`,
  role: "owner",
  liveMetadataChecked: true,
  readmeReviewedOn: project.readmeReviewedOn ?? reviewedOn,
}));

type ExternalContribution = {
  url: string;
  repository: string;
  title: string;
  status: "merged" | "accepted" | "open";
  description: string;
};

export const EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS: readonly ExternalContribution[] = [];
