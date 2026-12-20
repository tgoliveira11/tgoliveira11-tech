# Public GitHub portfolio

The English copy and source links for `/open-source` live in
`src/modules/public/open-source-portfolio.ts`. The site builds from that curated
data and does not depend on live GitHub access at runtime.

## Card artwork

Every Open Source card needs a distinct local image and useful alternative text. Use a real WebP capture with a preview description or provide illustrationAlt and an original 480 × 300 SVG under public/portfolio named after the project ID. Use separate illustrations for MCP entries sharing a platform card and for external contributions. Keep illustrations static and free of external dependencies.

## Adding an MCP server

Keep one project per repository in the curated list. Use the `mcp-servers`
group for a standalone MCP project and keep platforms in their existing group.
Add one entry per server to the project's `mcpServers` array. Include its
registry name, transport, guide URL and label, description and operating policy.
An optional `reading` link points to an external technical article. Use
`articles` for local slugs that should also display a related project panel.

The homepage shows every featured project in list order. The portfolio
renders a card per server and links directly to the official registry's
latest JSON record. The public profile and JSON-LD group servers by
repository. Both AI discovery files expose guides and registry links.

Run `npm run portfolio:registry` during each portfolio review. The command
checks for unique registry names, active latest entries, matching repositories
and the advertised transports. Investigate a failure before changing a link.
Registry access is separate from page rendering, builds and offline tests.
The local Outpost package uses stdio. Its host must request human approval
for each send. The registry entry for PostForge describes its showcase
installation, whose credentials are independent from this site's guide.

## Portfolio navigation

Use native links for the homepage and related article links to the portfolio
section. This keeps the fragment independent of any cached client route.
To check issue #59 at 390 and 1280 CSS pixels, follow View all projects,
open the ZeroCost article and immediately follow View all projects again.
Repeat after letting links prefetch. Verify one `#mcp-servers` fragment,
the heading below the sticky header, Back to the article and Forward to
the same heading. The original intermittent duplication was not reproduced
in the four baseline runs. Its exact cause is unconfirmed.

## Selection

Keep work that demonstrates a distinct capability through a documented,
substantive implementation. Prefer projects used by this site, reusable packages,
and projects with reproducible examples or substantial architecture. Record
the repository license from public evidence. Projects without an identified
license may illustrate architecture and must be labeled as public source.
Keep maturity statements proportional to the evidence. Exclude unmodified
forks, domain parking pages, tests in isolation, and exercises that duplicate
a stronger example.

For external work, link directly to the public PR, review, issue, or upstream
commit. Verify the account attribution, public license, actual contribution,
and status. A substantive proposal may be shown while open if plainly labeled.
Closed unmerged proposals and small edits belong in review notes unless they
independently demonstrate meaningful work. Keep external projects out of the
owned project list and its ownership metadata.

## Before production publishing

1. Before any merge that triggers production, direct deploy, or dashboard
   redeploy, ask the read-only `open-source-curator` agent to compare the public
   repository inventory and external contribution candidates with the portfolio.
2. The GitHub Actions candidate scan is advisory. Read its summary or run
   `bash scripts/open-source-candidates.sh` on demand with authenticated GitHub
   access and `jq`. If the custom agent is unavailable, perform the same review
   manually with the scan and inspect source links. An unavailable search is
   reported as incomplete. GitHub search can omit unindexed activity and work
   under another identity.
3. The coordinator reviews the results and updates the portfolio in the
   authorized release scope. Review and validate any changes before publication.
   For a dashboard redeploy, perform the review before pressing Redeploy. The
   dashboard does not invoke a local custom agent.
4. Record candidates that were examined but are not featured so future reviews
   can focus on changed status or material new evidence.

## Review on 2026-12-11

Reviewed 24 public repositories and selected the 12 projects listed on the
page. RouteOverlay remains a feasibility experiment. Time-Off Microservice is a
take-home exercise. The selected projects already cover the corresponding
portfolio areas with stronger evidence of reuse or implementation scope.

External GitHub results reviewed:

- [Beautiful Jekyll PR #1149](https://github.com/daattali/beautiful-jekyll/pull/1149)
  and [GitHub gitignore PR #4042](https://github.com/github/gitignore/pull/4042)
  were authored by the account and closed without merge.
- [CodeQueen synchronization](https://github.com/monemarcal/codequeen/commit/2e73c59a0754f21f142627d86621829775669bc8) is an accepted contribution to the MIT project on its default branch. Exclude the mirror from the ownership list.

## Collection and evidence rules

Use the same repository ID for the catalog, technical note, sitemap and event attribution.
Maintain the evidence in `src/modules/public/solution-notes.ts` alongside the curated entries.
Products can also appear in Open Source if the license is verified. Keep unlicensed public
code in the full catalog and label its limits. Keep third-party contributions separate and
link to accepted work. A working public demo supports a demo claim only. Recheck license,
screenshots, documentation and status before changing maturity. Remove private identifiers
and credentials from screenshots. Never query GitHub in the visitor request path.
