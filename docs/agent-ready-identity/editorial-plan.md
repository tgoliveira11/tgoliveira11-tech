# Editorial plan

These are unpublished review items. They are not posts, and they are not proof of client work. Publish only after editorial review. Hypothetical sections must stay labeled.

| # | Working title | Target query | Evidence to link | Acceptance |
|---|----------------|--------------|------------------|------------|
| 1 | Production agentic systems: what leadership can actually own | production agentic AI leadership | TELUS role, `/projects#enterprise-ai` | States organization scope. No client metrics. |
| 2 | Engineering management for a distributed AI organization | engineering management distributed teams | Current 20-person scope, `/experience#telus` | Uses 16 India and 4 US as organization scope. |
| 3 | Coding agents in a delivery system | AI-assisted engineering leadership | TELUS bullet on AI-assisted engineering | Does not name an unapproved agent framework as a résumé fact. |
| 4 | AI governance as an operating constraint | AI governance engineering leadership | Standards for security and reliability in the current role | No certification claim, including SOC 2. |
| 5 | Where AI helps delivery, and where it does not | AI-assisted CI/CD leadership | GitHub Actions and CI/CD standards | No productivity percentage. |
| 6 | Evaluating LLM features without a demo score | LLM evaluation production | Text-to-SQL article as writing | Separates the article from the employment claim. |
| 7 | Human review in agentic delivery | human in the loop agentic systems | Current delivery and QA/architecture coordination | Describes a leadership practice, not a product feature list. |
| 8 | From prototype to production readiness | prototype to production AI | Testing, observability, and production-readiness standards | No invented SLA. |
| 9 | Multi-cloud trade-offs: security, resilience, cost, delivery | multi-cloud engineering leadership | GOL case study | Uses only the four clouds and the trade-offs named on the résumé. Draft below. |
| 10 | An agnostic way to talk about agent frameworks | agentic framework leadership | Current LLM orchestration bullet | Does not claim LangGraph, a vendor SDK, or a framework certification. |

## Draft: multi-cloud trade-offs

Status: unpublished local review draft. It is not a database post and it is not scheduled. Sentences that generalize beyond the résumé are marked illustrative.

### What the résumé supports

From August 2023 to January 2025, the role was Senior Solutions Architect for GOL Airlines, via CBYK Consultoria, in São Paulo. The stated work was solution architecture and technical delivery across business, engineering, data, infrastructure, security, and operations. Requirements became target architectures, roadmaps, and incremental delivery plans. Dependencies ran across concurrent cloud, data, integration, API, security, and platform workstreams. Jira and Scrum were the visibility system for backlog refinement, sprint planning, roadmap and release tracking, and dashboards.

The clouds named together are AWS, Azure, Google Cloud Platform, and Oracle Cloud Infrastructure. The services named with them are Azure Data Factory, Synapse Analytics, a data lake, serverless services, microservices, and enterprise APIs. The balance named in the same sentence is security, resilience, cost, and delivery. No savings figure, latency figure, or migration percentage is on the résumé, so this draft does not add one.

### How to write the decision without inventing an outcome

Illustrative structure, not a claim that this template was the document used on the engagement:

1. Name the workstream: cloud, data, integration, API, security, or platform.
2. Name the option actually under discussion and the constraint that dominated: security, resilience, cost, or delivery time.
3. Name the dependency that choice created for another workstream.
4. Record what was left unresolved. An open dependency is a result. A missing measurement is not a zero.

That structure is enough for a public article. It does not need a customer quote or a before-and-after metric. If a number was not measured and cleared for publication, the article should say the trade-off in words.

### What this draft refuses

It does not describe undisclosed airline systems. It does not rank the four clouds. It does not treat later TELUS work, which names GCP for the current enterprise AI platform, as a continuation of the GOL design. OCI is not repeated after the CBYK dates, so a current-OCI claim would be unsupported.

### Acceptance before publication

The published version links to `/projects#gol-multi-cloud`, `/skills#multi-cloud`, and `/experience#cbyk`. It keeps the four clouds and the four constraints. It adds no metric. A reviewer can reject it if any sentence states a system, a saving, or a personal hands-on implementation that the résumé does not state.

Related public pages: `/projects#gol-multi-cloud`, `/skills#multi-cloud`, `/experience#cbyk`.

## Publication workflow

1. Draft in review, with evidence ids.
2. Confirm no private client detail and no new metric.
3. Publish through the normal admin flow in a non-production database first.
4. Do not bulk-insert SEO pages and do not update production posts from this branch.
