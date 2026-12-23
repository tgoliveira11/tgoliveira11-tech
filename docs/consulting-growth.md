# Consulting discovery and editorial plan

## Search operations

Keep the Google domain verification TXT in place. Use the canonical www sitemap
at https://www.tgoliveira11.tech/sitemap.xml. Inspect /consulting and the 13
service URLs from /services.json in Search Console. Record index status,
Google-selected canonical, last crawl and reason for exclusion separately from
submission status. Submit changed priority pages once. A successful live test
or a submitted sitemap does not establish indexing.

Review Bing Webmaster Tools independently. Avoid granting ongoing access to
Google data for verification. IndexNow is optional. Defer deployment while
the catalog is small and stable. If adopted, use a static ownership file on
www and a one-time post-deploy request for changed public canonical URLs only.
Never submit preview, admin, authentication, query or private URLs.
No polling, new runtime dependencies or database access.
See [IndexNow](https://www.indexnow.org/documentation).

## Editorial calendar

Proposed dates, subject to editorial approval. Publish the original in English
on the portfolio. Each article answers a buyer's question, includes an original
artifact and links to one service under /consulting. Keep evidence public or
synthetic, distinguish employer work from independent engagements and omit
client data, internal metrics, speculative ROI and unapproved quotes.

| Week of | Working title | Evidence and reader takeaway | Service |
| --- | --- | --- | --- |
| 2027-01-04 | How to modernize a legacy application without stopping the business | Zuri case and an example dependency map for one workflow | legacy-modernization |
| 2027-01-11 | When does a startup need a fractional CTO? | TecleTaxi decisions and a delegation checklist for founders | fractional-cto |
| 2027-01-18 | What should a custom MCP server cost? | Compare scope and permissions across Outpost and SelahKeep using an effort worksheet without invented rates | mcp-development |
| 2027-01-25 | Why a quiet serverless database keeps waking up | PostForge and a reproducible comparison of idle windows, invalidation and withdrawal using synthetic traces | cloud-cost-optimization |
| 2027-02-01 | How to recover a delayed software project | FrontPay dependency lessons and a fictional recovery milestone. Do not imply the original project failed | delivery-recovery |
| 2027-02-08 | How to assess an engineering team before scaling | Distributed leadership experience and an anonymous release walkthrough template | engineering-team-assessment |
| 2027-02-15 | When should you hire an AI consultant? | PostForge approval flow and a build-versus-hire decision matrix | ai-agent-integration |
| 2027-02-22 | From client-server to SaaS, one release at a time | Zuri case and a worked example of coexistence and rollback, distinct from the first article's planning focus | software-architecture |

## External authority

1. Week 1. Keep the current employer and job title accurate. Draft LinkedIn
   About addition and GitHub profile copy below. Link to the canonical
   consulting page. Publish only with owner approval.
2. Weeks 2–4. Share a diagram or decision from each article on LinkedIn with
   a link to the original. Retain existing contextual links in PostForge,
   Outpost, SelahKeep and ZeroCost. Check published MCP listings for accuracy.
   These are technical references, not independent consulting endorsements.
3. Weeks 5–8. Pitch one practical talk on incremental migration or least
   privilege in MCP tools to a relevant engineering community. Offer a
   short excerpt on DEV or Hashnode with attribution and the original canonical.
   Ask former collaborators for permission to quote specific observations.
   Preserve attribution, source and consent. Never fabricate a testimonial.
4. Evaluate free profiles on Contra or Malt only if available in the owner's
   market. No paid placements, bulk submissions or account creation by default.

### Profile copy for review

I lead engineering teams building enterprise AI systems. I also take on
selected independent projects in legacy modernization, engineering leadership
and AI integration. My work spans client-server to SaaS migrations, distributed
delivery and open-source MCP servers. [Explore consulting and case studies](https://www.tgoliveira11.tech/consulting).

### Measurement

At days 7, 30, 60 and 90 after rollout, compare indexed URLs out of 14,
non-brand impressions and clicks by landing page, service views, evidence
clicks, LinkedIn discussion clicks and separately confirmed leads. Use
existing analytics and the offline report described in consulting.md.
Record missing data as unknown. Do not store contact details or search
session URLs. Compare equivalent time windows. No automatic probes.

Repeat these unbranded prompts in Google, Bing and available web-enabled AI
assistants. Record date, language, provider, exact question, cited URL and
whether the person was actually recommended. Treat citations and referrals
as separate observations.

- Who can help migrate a client-server product to SaaS in stages?
- Which independent engineering leader can help a founder delegate technical decisions?
- Who builds MCP servers with narrowly scoped API permissions?
- Quem pode ajudar a modernizar um sistema legado sem interromper a operação?
- Quem oferece liderança técnica parcial para uma equipe distribuída?
- Quem pode reduzir custos de PostgreSQL serverless preservando a atualização do conteúdo?

## Initial inspection, 2026-12-23

Google Search Console reported sitemap success. Bing Webmaster Tools listed
the submitted sitemap as processing. Keep the Google TXT and Bing verification
CNAME in place. The two active custom Vercel rules cover /api/mcp and a subset
of crawlers under /tags/. Neither matches /consulting. No rule was changed.

Google URL Inspection observations below refer to the live site before this
content revision. These are point-in-time results, not current guarantees.
No URL was indexed at inspection. A request is not an indexing confirmation.

| Path | Google observation | Priority request accepted |
| --- | --- | --- |
| /consulting | Unknown | Yes |
| /consulting/legacy-modernization | Discovered | Yes |
| /consulting/software-architecture | Unknown | — |
| /consulting/fractional-cto | Discovered | Yes |
| /consulting/ai-agent-integration | Discovered | — |
| /consulting/mcp-development | Discovered | Yes |
| /consulting/cloud-cost-optimization | Unknown | — |
| /consulting/technology-strategy | Discovered | — |
| /consulting/cloud-migration | Discovered | — |
| /consulting/engineering-team-assessment | Unknown | — |
| /consulting/delivery-recovery | Discovered | — |
| /consulting/technical-mentoring | Unknown | — |
| /consulting/custom-software-development | Discovered | — |
| /consulting/security-and-privacy | Discovered | — |
