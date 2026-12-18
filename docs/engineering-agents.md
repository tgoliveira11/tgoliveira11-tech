# Engineering agents

This project uses the Outpost workflow of bounded assignments, independent verification, and integration by the primary agent. Project agents are available from [.codex/agents](../.codex/agents/) in Codex and [.cursor/agents](../.cursor/agents/) in Grok Build and compatible Cursor clients. Keep the role names and responsibilities aligned when editing the two sets of definitions. They use the parent model by default.

| Agent | Responsibility | Tracked file access |
| --- | --- | --- |
| `public-web` | Public pages, navigation, responsive design, accessibility | Assigned UI paths |
| `site-platform` | Admin and editorial workflows, persistence, authentication, storage, email | Assigned application and integration paths |
| `discoverability` | SEO, professional profile endpoints, GA4 instrumentation and read-only analytics inspection | Assigned metadata or analytics paths when implementing |
| `security-reviewer` | Defensive review of authentication, privacy, dependencies, and data exposure | Read only |
| `ux-reviewer` | Independent review of public site hierarchy, navigation, and visitor journeys on desktop and mobile | Read only |
| `open-source-curator` | Verify owned public projects and external contributions before site publication | Read only |
| `quality-engineer` | Acceptance checks, local smoke tests, and regression analysis | Read only |
| `technical-reviewer` | Final review of the integrated diff, architecture tradeoffs, and evidence | Read only |

Read-only role instructions apply in both clients. Grok Build also sets the read-only flag for security, UX, and technical review. The quality engineer can create disposable build and test artifacts. Codex permissions are inherited from the parent session. Use a read-only parent session if write prevention must be enforced there.

## Assign and verify

1. The primary agent identifies the affected routes or workflows, success criteria, and required evidence. For independent changes, give each agent only the files it owns. If two roles need the same file, designate one writer and have the second review the affected part.
2. Run checks for the affected surfaces. Use `npm run validate` for code changes. For public profile changes, run `npm run smoke:professional` against a local preview. Use local or disposable data for migrations, browser checks, and integration tests.
3. Ask the appropriate reviewer to check the integrated diff. Each agent returns files changed, commands with their results, findings, and unverified items. The primary agent resolves findings and handles GitHub or production actions only where the user authorized them.

Subagents work within the repository workflow in [AGENTS.md](../AGENTS.md). Changes to production data, GA4 or Vercel settings, commits, pushes, PRs, and releases stay with the primary agent under the corresponding authorization.

## PostForge Publisher MCP

Use the [article authoring skill](../.agents/skills/postforge-article/SKILL.md) for client tasks. The existing platform and integration roles cover editor and transport changes. Use independent security and quality review for changes to scopes, approval, storage or visibility. No additional permanent agent role is needed. See the [operator guide and tool reference](article-mcp.md).
