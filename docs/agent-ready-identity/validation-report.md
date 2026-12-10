# Validation report

Date: 2026-12-10. Base: `12360c8984ce8489657f7877cf1c6a8c2d67f26d`. Worktree `feature/agent-ready-professional-identity`. No commit, push, pull request, or deploy.

## Commands

| Command | Exit | Result |
|---------|------|--------|
| `npm run validate` | 0 | Typecheck, lint, 1106 tests in 168 files, coverage, content validation, and `next build` 16.2.11. |
| `npm run smoke:professional` | 0 | Localhost HTTP smoke against `http://127.0.0.1:3011` after that build. |
| `npm audit` before upgrades | 1 | Baseline JSON: `docs/agent-ready-identity/audit-baseline.json`. 2 critical, 10 high, 14 moderate, 1 low, 27 total. |
| Gitleaks on the changed files | 0 | 58 changed files, about 291 KB, no leaks. |

Coverage from that validate run: statements 98.18% (2213/2254), branches 90.71% (1349/1487), functions 98.71% (536/543), lines 98.32% (2110/2146). Thresholds remain 90/85/90/90.

`content:validate` checked 0 posts, 0 categories, 0 tags, and 0 assets, with 0 errors and 0 warnings. The disposable database has no articles, so this does not prove production article bodies.

## HTTP smoke

`scripts/professional-http-smoke.mjs` reads `scripts/fixtures/professional-http-smoke.json` and refuses any host other than `127.0.0.1` or `localhost`. `npm test` checks the fixture only. The HTTP runner is not part of `npm test`, `npm run validate`, or CI.

Observed on `http://127.0.0.1:3011` after the validate build, with `analyticsEnabled=false`:

- `/`, `/about`, and the seven professional pages returned 200 HTML. Each had one canonical whose path matched the route, parseable JSON-LD, and an `h1`. Scripts and styles were removed before the text checks. Main text had no `gmail.com`, `mailto:`, or Uruguay.
- `/profile.json` returned 200 JSON, schema 1.x, and 8 experience entries. Titles appeared in the experience HTML, organizations in the résumé HTML, and each start date had a matching `time[datetime]`.
- `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, and `/rss.xml` returned 200. Robots disallows `/admin`. The sitemap lists each HTML page once and omits `/profile.json`.
- `/admin` without a session returned 307.
- The home HTML did not contain `googletagmanager`.

Local canonicals used `http://127.0.0.1:3011` because that is the local `baseUrl`. The repository origin remains `https://www.tgoliveira11.tech`. Production home and About metadata still emit the apex host. That deployed setting was not changed.

An independent Codex smoke, before this in-repo runner, reported the same page, discovery, and admin outcomes, including admin 307.

## Browser

Checked in the Cursor browser against the same local server.

- Desktop 1280×800: home showed the résumé headline, the TELUS role, 24+ years, the 20-person scope, multi-cloud, and the TecleTaxi organization figure. Header links were visible. No horizontal overflow. Tab moved focus through the header. Enter on the focused Leadership link opened `/categories/engineering-leadership`.
- Phone 390×844: the mobile layout was active. The header exposed the title and Toggle navigation. No horizontal overflow. Tab reached the collapsed menu button. Enter expanded it and exposed Experience, Skills, Projects, Resume, For recruiters, and Contact.
- `/experience` at 390px showed 8 role headings and the résumé start dates from `2025-01` back to `2001-02`, with no horizontal overflow.
- `/open-source` showed the 2026-12-10 README review for PostForge, this site, and the secure-auth monorepo with its reference consumer-demo.

The local home and category pages say no posts are published. That matches the empty disposable database.

## Other checks

- OpenAI Web Search, 2026-12-10: the seven exact `ANONYMOUS_DISCOVERY_QUERIES` were run individually. Locale was not exposed. Answers were short. The full name and domain appeared in 0/7 exposed result sets. There was no citation of this site. Rank and factual accuracy were not measurable. Details are in `discovery.md`. This is not a ranking result.
- Public READMEs for PostForge, tgoliveira11-tech, and next-secure-auth-starter were reviewed via GitHub. The third README identifies a secure-auth monorepo with a reference consumer-demo. `liveMetadataChecked` stays false because stars, license, and commit metadata were not re-fetched.
- The multi-cloud editorial draft in `editorial-plan.md` is unpublished review copy. It is not a database post. The other nine topics remain outlines.
- The hook proof stopped the listener on port 3011. It was started again from the Next.js 16.4.5 build, with the existing local database and `analyticsEnabled=false`.

## Dependency upgrades

`npm ci` exited 0. A second `npm run validate` exited 0 on that install: 1106 tests, statements 98.18% (2214/2255), branches 90.71% (1349/1487), functions 98.71% (536/543), lines 98.32% (2111/2147), content validation still 0/0, and `next build` for 16.4.5. `npm run smoke:professional` then exited 0 against that build. `git diff --check` exited 0.

Direct versions: Next.js and `eslint-config-next` 16.4.5, Zod 4.6.6, js-yaml 4.3.2, Vitest and coverage 4.1.12. Overrides: sharp 0.35.5, cross-spawn 7.1.2, source-map-js 1.2.2, baseline-browser-mapping 2.11.0, browserslist 4.28.7, Vite 8.1.6, `@simplewebauthn/server` 13.3.2, brace-expansion 1.1.21, typescript-eslint 8.73.0, minimatch 11.0.10, undici 6.29.1 and 7.30.1, css-what 8.1.0 under Cheerio. Resolved brace-expansion on Minimatch 11 is 5.1.4.

After that, `npm audit`, `npm run audit:prod`, and `npm run audit:security` each exited 1. The JSON result is `docs/agent-ready-identity/audit-after.json`: 0 critical, 3 high, 0 moderate, 0 low. The highs are Zod 3.25.76 inside Outpost 1.2.0 and secure-auth 0.5.0. The audit scripts were not changed.

A later check left that lockfile in place. GHSA-mrhx-c7xc-m3w5 covers Zod `< 4.6.6`, with 4.6.6 as the first patched release. The registry's newest stable Zod 3 is 3.25.76; the 3.26 builds are canaries and stay inside that range. Outpost 1.1.0 through 1.2.2 depend on Zod `^3.23.8`. Outpost 2.0.0 and 2.1.1 pin Zod 4.6.7. Every published secure-auth release through 0.13.0 depends on Zod `^3.25.56`, and from 0.4.0 onward peers Outpost `^1.0.0`. A lockfile-only install of Outpost 2.0.0 with secure-auth 0.5.0, and of Outpost 2.1.1 with the published secure-auth 0.13.0, both stop with ERESOLVE. The Git source at `140a68792a96a19ddf2a17f2053679ad72f87bd9` already depends on Zod `^4.4.3` and is MIT. That commit is vendored locally, with Zod tightened to `4.6.7` and the Outpost peer set to exact `2.1.1`. A separate install of that pair with `--legacy-peer-deps=false` succeeded. `dist/` is not committed.

CI uses `node-version: "20"`. The current latest Node 20 release is 20.20.2. Next 16.4.5 accepts `>=20.9.0`. Vite 8.1.6, css-what 8.1.0, Cheerio 1.2.0, Rolldown 1.1.8, eslint-visitor-keys 5.0.1, and `@noble/hashes` 2.2.0 require Node 20.19 or newer on the 20 line, so 20.9.0 is outside those engines.

On Node 20.20.2, after `npm ci` with `vendor/secure-auth/dist` absent, `npm run db:generate`, `npm run db:studio`, and `npm run dev` each ran `scripts/build-secure-auth.mjs` before Drizzle or Next loaded the package. A second `db:generate` reported no schema changes. `npm run validate` then exited 0: 1112 tests, the same coverage counts as the previous run (statements 98.18%, branches 90.71%, functions 98.71%, lines 98.32%), content validation 0/0, and a Next.js 16.4.5 build. `npm audit` and `npm audit --omit=dev` both reported 0 (`audit-final.json`).

The migration check used two disposable databases on the local Postgres, not the `identity` database. An empty database migrated through `0007`. A second database migrated through `0006`, received a user row and an outbox row, then migrated through `0007`; both rows remained and `passkey_credentials.counter_revision` was present. `OutpostEmailProvider.send` through a real `createOutpost`, Drizzle repositories, and `FakeEmailProvider` inserted one `outpost_outbox` row in state `queued` with a null `provider_message_id`. A second send with the same idempotency key did not add a row. `FakeEmailProvider.sent` stayed empty, and an `enqueued` audit event was stored. No worker tick and no external send ran.

## Not passed

- Dependency audit gate (F1): cleared locally. Full and production audits report 0. The result is uncommitted.
- PDF publication (F4).
- Full GitHub API metadata.
- Search rank, citation, and factual accuracy.
- Search Console or Bing.
- Any production release or `baseUrl` change.
