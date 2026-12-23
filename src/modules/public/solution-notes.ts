import type { OpenSourceProject } from "./open-source-portfolio";

export type Solution = {
  kind: "Product" | "Library" | "Tool" | "Application" | "MCP server";
  skill: string;
  maturity: "Live demo" | "Experimental" | "MVP" | "Published source" | "Operational";
  problem: string;
  decision: string;
  check: string;
  preview?: string;
  capturedOn?: string;
  highlights?: readonly { title: string; text: string }[];
  illustrationAlt?: string;
};

// Verification prompts are reproducible review steps, not claims about test coverage.
const notes: Record<string, Solution> = {
  "zerocost-mcp": {
    kind: "MCP server", skill: "Cloud", maturity: "Live demo",
    problem: "How far can a workload go on a free tier?",
    decision: "Expose the same quota estimates to agents and developers. Keep eligibility unknown when evidence is missing.",
    check: "Compare a workload with a published quota, then remove a required input. An estimate cannot establish an account balance.",
    preview: "ZeroCost workload calculator with provider and usage inputs",
  },
  postforge: {
    kind: "Product", skill: "Platforms", maturity: "Operational",
    problem: "How can an editorial team publish from Markdown and still control approval?",
    decision: "Keep publishing rules in the application so editors and MCP clients share one workflow.",
    check: "Compare the Markdown editor preview with a public article. The showcase demonstrates editing. Publishing needs a configured site and credentials.",
    preview: "PostForge publishing showcase with an illustrated printing press",
  },
  outpost: {
    kind: "Product", skill: "Platforms", maturity: "Operational",
    problem: "What happens when a transaction commits but a message fails?",
    decision: "Persist the message before dispatch. A standalone outbox shares the application database. A private server centralizes policy but needs separate operations.",
    check: "In a test project, retry the same enqueue key and inspect the ledger. A queue receipt does not confirm delivery. Server remains in pre-release.",
    preview: "Outpost overview of the path from queue to delivery",
  },
  selahkeep: {
    kind: "Product", skill: "Security", maturity: "Live demo",
    problem: "How can a private reflection become a plan you can follow?",
    decision: "SelahKeep encrypts notes, boards and attachments on the device. Signing in and unlocking the vault are separate steps.",
    highlights: [
      {
        title: "Revisit a reflection",
        text: "Start with a template, find past entries through tags and saved views, or mark a prayer as resolved and record what changed. Version history keeps earlier drafts available.",
      },
      {
        title: "Move between notes and tasks",
        text: "A family recipe can start as a memory and become a list of people to interview. Check off a task in the note and the board updates too. Changes also flow back from the board.",
      },
      {
        title: "Transcribe on the device",
        text: "Dictate a thought or transcribe an audio file locally. The transcription process keeps the recording and transcript off the server.",
      },
      {
        title: "Save a Codex reply with SelahKeep Capture MCP",
        text: "For automatic capture, SecureAuth manages the credential in macOS Keychain. A local Native Messaging notification triggers import into an open vault without polling the database. If the vault is locked, import waits until you unlock it. Use Check inbox if a notification is missed.",
      },
    ],
    check: "In the public demo, open Checklist, check an item and switch to Board to see where it moved. The example resets without saving any data. It demonstrates synchronization only.",
    preview: "SelahKeep demo with a family journal entry and tabs for its checklist and board",
    capturedOn: "December 23, 2026",
  },
  "secure-auth-starter": {
    illustrationAlt: "A key inside a shield represents account authentication.",
    kind: "Library", skill: "Security", maturity: "Experimental",
    problem: "How can multiple applications share account flows?",
    decision: "Separate the PostgreSQL-backed authentication package from its example consumer.",
    check: "Compare sign-in and sign-out in the sample consumer. Each deployment needs its own session configuration.",
  },
  "vault-core": {
    illustrationAlt: "A vault door with a central locking wheel.",
    kind: "Library", skill: "Security", maturity: "Published source",
    problem: "How can vault applications reuse recovery logic without coupling it to a UI?",
    decision: "Keep key envelopes independent of the optional React session helpers.",
    check: "Review the recovery examples with disposable data. The integrating application owns storage and session policy.",
  },
  "professional-site": {
    illustrationAlt: "A portfolio page with a portrait beside the introduction.",
    kind: "Application", skill: "Platforms", maturity: "Operational",
    problem: "How can readers and automated clients discover the same professional evidence?",
    decision: "Generate the public profile and rendered pages from shared data.",
    check: "Compare the public profile with the catalogue. Private work can only be summarized.",
  },
  "workforce-management": {
    illustrationAlt: "An attendance calendar with a checked shift.",
    kind: "Application", skill: "Architecture", maturity: "MVP",
    problem: "How can identity and attendance evolve independently?",
    decision: "Use a GraphQL gateway over services with separate databases.",
    check: "Follow an attendance request across service boundaries. The sample introduces multiple deployment units.",
  },
  cashflow: {
    illustrationAlt: "Daily balances shown as a bar chart with a trend line.",
    kind: "Application", skill: "Architecture", maturity: "Published source",
    problem: "How can daily balances be traced to individual transactions?",
    decision: "Combine MVC and REST with Entity Framework Core persistence.",
    check: "Compare sample debits and credits with a daily report. The example does not cover every reconciliation policy.",
  },
  "aef-scope-verifier": {
    illustrationAlt: "A Git branch enters a checked change boundary.",
    kind: "Tool", skill: "Delivery", maturity: "Experimental",
    problem: "How can a reviewer check the scope of a Git change?",
    decision: "Compare committed evidence with independently supplied trust pins.",
    check: "Repeat the documented Python examples. Confidence depends on how the reference pins were obtained.",
  },
  "wallet-address-import": {
    illustrationAlt: "Two wallet address sources converge for review.",
    kind: "Library", skill: "Security", maturity: "Published source",
    problem: "How can a browser import addresses without requesting signing rights?",
    decision: "Use read-only discovery and address validation across supported networks.",
    check: "Try the documented samples with test addresses. Address discovery does not prove ownership.",
  },
  "horizontal-carousel": {
    illustrationAlt: "A highlighted slide between two navigation arrows.",
    kind: "Library", skill: "Interface design", maturity: "Published source",
    problem: "How can one React component serve both pointer and button navigation?",
    decision: "Expose arrows and drag gestures in a reusable horizontal layout.",
    check: "Compare button and drag navigation at narrow widths. Host styles affect card sizing.",
  },
  netscanner: {
    illustrationAlt: "A radar sweep highlights devices on a local network.",
    kind: "Tool", skill: "Architecture", maturity: "Published source",
    problem: "How can administrators recognize devices on a local network?",
    decision: "Combine inventory and classification in a live dashboard.",
    check: "Review the documented dashboard examples. Device visibility depends on the authorized environment.",
  },
};

export function solution(project: OpenSourceProject): Solution {
  return notes[project.id];
}
