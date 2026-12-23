import { CANONICAL_ORIGIN } from "./site-origin";

export const consultingIntro = "I take on selected freelance software projects and independent consulting engagements, from a technical review to a working integration.";
export { booking, consultingPaths } from "./consulting-paths";

export const services = [
  {
    slug: "mcp-development", title: "Custom MCP development",
    summary: "Give AI assistants access to specific actions in your product while keeping the rest of the account private.",
    question: "Which actions should an assistant be allowed to take?",
    approach: "Start with one task a customer already performs. I map its inputs, permissions and side effects, then build a Model Context Protocol server around the smallest useful operation. A local client can use stdio. A hosted service can use Streamable HTTP.",
    example: "SelahKeep Capture can save a selected response as a new note. It has no tool for reading, listing or editing the rest of the vault.",
    deliverables: ["A tool contract with examples and permission boundaries", "A working server with authentication and failure tests", "Setup instructions and a client compatibility checklist"],
    brief: "Which client do you use, and what is the first action it should support?",
    work: [["SelahKeep Capture", "/portfolio/selahkeep"], ["Four MCP servers", "/portfolio/category/mcp-servers"]],
  },
  {
    slug: "cloud-cost-optimization", title: "Cloud cost optimization",
    summary: "Find out why a quiet application keeps consuming compute and which changes can reduce the bill.",
    question: "Why does the database stay awake between visits?",
    approach: "I compare provider usage with request logs, scheduled jobs and cache misses. I separate reads that can use a published snapshot from operations that require current data. We agree on freshness limits and rollback conditions before making changes.",
    example: "For this site and PostForge, a shared reader catalog lets eligible public requests avoid SQL. Publishing and withdrawal still need a coordinated update so an old article cannot silently reappear.",
    deliverables: ["A cost baseline and a ranked list of avoidable requests", "A proposed cache and invalidation policy", "A before-and-after measurement plan covering freshness and cost"],
    brief: "Which usage metric changed, and what should happen when a record is updated or removed?",
    work: [["ZeroCost", "/portfolio/zerocost-mcp"], ["PostForge", "/portfolio/postforge"]],
  },
  {
    slug: "software-architecture", title: "Software architecture & technical advisory",
    summary: "Get an independent review before a migration, a scaling decision or a major platform investment.",
    question: "Which decision is hardest to reverse?",
    approach: "I review a representative user journey with the people who build and operate it. We map dependencies, evaluate alternatives against business constraints and identify a small experiment to resolve the biggest uncertainty.",
    example: "At GOL Airlines through CBYK, I coordinated architecture and technical delivery across concurrent workstreams. A shared view of dependencies helped teams sequence changes across cloud platforms.",
    deliverables: ["A current-state architecture and dependency map", "A decision record with trade-offs and risks", "A phased delivery plan with checkpoints and owners"],
    brief: "What decision is pending, who will implement it and when must it be made?",
    work: [["Multi-cloud delivery", "/projects/gol-multi-cloud"], ["SaaS modernization", "/projects/saas-modernization"]],
  },
  {
    slug: "ai-agent-integration", title: "AI agent integration",
    summary: "Connect agents to existing workflows with explicit approval steps and a clear recovery path.",
    question: "Where should automation stop for a human decision?",
    approach: "I trace a workflow from request to final state and define who may authorize each transition. We test rejected actions, retries and incomplete responses before connecting the agent to a real account.",
    example: "An agent can prepare a PostForge article and request a publication time. The default workflow leaves the publication decision with an administrator.",
    deliverables: ["A workflow map and approval policy", "An integration with a scoped service identity", "Evaluation scenarios and an operational handoff"],
    brief: "Which repetitive task would you delegate, and which decisions must stay with your team?",
    work: [["Publisher guide", "/mcp/postforge-publisher"], ["Outpost", "/portfolio/outpost"]],
  },
  {
    slug: "custom-software-development", title: "Custom software & MVP development",
    summary: "Turn a product idea into one complete workflow for the web, iPhone or a browser extension.",
    question: "What should a first user be able to finish?",
    approach: "I narrow the first release to a specific user outcome, define the API and build the shortest end-to-end path. We review the working flow together before committing to additional features.",
    example: "LiqSense brings read-only lending risk and liquidity monitoring to a native SwiftUI client. The browser integration for SelahKeep solves a different problem by moving a selected response into a private notebook.",
    deliverables: ["A scoped user journey and acceptance criteria", "A working prototype or production increment", "Tests, setup instructions and a prioritized backlog"],
    brief: "Who is the first user, what do they do today and what platform do they need?",
    work: [["LiqSense", "/products#liqsense"], ["SelahKeep", "/portfolio/selahkeep"]],
  },
  {
    slug: "security-and-privacy", title: "Security & privacy engineering",
    summary: "Design sign-in, account recovery and data access around the information your application actually needs.",
    question: "Who can access sensitive data after an account reset?",
    approach: "I trace where information is collected, decrypted and stored. We distinguish account authentication from access to protected content and test recovery, revocation and lost-device scenarios.",
    example: "SelahKeep separates access to the account from unlocking the notebook. A password reset alone cannot decrypt the notes.",
    deliverables: ["A data-flow diagram and threat model", "A scoped authentication or privacy implementation", "Recovery tests and documentation of remaining risks"],
    brief: "What information must remain private, even from the service operator?",
    work: [["Secure Auth", "/portfolio/secure-auth-starter"], ["Vault Core", "/portfolio/vault-core"]],
  },
] as const;

export type Service = typeof services[number];
export function serviceCatalog(origin = CANONICAL_ORIGIN) {
  return {
    "@context": "https://schema.org", "@type": "OfferCatalog", "@id": origin + "/consulting#services",
    name: "Independent engineering consulting", url: origin + "/consulting",
    description: consultingIntro,
    itemListElement: services.map(s => ({
      "@type": "Offer", url: origin + "/consulting/" + s.slug,
      itemOffered: {
        "@type": "Service", name: s.title, description: s.summary,
        url: origin + "/consulting/" + s.slug,
        provider: { "@type": "Person", "@id": origin + "/#person", name: "Thiago Goulart de Oliveira" },
        subjectOf: s.work.map(([name, path]) => ({ "@type": "WebPage", name, url: origin + path })),
      },
    })),
  };
}
