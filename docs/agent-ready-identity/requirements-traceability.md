# Requirements traceability

Base `12360c8984ce8489657f7877cf1c6a8c2d67f26d`. Status uses the evidence below. A row is not passed when its check failed or was not run.

| ID | Acceptance | Evidence | Result |
|----|------------|----------|--------|
| P0-01 | Worktree, branch, base, and production GET notes recorded | `discovery.md`, saved files in `/private/tmp/identity-live*` | Pass for the recorded GETs. The 2026-12-10 search baseline is in F5. Rank was not measurable. |
| P0-02 | Local DB and install, no production credentials | Container `codex-agent-ready-identity-db`, database `identity` on `127.0.0.1:5434`. `npm ci` was already complete. | Pass. `npm run validate` exited 0. See `validation-report.md`. |
| P0-03 | One typed canon with validation, ids, and public gating | `professional-profile.ts`, `professional-profile.schema.ts`, integrity tests | Pass in unit tests. |
| P0-04 | First screen shows formal role, 24+ years, 20-person scope, multi-cloud, and the TecleTaxi organization figure | `home-hero.tsx`, `PUBLIC_IDENTITY_FACTS` | Pass. Desktop 1280×800 and phone 390×844 both showed those facts. |
| P1-01 | Eight résumé roles, dates, scope, and highlights in initial HTML | Experience page render test and the local HTTP smoke | Pass. The smoke checked 8 roles and HTML/JSON date parity. |
| P1-02 | Grouped skills with practice and evidence, without unsupported vendors | Skill names test and forbidden-text test | Pass. |
| P1-03 | Five case studies with limitations and no invented metrics | Projects render test and canon | Pass. |
| P1-04 | HTML résumé and PDF parity | Shared career data, rendering tests, PDF page count and HTTP download checks. | Public two-page edition only. The original PDF remains private. |
| P1-05 | Recruiter and contact pages, no form, no email, interests labeled | Render test | Pass in unit render. |
| P1-06 | ProfilePage JSON-LD, stable `#person`, no JobPosting | `seo.test.ts`, page JSON-LD test | Pass. |
| P2-01 | `GET /profile.json` schema, etag, no private fields | `profile-json-response.ts` tests and `npm run smoke:professional` | Pass. Local smoke returned 200 JSON, 8 roles, and no forbidden contact text. |
| P2-02 | llms files list professional routes and keep articles | `ai-discovery.test.ts` | Pass. |
| P2-03 | Sitemap lists each HTML page once and omits JSON and PDF. Robots admin rules unchanged. | `sitemap.test.ts` and the local HTTP smoke | Pass. Training policy unchanged. `/admin` without a session returned 307. |
| P2-04 | Open source distinguishes template, site, and starter | Open-source render and the phone browser check | Pass for the README-backed distinction. Full GitHub API metadata was not re-fetched. See F6. |
| P3-01 | Anonymous query fixture, no fabricated rank | `ANONYMOUS_DISCOVERY_QUERIES` test, `discovery.md` | Pass for the fixture and the recorded 0/7 baseline. Rank and accuracy were not measurable. |
| P3-02 | Vitest coverage of canon, links, dates, denylist, and JSON-LD, plus a local HTTP smoke | `professional-profile.test.ts`, `professional-http-smoke.test.ts`, `npm run smoke:professional` | Pass. The HTTP runner is local-only and is not a CI gate. |
| P3-03 | Analytics events without new vendors or personal identifiers | `google-analytics.tsx`, `docs/analytics-events.md` | Pass for implementation. Production analytics not used. |
| P3-04 | Editorial backlog and no production post writes | `editorial-plan.md`. Article links are a component. | Pass. One substantial multi-cloud draft stays in that file. The local database has 0 posts. |
