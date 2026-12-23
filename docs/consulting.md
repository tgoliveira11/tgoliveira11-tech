# Consulting launch and measurement

See the [editorial calendar, search operations and external authority plan](consulting-growth.md).

## Offer and discovery

Independent work is separate from recruitment. The 13 services across strategy, leadership and engineering live in
`src/modules/public/consulting.ts`. Keep the analytics path allowlist and the
catalog test in sync. Use public examples only. The application makes no
promise about availability dates, price, compliance or savings.

The canonical landing page is /consulting. Each detail page has a question,
approach, deliverables, related work and a first conversation prompt.
The JSON catalog at /services.json, the sitemap, profile resources and both
LLM discovery documents describe the same destinations. Machine-readable
links do not guarantee ranking or inclusion in an answer.

## Deployment order

1. Publish the personal site first. Confirm HTTP 200 and canonical URLs for
   the 14 pages, the JSON catalog, sitemap, robots and discovery files.
   Verify LinkedIn is the only consulting contact action.
2. Confirm the manual GA4 stream gate and settings projection. If telemetry
   is disabled or unavailable, record the gap. Never infer zero demand.
3. Only then publish the four independent README and showcase referrals.
   Use the service-specific destinations below. Confirm outbound links and
   keep technical setup instructions primary. A rollback removes the
   referrals before retiring a destination.
4. Inspect indexing in existing Google Search Console and Bing Webmaster
   Tools properties. Check actual fetch results before changing any firewall
   policy. Keep admin, API and auth restrictions intact. Do not use paid
   crawlers, recurring page probes, tracking pixels or new database tables.

| Project | Destination |
| --- | --- |
| PostForge | /consulting/ai-agent-integration |
| Outpost | /consulting/mcp-development |
| ZeroCost | /consulting/cloud-cost-optimization |
| SelahKeep | /consulting/security-and-privacy |

## Editorial queue

Use original diagrams, sanitized examples and reproducible measurements.
Link each article to one relevant service and one existing project.
These are briefs, not published posts.

| Working title | Evidence to prepare | Service |
| --- | --- | --- |
| How to turn a SaaS workflow into an MCP tool | Map one Outpost action from input to approved delivery | MCP development |
| Why a quiet serverless database keeps waking up | Compare access logs and compute transitions without triggering SQL | Cloud costs |
| Reducing database activity without serving stale content | Walk through PostForge publication, invalidation and withdrawal | Cloud costs |
| Building a privacy-first browser extension | Draw SelahKeep's extension, local companion and vault boundaries | Privacy |
| Where an agent should wait for approval | Trace a rejected and an accepted Publisher draft | Agent integration |
| Building a native SwiftUI client for sensitive data | Use synthetic LiqSense positions and a public product view | MVP development |
| What to review before scaling a SaaS architecture | Illustrate dependencies and rollback in a generic migration | Architecture |

## 30, 60 and 90 days

Use the first full UTC day after production verification. Run
`node scripts/consulting-review.mjs YYYY-MM-DD` with the actual start date
to compute deadlines. Add a second argument pointing to a private JSON file
outside Git with one aggregate row per completed day. The report is cumulative
and offline. No personal data, billing integration, scheduled job or SQL.

Example shape for a fully observed quiet day

```json
[{"date":"2027-01-01","visits":0,"evidenceClicks":0,"discussionClicks":0,"qualifiedLeads":0,"contracts":0,"searchImpressions":0,"searchClicks":0,"aiReferrals":0}]
```

Use distinct GA4 sessions touching a consulting page for visits, event counts
for clicks and sessions with a known AI referrer for AI referrals. Count
qualified inbound projects once when a real buyer, need and next step are
confirmed. Count signed engagements separately on their signing date.
Use Search Console impressions and clicks filtered to /consulting and
descendants. Review Bing separately to avoid combining incompatible counts.
Unknown days stay absent. A ratio is null when its denominator is zero.

| Day | Review | Decision |
| --- | --- | --- |
| 30 | Verify index coverage, telemetry and first landing queries. Compare Neon idle time and Vercel use with a similar pre-launch period. | Fix access and measurement gaps before interpreting results. |
| 60 | Compare service visits, proof clicks and contact intent by referral source. Check actual inquiries against each offer. | Revise one weak offer or publish the most relevant brief. |
| 90 | Review qualified inquiries, signed projects and lead quality alongside acquisition cost. | Retain, refine or retire each offer. Avoid ranking claims from small samples. |

For a repeatable qualitative check, try the same unsigned, unbranded question
about custom MCP integration, idle database costs or independent architecture
review in Google, Bing and available AI search interfaces. Record date, locale,
query, citations and destination. Treat this as a sample, never a ranking guarantee.
