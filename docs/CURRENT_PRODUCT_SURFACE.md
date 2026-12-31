# Current product surface

[Analytics and discovery](analytics-discovery.md) covers consulting attribution, sitemap segments and citation checks.

[Article image viewer](article-image-viewer.md) supports zoom and pan in public articles and private previews.

Admin Posts and the editor link saved MCP drafts to [human review](article-mcp.md#start-review-from-a-saved-draft). Pending requests open directly. The native publication guard remains in place.

[Private catalog retry](reader-retry.md) is opt-in for the primary and independent editorial settings. Public routes and publishing remain unchanged.

Service pages cover client fit, first steps, acceptance criteria and engagement formats. The profile links to the service catalog and canonical service URLs. See [discovery](consulting-growth.md).

[Independent consulting](consulting.md) adds /consulting, 13 service pages across three areas and /services.json. Anonymous page reads use the public settings projection with no SQL fallback. Contact uses LinkedIn only. No submitted leads are stored.

Projects shows the first three entries per collection. Expand each list in place or open its dedicated page. SelahKeep Capture MCP links to its official registry entry and npm package. The local client also requires a paired Mac companion and Brave extension.

Skills groups leadership and implementation in eight searchable areas. Role dates describe employment only. Independent work links to products or project pages. Open source labels require a recorded license. The same catalog feeds the public profile, structured data and both AI discovery documents. Filtering runs locally without database queries.

SelahKeep cards link to the public notebook demo. The technical page covers private journaling, two-way Kanban updates, local transcription, SelahKeep Capture MCP permissions, encrypted inbox imports and vault recovery.

The Products catalog starts with a searchable LiqSense feature at `/products#liqsense`. It links to the public product and Private Mode guide. Private-source products stay outside the open-source inventory.

MCP cards pair official registry entries with curated external links. Review the mcprush scan grade against the exact Outpost MCP release on each update. Remove the grade if the evidence changes. No third-party badges load at runtime.

Living inventory of what **tgoliveira11-tech** exposes today. Update this file when routes, endpoints, jobs, integrations, or shipped/planned status change.

**Last reviewed:** 2026-12-10 (site audit remediation)
**Canonical production origin:** `https://www.tgoliveira11.tech`. Public metadata and discovery normalize the production apex to this origin. Local and supported custom origins remain configurable.

---

## Reader pilot (selective production rollout, live settings and no revision caches)

[Stage two](reader-sleep.md) is a review-only proposal. Public profile routes retain their URLs in a separate route group. A fenced public-settings projection for those routes, profile.json and robots.txt is off by default. Independent controls govern secondary prefetch, parallel search and request-only catalog reuse. The optional [guarded catalog](reader-sleep.md#guarded-editorial-catalog) projects published cards including paginated blog listings, taxonomy and active covers. Production reads require a separate opt-in after writer validation. Profile link prefetch can be disabled independently. Articles and other media keep live checks. The proposed original-image check rejects anonymous reads of detached images. No new hosted endpoint, job, automatic migration or subscription.


[Lab controls and rollback](reader-pilot.md) cover public list and feed projections, anonymous revision checks, immutable public configuration, deferred administrator initialization and selective link prefetch. The pilot also supports client search navigation with a native GET fallback. No new routes, deployed jobs or public API changes. The fixture schema is outside the migration chain.

## Status legend

| Status | Meaning |
|--------|---------|
| **shipped** | Available in production-capable builds |
| **planned** | Documented but not implemented |
| **deferred** | Explicitly out of current scope |

---

## Public pages

| Route | Status | Notes |
|-------|--------|-------|
| `/` | shipped | Leadership introduction, experience, four cases, three solutions, selected insights, more articles and recruiter contact |
| `/blog` | shipped | Collapsible categories and searchable tags filter the published archive in place. The selected topic and page persist in the URL and article return link. Paginated post index (`PUBLIC_POSTS_PAGE_SIZE`, default 5), with requests past the end redirected to the last page |
| `/blog/[slug]` | shipped | Published post detail with canonical metadata, Open Graph Article tags, Twitter card, BlogPosting JSON-LD and related open-source projects for matching slugs |
| `/tags`, `/tags/[slug]` | shipped | Tag index and paginated filtered posts |
| `/categories`, `/categories/[slug]` | shipped | Canonical editorial category index and paginated filtered posts |
| `/search` | shipped | Paginated post search |
| `/about` | shipped | Static about page, aligned to the canonical professional profile, with separate case study and article links |
| `/experience` | shipped | Career narrative with permanent role anchors and related case studies, most recent first |
| `/skills` | shipped | Skill groups with practice, evidence, and last-known period |
| `/projects` | shipped | Six case studies with stable fragments. Competency filters are currently hidden. |
| `/projects/[slug]` | shipped | Interview narrative, conceptual diagram and catalog return |
| `/portfolio`, `/products` | shipped | Filterable catalog and product selection |
| `/portfolio/[slug]` | shipped | One technical page per repository shared across collections |
| `/resume` | shipped | Executive summary, competencies and concise work history. /resume/pdf builds a two-page download from public fields only. No private résumé file is used. |
| `/recruiters` | shipped | Current role, role interests, languages, remote eligibility, and a 27-minute booking link |
| `/open-source` | shipped | Licensed repositories and verified external contributions, with ZeroCost, PostForge Publisher and Outpost at `#mcp-servers`. Each card links to its official registry record and guide. The homepage features ZeroCost, [PostForge](https://postforge.tgoliveira11.tech/) and [Outpost](https://outpost.tgoliveira11.tech/). The Publisher links to the [tool guide](https://www.tgoliveira11.tech/mcp/postforge-publisher) and shares the PostForge repository. |
| `/contact` | shipped | LinkedIn and GitHub. No form and no published email |
| `/profile.json` | shipped | Public JSON profile, GET only. Personal and role location fields are omitted |
| `/opengraph-image` | shipped | Default branded social preview image |
| `/rss.xml` | shipped | RSS feed (dynamic) |
| `/sitemap.xml` | shipped | Sitemap (dynamic) |
| `/robots.txt` | shipped | Robots (dynamic) |
| `/llms.txt` | shipped | Concise AI-readable public content map |
| `/llms-full.txt` | shipped | AI-readable public content export with published article markdown |
| `/:YYYY-MM-DD-slug` | shipped | 308 redirect → `/blog/[slug]` via `src/proxy.ts` (legacy GitHub Pages URLs) |
| Apex host `tgoliveira11.tech` | shipped | 308 redirect → `https://www.tgoliveira11.tech/:path*` via `next.config.ts` |

The home introduces enterprise AI leadership and links to case studies, articles, and recruiter resources. Selected Insights uses a single shrinkable column below the medium breakpoint. The recruiter page shares the homepage headline and typography and surfaces booking, LinkedIn, and the public résumé together.

Canonical editorial categories: AI Engineering, Software & Solution Architecture, Engineering Leadership, Technology Strategy, Career & Reflections.

Priority article aliases redirect to date-aligned canonical slugs; the B2B mobility article canonical is `/blog/2026-07-24-from-concept-to-commercialization-building-and-scaling-a-b2b-mobility-platform`, with the former `2026-07-25` slug retained as a permanent redirect.

---

## Auth pages (secure-auth UI)

| Route | Status | Notes |
|-------|--------|-------|
| `/login` | shipped | |
| `/register` | shipped | |
| `/forgot-password` | shipped | |
| `/reset-password` | shipped | |
| `/verify-email` | shipped | |
| `/check-email` | shipped | |
| `/login/complete` | shipped | OAuth completion |
| `/login/2fa` | shipped | 2FA challenge (server page; `initialUsernameEmail` for password managers) |
| `/login/2fa/complete` | shipped | OAuth + 2FA completion |
| `/account-deleted` | shipped | Post-deletion confirmation |
| `/settings/account` | shipped | Redirects to `/admin/account` |
| `/settings/security` | shipped | Redirects to `/admin/security` |
| `/settings/sessions` | shipped | Redirects to `/admin/sessions` |

Guest-page redirects for authenticated users are configured in `src/lib/env/secure-auth-from-env.ts` and enforced in `src/proxy.ts`.

---

## Admin workspace

Admin links use the PostForge v0.3.7 navigation policy. Visible links and hover do not prefetch private pages. Click navigation, authentication and private cache rules are unchanged.

Requires secure-auth session + (`ADMIN_EMAIL` match **or** `users.role = admin`).

| Route | Status | Notes |
|-------|--------|-------|
| `/admin` | shipped | Dashboard |
| `/admin/posts` | shipped | Post list |
| `/admin/posts/new` | shipped | Create post |
| `/admin/posts/[id]/edit` | shipped | Post editor |
| `/admin/posts/[id]/preview` | shipped | Admin preview |
| `/admin/posts/[id]/assets` | shipped | Post assets |
| `/admin/posts/[id]/analytics` | shipped | Per-post analytics |
| `/admin/analytics` | shipped | Site post analytics and GA4 event counts when reporting is configured |
| `/admin/analytics/posts/[id]` | shipped | Post analytics detail |
| `/admin/tags` | shipped | Taxonomy — tags |
| `/admin/categories` | shipped | Taxonomy — categories |
| `/admin/import` | shipped | GitHub Pages / Jekyll import UI |
| `/admin/account` | shipped | `AccountSettingsPage` (secure-auth) |
| `/signed-out` | shipped | Neutral sign-out page with optional login and home links, no prefetch or login form |
| `/admin/security` | shipped | `SecuritySettingsPage` (2FA, passkeys) |
| `/admin/sessions` | shipped | `SessionsSettingsPage` |
| `/admin/core` | shipped | secure-auth admin panel (users, locks, API keys, config) |
| `/admin/core/users` | shipped | User management (`AdminUsersPage`) |
| `/admin/core/locks` | shipped | Account lock management |
| `/admin/core/api-keys` | shipped | API key management |
| `/admin/core/config` | shipped | Runtime auth config overrides |
| `/admin/outpost` | shipped | Outpost operator panel (transactional email outbox) |
| `/admin/outpost/queue` | shipped | Email queue, manual worker, and opt-in owner delivery check |
| `/admin/outpost/config` | shipped | Outpost env/config overrides |
| `/admin/outpost/observability` | shipped | Queue depth and worker metrics |

---

## HTTP API

### Application

| Endpoint | Method | Auth | Status | Notes |
|----------|--------|------|--------|-------|
| `/api/analytics/post-view` | POST | Public | shipped | Rate-limited; published posts only; respects `analyticsEnabled` |
| `/api/admin/posts/[id]/assets` | * | Admin | shipped | Post asset management |
| `/api/assets/[...path]` | GET | Public for published post assets, admin for previews | shipped | Serves application-managed assets subject to the owning post's publication state |

### Auth & account (`@tgoliveira/secure-auth` delegates)

| Endpoint group | Status | Notes |
|----------------|--------|-------|
| `/api/auth/[...nextauth]` | shipped | NextAuth handler |
| `/api/auth/register` | shipped | |
| `/api/auth/login/*` | shipped | Start, complete, 2FA, OAuth 2FA complete, passkey, trace |
| `/api/auth/forgot-password` | shipped | |
| `/api/auth/reset-password` | shipped | |
| `/api/auth/verify-email/*` | shipped | |
| `/api/auth/passkey/login/*` | shipped | |
| `/api/auth/password-policy` | shipped | |
| `/api/auth/package-health` | shipped | Health check with a generic 503 when the database is unavailable |
| `/api/account` | shipped | GET / DELETE |
| `/api/account/auth-status` | shipped | |
| `/api/account/change-password` | shipped | |
| `/api/account/sessions` | shipped | List / revoke variants |
| `/api/account/passkeys` | shipped | Register / manage |
| `/api/account/2fa/*` | shipped | Setup, status, backup codes |

API security env vars: see [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md).

---

## Background jobs & cron

| Job | Status | Notes |
|-----|--------|-------|
| Scheduled post auto-publish | **deferred** | UI supports schedule fields; cron not wired |
| `/api/cron/*` | **planned** | Referenced in architecture; no routes shipped |

---

## Integrations

| Integration | Status | Notes |
|-------------|--------|-------|
| PostgreSQL (Drizzle) | shipped | Neon in prod; Docker `5434` locally |
| `@tgoliveira/secure-auth` | shipped | Official npm release `0.16.3` (email-first login with passkey choice preserved after password autofill, separate password and MFA documents, pending OAuth session hydration). Admin → Security manages login passkeys on the canonical www origin. [Maintenance checklist](login-autofill.md) with Zod `4.6.7` and Outpost `2.1.1`. |
| `@tgoliveira/outpost` | shipped | Exact `2.1.1` — transactional email outbox, admin UI, and [opt-in ML-KEM-768 encryption](outpost-encryption.md) |
| Vercel Blob / local storage | shipped | New Blob uploads require a private store. Existing public Blob URLs remain accessible directly until migrated and removed from their public store. Local uploads use the same application visibility check. |
| Static public cover assets | shipped | Selected editorial covers are stored under `/public/images/covers` and referenced from production asset metadata. |
| Vercel Speed Insights | shipped | Optional |
| Email providers | shipped | Resend / SMTP / console — see [EMAIL_PROVIDERS.md](EMAIL_PROVIDERS.md) |
| Google Analytics 4 | shipped | Manual collection on public routes after operator configuration. Tracks page views, search usage without search text, Web Vitals, CTA clicks, Projects index clicks by case study, Open source clicks by repository and destination, Featured Insight clicks, related-article clicks, article entry, scroll depth, and completion. See [analytics-events.md](analytics-events.md). |
| GitHub Pages import CLI | shipped | `npm run import:github-pages` |
| Content validation CLI | shipped | `npm run content:validate` |
| Taxonomy migration CLI | shipped | `npm run content:migrate-taxonomy` (dry-run by default; `-- --apply` updates DB) |
| Approved content site-rework CLI | shipped | `npm run content:apply-site-rework -- --content-dir .codex-site-rework/approved-content` (dry-run by default; `-- --apply` updates DB) |
| Upstream PostForge sync | shipped | Weekly workflow + `npm run sync:upstream:merge`; current upstream audit: PostForge `0.1.2` at `af7ebc1`, with local version aligned and direct merge requiring manual conflict review. |

---

## CI / automation (repository)

JavaScript actions are pinned to full commit SHAs with Node.js 24 runtimes.
CI, manual releases and PostForge synchronization use Node.js 26.x LTS for project scripts.

| Workflow | Trigger | Status |
|----------|---------|--------|
| `ci.yml` → job `validate` | push/PR `main` | shipped, includes HTTP smoke against seeded disposable PostgreSQL |
| `branch-name.yml` | PR `main` | shipped |
| `release.yml` | manual `workflow_dispatch` | shipped |
| `postforge-release-sync.yml` | release notification, daily polling, and manual | shipped |
| `codeql.yml`, `gitleaks.yml`, `semgrep.yml`, `dependency-review.yml`, `zap-baseline.yml` | various | shipped |

---

## Site-specific customizations (this fork)

| Area | Value |
|------|-------|
| Dev port | `3011` |
| `AUTH_COOKIE_PREFIX` | `tgoliveira11-tech` |
| Docker Postgres container | `tgoliveira11-tech-postgres` |
| Footer priority links | Profile (About, Resume, For Recruiters), Work (Case Studies, Projects, Insights) and Connect (Contact, LinkedIn, GitHub, RSS). Keep the PostForge credit separate. No public email address or direct email action. |
| Public appearance | Blue on ice in light mode and pale blue on navy in dark mode. Public styles remain scoped to the portfolio. Open Source cards use local screenshots or illustrations. |
| Mobile navigation | Theme and recruiter controls share one row. The mobile hero pairs a compact portrait with the current role. The Projects menu highlights its active section. |
| Privacy-sensitive public feeds | `/rss.xml`, `/llms.txt`, and `/llms-full.txt` use `no-store` so content removals do not remain in shared caches |
| Legacy URL redirects | `src/proxy.ts` + `src/lib/legacy-post-redirect.ts` |
| Site rework reference project plan | `docs/github-reference-project-plan.md` |
| Editorial cover assets | Static public images for selected high-priority posts in `/public/images/covers` |
| Profile and brand assets | About portrait plus generated favicon/app-icon assets under `/public/images/about`, `/public/images/brand`, and `src/app` icon conventions |

---

## Related docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — deeper design
- [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md)
- [DEPLOYMENT.md](DEPLOYMENT.md)
- [upstream-sync.md](upstream-sync.md)

## PostForge Publisher MCP

New API keys default to 30 days. Administrators can choose 1–365 days or **Never expires** and revoke either type at any time.

Public reference `/mcp/postforge-publisher`. Machine clients use `POST /api/mcp`. Administrators use `/admin/article-mcp`, `/admin/article-mcp/[id]` and the session-protected `/api/admin/article-mcp/keys` endpoint. See the [operator guide and tool reference](article-mcp.md).

## Responsive article images

REQUIRE_OPTIMIZED_IMAGES, RESPONSIVE_MEDIA_ENABLED and READER_CACHE_ENABLED default to true. See [automatic optimization, publication checks, public delivery and rollback](image-delivery.md) and [transfer reporting](media-report.md).

The first managed cover on a stacked listing receives one high-priority responsive preload. Blog settings are reused within a server render and fetched in parallel with the listing. See [image delivery](image-delivery.md).

The optional /blog-cover-worker.js service worker uses scope /blog to overlap a single same-origin image revalidation with a repeat navigation to the public blog index. See [image delivery](image-delivery.md).

## Account email routing

The [central mail adapter](central-mail.md) supports a production-only administrator canary and a full Outpost Server profile. The provider is selected before submission and cannot fall back after a central failure.

Hosted Vercel production builds using central account mail omit the embedded email routes and use account token digests for delivery checks.

### External links

Public external HTTP(S) links use `target="_blank"` and `rel="noopener noreferrer"`. Apply this when displaying sanitized articles (including cached HTML) and the Publisher guide. Preserve internal navigation, fragments and existing link annotations such as `nofollow`.

### Browsing projects

Projects (/portfolio) previews three entries per category. Search and filters operate on the entire collection before preview limits. Full collections live under /portfolio/category/{mcp-servers,foundations,applications,tools}. MCP entries come from the server registry on each project. A repository can provide a server and a platform, so entry counts are distinct from repository counts. Products highlights usable experiences. Open Source requires license evidence and places MCP servers after the other catalog categories. The Projects overview still leads with MCP servers. Keep technical details at /portfolio/{slug} and preserve existing Open Source fragments.

The [production operator](reader-sleep.md#production-operator) coordinates settings and compressed catalog publication with separate SQL roles. No new HTTP surface.

The guarded reader also serves article detail, neighbors, related links, discovery documents and empty-search suggestions. See [reader sleep](reader-sleep.md) for freshness, private storage and rollback. Legacy routing rejects environment file probes, repository metadata and WordPress internal paths before querying redirects.

The post-view endpoint discards impressions from recognized crawler user agents with an empty 204 before accessing configuration, article records or analytics. This only affects view counting. It does not restrict indexing or grant privileges.

Guarded legacy redirects use a private index of configured source hashes to avoid SQL on unknown paths. Actual destinations are resolved live. See [the reader runbook](reader-sleep.md) for installation and rollback.

Inline and Open Graph images can use a private, generation-bound metadata index. Originals and variants share active reference checks before returning content or conditional responses.

## Anonymous editorial reads

The schema 1 catalog uses PF-reader-v1 for article misses. See the [local route matrix and fallback limits](anonymous-reader-audit.md).

### Editor canonical preview

The SEO card displays the effective public article URL. A blank override
follows the slug. The existing editor read includes the configured base URL.
The preview computes changes locally and does not persist the derived link.
