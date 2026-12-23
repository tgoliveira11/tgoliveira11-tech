import { POSTFORGE_SITE_URL } from "./postforge-meta";

export const PUBLIC_PROJECT_GROUPS = {
  "mcp-servers": "MCP Servers",
  foundations: "Platforms and libraries",
  applications: "Applications and architecture samples",
  tools: "Developer tools and components",
} as const;

export type ProjectGroup = keyof typeof PUBLIC_PROJECT_GROUPS;
export const groupPath = (group: ProjectGroup) => "/portfolio/category/" + group;
export const projectGroups = Object.keys(PUBLIC_PROJECT_GROUPS) as ProjectGroup[];
export const categoryPaths = projectGroups.map(groupPath);
export const projectNavigation = [
  { href: "/portfolio", label: "Overview" },
  { href: groupPath("mcp-servers"), label: "MCP Servers" },
  { href: "/products", label: "Products" },
  { href: "/open-source", label: "Open Source" },
];

type Reading = { title: string; url: string };

export type CardIllustration = { file: string; alt: string };

export type McpServer = {
  illustration?: CardIllustration;
  name: string;
  registryName?: string;
  status?: string;
  problem?: string;
  reference?: { label: string; url: string; scan?: { grade: string; version: string } };
  transport: "Streamable HTTP" | "Local stdio";
  guide: string;
  guideLabel: string;
  description: string;
  policy: string;
  reading?: Reading;
};

export function registryUrl(server: McpServer) {
  if (!server.registryName) return undefined;
  return `https://registry.modelcontextprotocol.io/v0.1/servers/${encodeURIComponent(server.registryName)}/versions/latest`;
}

export type OpenSourceProject = {
  id: string;
  name: string;
  url: string;
  featured?: boolean;
  mcpServers?: readonly McpServer[];
  reading?: Reading;
  topic?: string;
  website?: string;
  demoFragment?: string;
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

const outpost = "https://outpost.tgoliveira11.tech";
const zeroGuide = "https://github.com/tgoliveira11/zerocost-mcp/blob/main/docs/USAGE.md";
const zeroDescription = "Compare cloud free tiers and estimate how much of a published quota your workload might use.";
const zeroPolicy = "ZeroCost reports unknown eligibility when the available evidence is incomplete. Actual account balances and charges can differ.";

const projects = [
  {
    id: "zerocost-mcp", name: "ZeroCost MCP", repository: "zerocost-mcp",
    group: "mcp-servers", license: "Apache-2.0", evidenceId: "ev-repo-zerocost-mcp",
    featured: true,
    topic: "Cloud architecture",
    website: "https://zerocost.tgoliveira11.tech/",
    documentation: zeroGuide,
    mcpServers: [{
      name: "ZeroCost MCP", registryName: "io.github.tgoliveira11/zerocost-mcp",
      reference: { label: "Glama", url: "https://glama.ai/mcp/servers/tgoliveira11/zerocost-mcp" },
      transport: "Streamable HTTP", guide: zeroGuide, guideLabel: "Documentation",
      description: zeroDescription, policy: zeroPolicy,
    }],
    interfaces: ["MCP", "REST", "CLI"],
    articles: [{
      slug: "why-zerocost-mcp-returns-63-and-still-says-unknown",
      title: "Why ZeroCost MCP Returns 63 and Still Says Unknown",
    }],
    readmeReviewedOn: "2026-12-18",
    description: zeroDescription,
    usage: zeroPolicy,
  },
  {
    id: "postforge", name: "PostForge", repository: "postforge",
    group: "foundations", license: "MIT", evidenceId: "ev-repo-postforge",
    featured: true,
    topic: "Publishing platform",
    website: POSTFORGE_SITE_URL,
    readmeReviewedOn: "2026-12-18",
    description: "I built this site with PostForge. Try its Markdown editor and explore how articles move from draft to publication.",
    mcpServers: [{
      registryName: "io.github.tgoliveira11/postforge",
      reference: { label: "GatherHQ", url: "https://www.gatherhq.com/a2aresearch/tools/content/tgoliveira11-postforge" },
      transport: "Streamable HTTP", guideLabel: "Publisher MCP guide",
      name: "PostForge Publisher MCP",
      illustration: { file: "postforge-publisher", alt: "A pencil revises a manuscript before publication." },
      guide: "/mcp/postforge-publisher",
      description: "Draft and revise Markdown articles, upload images, and choose categories and tags from an MCP client.",
      policy: "Request immediate or scheduled publication. An administrator approves requests by default.",
    }],
    usage: "A Next.js template with search, authentication and editorial review.",
  },
  {
    id: "outpost", name: "Outpost", repository: "outpost",
    group: "foundations", license: "MIT", evidenceId: "ev-repo-outpost",
    featured: true,
    topic: "Transactional mail · TypeScript",
    website: outpost + "/",
    documentation: outpost + "/start",
    readmeReviewedOn: "2026-12-19",
    description: "Queue transactional mail alongside your business data in PostgreSQL and trace each message from submission to delivery.",
    usage: "Run Outpost Standalone in a Node.js application or share a private Outpost Server (pre-release) across applications.",
    reading: { title: "Choosing an Outpost deployment", url: outpost + "/blog/choosing-an-outpost-deployment" },
    mcpServers: [{
      illustration: { file: "outpost-server", alt: "An envelope with a delivery check mark." },
      name: "Outpost MCP", registryName: "io.github.tgoliveira11/outpost-mcp",
      reference: { label: "mcprush", url: "https://mcprush.com/thiago-goulart-de-oliveira/outpost-mcp", scan: { grade: "A", version: "1.0.0" } },
      transport: "Local stdio", guide: outpost + "/agents", guideLabel: "MCP guide",
      description: "Queue transactional mail for a verified project owner through a restricted Outpost Server project.",
      policy: "Configure the host to require human approval for each send and keep credentials out of prompts.",
      reading: { title: "How a local agent queues mail with approval", url: outpost + "/blog/local-agent-mail" },
    }],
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
    website: "https://www.selahkeep.com/", demoFragment: "#notebook", readmeReviewedOn: "2026-12-23",
    group: "applications", license: null, evidenceId: "ev-repo-selahkeep",
    mcpServers: [{
      name: "SelahKeep Capture MCP", transport: "Local stdio", status: "Published",
      registryName: "io.github.tgoliveira11/selahkeep-capture-mcp",
      reference: { label: "npm package", url: "https://www.npmjs.com/package/@tgoliveira/selahkeep-capture-mcp" },
      guide: "https://www.selahkeep.com/capture-privacy", guideLabel: "Capture privacy",
      problem: "How can I keep a useful Codex answer without sharing my notebook?",
      description: "Save a Codex response you choose as a new vault note. The assistant cannot list, read or edit existing notes through this tool.",
      policy: "The local server exposes one tool, selahkeep_save_response. It requires Node.js 24 or later, macOS, Brave, the SelahKeep Capture extension, its native companion and a configured account. Review each capture manually or opt into an encrypted inbox. In automatic mode, your Mac encrypts the response before upload, even when the vault is locked.",
    }],
    description: "Keep prayers, journal entries and family memories in a private notebook. Turn a note into a checklist and track the same tasks on a synced Kanban board.",
    usage: "Unlock the vault on a new device with a vault password, recovery phrase or registered vault passkey. Resetting the account password alone cannot restore access to the notes.",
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
  documentation: ("documentation" in project && project.documentation) || `${github}/${repository}/blob/${repository === "CashFlow" ? "master" : "main"}/README.md`,
  role: "owner",
  liveMetadataChecked: true,
  readmeReviewedOn: project.readmeReviewedOn ?? reviewedOn,
}));

export const MCP_SERVERS = OPEN_SOURCE_PROJECTS.flatMap(project =>
  (project.mcpServers ?? []).map(server => ({ project, server }))
);

type ExternalContribution = {
  illustration: CardIllustration;
  url: string;
  repository: string;
  title: string;
  status: "merged" | "accepted" | "open";
  description: string;
};

export const EXTERNAL_OPEN_SOURCE_CONTRIBUTIONS: readonly ExternalContribution[] = [{
  url: "https://github.com/monemarcal/codequeen/commit/2e73c59a0754f21f142627d86621829775669bc8",
  repository: "monemarcal/codequeen",
  title: "CodeQueen repository synchronization",
  illustration: { file: "codequeen", alt: "Two repositories exchanging updates." },
  status: "accepted",
  description: "I contributed Python and GitHub Actions workflows to synchronize branches, tags and linked records between CodeQueen repositories.",
}];
