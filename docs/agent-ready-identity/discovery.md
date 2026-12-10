# Discovery

## Baseline already observed

Saved production GET responses from 2026-12-10, before this diff:

| URL | Status | Canonical |
|-----|--------|-----------|
| www home | 200 | `https://tgoliveira11.tech` |
| www About | 200 | `https://tgoliveira11.tech/about` |
| robots, sitemap, llms, llms-full, rss | 200 | absolute URLs use the apex host |

The supplied baseline without a database reported 1095 tests passing and a successful build, with `content:validate` skipped. Log: `/private/tmp/identity-baseline.log`.

Local environment used for this implementation:

- Worktree `/Users/thiago/.codex/worktrees/agent-ready-identity/tgoliveira11-tech`
- Branch `feature/agent-ready-professional-identity`
- Base `12360c8984ce8489657f7877cf1c6a8c2d67f26d`
- Node v26.14.0, npm 11.21.3. CI uses Node 20.
- Docker 29.10.1. Container `codex-agent-ready-identity-db` publishes `127.0.0.1:5434`. Database name `identity`.
- `APP_BASE_URL` and `NEXTAUTH_URL` are `http://127.0.0.1:3011`.

## Anonymous queries

These queries are the local fixture in `ANONYMOUS_DISCOVERY_QUERIES`. They do not contain the candidate's name or domain.

1. engineering directors leaders LATAM enterprise AI cloud
2. hands-on engineering managers agentic AI
3. AI solutions architects Text-to-SQL LATAM
4. multi-cloud engineering leadership
5. AI-assisted CI/CD leadership
6. technical program delivery managers AI platforms LATAM
7. open-source technical leaders Next.js TypeScript

`matchDiscoveryTerms` checks whether those tokens appear in supplied text. A hit is term presence only. It is not a rank, a citation, or evidence that a live engine would return this site.

## Live engines

Observed baseline, 2026-12-10. Codex ran the seven exact queries above, individually, on OpenAI Web Search.

| Item | Observed |
|------|----------|
| Provider | OpenAI Web Search |
| Locale | Not exposed |
| Answer shape | Short |
| Full name in exposed result sets | 0/7 |
| Domain in exposed result sets | 0/7 |
| Citation of this site | None |
| Rank | Not measurable |
| Factual accuracy | Not measurable |

This records what those responses exposed. It is not a ranking study, and it does not show that the uncommitted diff changes live results. Re-run after deployment and indexing, and store provider, date, locale, citations, and whether a cited page matches a real URL. Do not scrape protected platforms. Local `matchDiscoveryTerms` stays a term-presence check.

## LinkedIn and GitHub checklist

Do not edit the accounts from this change. Proposed public profile, for a later owner edit:

- Headline: Engineering Leader | Engineering Management | Technical Program & Delivery Management
- Current role: Engineering Lead - AI Platforms & Agentic Systems, TELUS Digital, January 2025–Present
- Location: São Paulo, Brazil
- Website backlink: `https://www.tgoliveira11.tech` as the repository origin. Production metadata currently emits `https://tgoliveira11.tech` until the deployed `baseUrl` is aligned by a separate change.
- Summary: the executive profile on the résumé, without adding metrics or a public email address.
