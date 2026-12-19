# Public GitHub portfolio

The English copy and source links for `/open-source` live in
`src/modules/public/open-source-portfolio.ts`. The site builds from that curated
data and does not depend on live GitHub access at runtime.

## Adding an MCP server

Add a project to the `mcp-servers` group in display order. Use the GitHub
repository name for `repository` and the canonical project URL for `website`
(include the trailing slash for a bare origin). Supply `documentation`,
`interfaces`, `topic` and `articles` where available. Each article needs its
published slug and English title. Update both when a post is renamed.

The portfolio, project structured data and related article panels use this
entry. The homepage shows entries with `featured: true` in portfolio order.
PostForge includes a `publisher` object so its MCP appears alongside standalone
servers while the profile and structured data count the repository once. With no selection the section is omitted.
Check the links in both directions and verify `/open-source#mcp-servers`
at narrow and wide widths. See [analytics events](analytics-events.md).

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
- [Codequeen commits](https://github.com/monemarcal/codequeen/commits/main/?author=tgoliveira11)
  are attributable to the account on the default branch. The publicly visible
  changes are small site-maintenance edits, so they are recorded here rather
  than featured as portfolio work.
