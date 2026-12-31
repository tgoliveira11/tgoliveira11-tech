# Environment variables

Reference for PostForge configuration. Copy `.env.example` to `.env.local` for local development.

**Never commit `.env.local` or real secrets.**

---

## Quick reference — required for local dev

| Variable | Example | Required |
|----------|---------|----------|
| `DATABASE_URL` | `postgres://postforge:postforge@localhost:5432/postforge` | Yes |
| `APP_BASE_URL` | `http://localhost:3000` | Yes |
| `NEXTAUTH_URL` | `http://localhost:3000` | Yes (auth) |
| `NEXTAUTH_SECRET` | long random string | Yes (auth) |
| `ADMIN_EMAIL` | `you@example.com` | Yes (admin) |

---

## App

See [reader sleep controls](reader-sleep.md) before enabling any of the following. All are server-only and unset by default.

| Variable | Opt-in value | Effect |
| --- | --- | --- |
| READER_PROFILE_PREFETCH | unset | Set to off to defer speculative profile links until navigation. |
| READER_CATALOG_READS | off in production | Only true enables production catalog reads. Set off to retain coordinated writes while readers use SQL. An unset flag preserves local fixture behavior. |
| READER_CATALOG | false | Opt into coordinated public cards, taxonomy and cover reads only after provisioning the private binding and write guards. Requires READER_BATCH and the settings projection for zero-SQL visits. See [catalog protocol](reader-sleep.md#guarded-editorial-catalog). |
| READER_EDITORIAL_SETTINGS | true | Use the same guarded public fields on editorial and discovery requests. Requires a bound settings store. Publication and authorization stay live. |
| READER_SETTINGS_ORIGIN | Exact HTTPS origin for the isolated private Blob store | Required for private settings reads and conditional writes. No path, query or credentials. |
| READER_SETTINGS_NAMESPACE | Fresh per-database UUID | Bind the guarded public settings revision. Never mix with a pinned fixture. |
| READER_SETTINGS_STORE | fixture or private | Local synthetic file or approved production-only private origin. Requires the matching namespace and writer protocol. |
| READER_SECONDARY_PREFETCH | off | Defer secondary editorial destinations to navigation. |
| READER_PARALLEL_SEARCH | true | Overlap public settings with the live search query. |
| READER_REQUEST_TAXONOMY | true | Reuse taxonomy catalogs within one server render only. |


| Variable | Purpose | Default | Notes |
|----------|---------|---------|-------|
| `APP_BASE_URL` | Canonical public URL | `https://www.tgoliveira11.tech` in repo defaults; local `.env.example` uses `http://localhost:3011` | Used for SEO, RSS, links |
| `APP_NAME` | Site / blog title fallback | `PostForge` | Overridden by `blog_settings` when set |
| `APP_SLUG` | Internal app slug | `postforge` | Rarely changed |
| `NODE_ENV` | Node environment | `development` | Set by host in production |

---

## Database

| Variable | Purpose | Default | Notes |
|----------|---------|---------|-------|
| `DATABASE_URL` | PostgreSQL connection string | — | **Required** |
| `DATABASE_POOL_MAX` | Max connections per process | `2` dev / `5` prod | Lower if you see “too many clients” |

---

## Auth (secure-auth / NextAuth)

| Variable | Purpose | Default | Notes |
|----------|---------|---------|-------|
| `NEXTAUTH_URL` | Auth callback base URL | — | Match `APP_BASE_URL` in most setups |
| `NEXTAUTH_SECRET` | Session encryption secret | — | **Required** in production |
| `AUTH_AFTER_LOGIN_PATH` | Post-login redirect | `/admin` | |
| `AUTH_AFTER_LOGOUT_PATH` | Post-logout redirect | `/` | Legacy login targets resolve to the homepage to prevent automatic reauthentication. |
| `AUTH_REDIRECT_AUTHENTICATED_FROM_GUEST_PAGES` | Redirect signed-in users away from `/login`, `/register`, `/forgot-password` | `true` | Client + proxy middleware (secure-auth ≥ 0.1.20) |
| `AUTH_AUTHENTICATED_REDIRECT_PATH` | Target when redirecting from guest auth pages | `AUTH_AFTER_LOGIN_PATH` (`/admin`) | Usually `/admin` in this repo |

> **Note:** Some docs refer to `AUTH_SECRET` generically. In this project the actual variable is **`NEXTAUTH_SECRET`** (NextAuth convention used by `@tgoliveira/secure-auth`).

### OAuth — Google

| Variable | Required |
|----------|----------|
| `AUTH_GOOGLE_CLIENT_ID` | Only if enabling Google login |
| `AUTH_GOOGLE_CLIENT_SECRET` | Only if enabling Google login |

### OAuth — Apple

| Variable | Required |
|----------|----------|
| `AUTH_APPLE_CLIENT_ID` | Only if enabling Apple login |
| `AUTH_APPLE_CLIENT_SECRET` | Only if enabling Apple login |

### OAuth — Microsoft

| Variable | Required |
|----------|----------|
| `AUTH_MICROSOFT_CLIENT_ID` | Only if enabling Microsoft login |
| `AUTH_MICROSOFT_CLIENT_SECRET` | Only if enabling Microsoft login |
| `AUTH_MICROSOFT_TENANT_ID` | `common` (default) |

### Email

| Variable | Purpose | Default | Server-only | Required |
|----------|---------|---------|-------------|----------|
| `EMAIL_PROVIDER` | Email delivery backend | `console` | Yes | No (defaults to console) |
| `EMAIL_FROM` | From address for auth emails | `PostForge <noreply@localhost>` | Yes | Yes for `resend`; optional for `console` |
| `RESEND_API_KEY` | Resend API key | — | **Yes** | Only when `EMAIL_PROVIDER=resend` |
| `EMAIL_REPLY_TO` | Optional reply-to address | — | Yes | No |
| `EMAIL_VERIFICATION_SEND_ON_REGISTER` | Send verification on register | `true` | Yes | No |
| `EMAIL_VERIFICATION_REQUIRE_BEFORE_SIGN_IN` | Block login until verified | `false` | Yes | No |
| `EMAIL_VERIFICATION_REQUIRE_FOR_ACCOUNT_APIS` | Block sensitive account/passkey/session APIs until verified | `true` | Yes | No (secure-auth ≥ 0.1.21) |

### API security (secure-auth ≥ 0.1.21)

| Variable | Purpose | Default | Notes |
|----------|---------|---------|-------|
| `AUTH_SAME_ORIGIN_PROTECTION_ENABLED` | Reject cross-origin mutating account/auth API calls | `true` | Uses `APP_BASE_URL` and `WEBAUTHN_ORIGIN` |
| `AUTH_ALLOWED_ORIGINS` | Extra allowed origins (comma-separated) | — | Optional preview/staging URLs |
| `AUTH_DEBUG_EXPOSE_TRACE_ROUTE` | Expose `GET /api/auth/login/trace` | `false` | Requires `AUTH_TRACE=true` too; never in production |

**Providers:**

- `EMAIL_PROVIDER=console` — logs emails to the server console (local dev default). See [EMAIL_PROVIDERS.md](EMAIL_PROVIDERS.md).
- `EMAIL_PROVIDER=resend` — sends real email via Resend in production. Requires `RESEND_API_KEY` and `EMAIL_FROM`.

Never prefix `RESEND_API_KEY` with `NEXT_PUBLIC_`.

**Downstream example (`tgoliveira11-tech`):**

```env
EMAIL_PROVIDER=resend
RESEND_API_KEY=<from Resend>
EMAIL_FROM="Thiago Goulart de Oliveira <noreply@mail.tgoliveira11.tech>"
EMAIL_REPLY_TO="reply-to@your-domain.com"
```

### WebAuthn / passkeys

| Variable | Purpose |
|----------|---------|
| `WEBAUTHN_RP_ID` | Relying party ID. Defaults to the configured canonical WebAuthn hostname. Keep an explicit ID for existing passkeys. |
| `WEBAUTHN_RP_NAME` | Display name |
| `WEBAUTHN_ORIGIN` | Must match site origin |

### Two-factor, sessions, password policy

See `.env.example` for:

- `TWO_FACTOR_SECRET_ENCRYPTION_KEY`
- `AUTH_SESSION_*`
- `AUTH_PASSWORD_*`
- `AUTH_RATE_LIMIT_STORE` — use `postgres` in production (required by secure-auth ≥ 0.5.0 when `NODE_ENV=production`)
- `AUTH_TRUST_FORWARDED_HEADERS` — set `true` behind reverse proxies (Vercel, nginx) for accurate rate limiting
- `AUTH_MAGIC_LINK_ENABLED`, `AUTH_SECURITY_NOTIFICATIONS_ENABLED`, `AUTH_PASSWORD_HIBP_ENABLED` — v0.2 opt-in features
- `AUTH_ADMIN_ENABLED`, `AUTH_INVITES_ENABLED`, `AUTH_API_KEYS_ENABLED`, etc. — v0.3 opt-in features (see `.env.example`)
- `AUTH_COOKIE_SECURE` — set `true` in HTTPS production
- `AUTH_TRACE` — debug only
- `AUTH_DEBUG_EXPOSE_TRACE_ROUTE` — never enable in production (requires `AUTH_TRACE=true`)

---

## PostForge blog / admin

| Variable | Purpose | Default | Notes |
|----------|---------|---------|-------|
| `ADMIN_EMAIL` | Email allowed to use `/admin` | — | **Required**; case-insensitive match |
| `CRON_SECRET` | Protects scheduled publish cron endpoints | — | **Required** in production if cron is used |
| `PUBLIC_POSTS_PAGE_SIZE` | Posts per page on `/blog` | `5` | Positive integer, max `50`; invalid values fall back to `5` |
| `HOME_RECENT_POSTS_LIMIT` | Recent posts shown on home (below featured) | `12` | Positive integer, max `48`; invalid values fall back to `12` |
| `HOME_POPULAR_CATEGORIES_LIMIT` | Top categories on home “Explore by category” | `6` | Positive integer, max `24`; invalid values fall back to `6` |

### Public appearance

| Variable | Purpose | Default | Server-only | Notes |
|----------|---------|---------|-------------|-------|
| `PUBLIC_SITE_THEME` | Default public theme | unset | No (safe to document) | `light` or `dark` sets the initial theme for visitors without a saved preference. Empty defaults to light. |

Examples:

```env
PUBLIC_SITE_THEME=dark
PUBLIC_SITE_THEME=light
PUBLIC_SITE_THEME=
```

Applies to public pages only. A saved browser choice takes priority on all pages.

---

## Uploads / storage

| Variable | Purpose | Default |
|---|---|---|
| `UPLOAD_PROVIDER` | `local` for filesystem or `vercel-blob` for private Blob | `local` |
| `UPLOAD_LOCAL_DIR` | Private local directory on a persistent volume | `./storage/uploads` |
| `UPLOAD_PUBLIC_BASE_URL` | Legacy local provider URL prefix. New uploads always reference `/api/assets`. | `/api/assets` |
| `BLOB_PRIVATE_STORE_ID` | Connected private store ID used with runtime OIDC | — |
| `VERCEL_OIDC_TOKEN` | Short-lived build or local identity; Vercel Functions use the OIDC request context | — |
| `BLOB_PRIVATE_READ_WRITE_TOKEN` | Server-side private store credential when OIDC is unavailable | — |
| `BLOB_STORE_ID` | Legacy public store ID for deletion of existing public objects | — |
| `BLOB_READ_WRITE_TOKEN` | Legacy public store token for deletion when OIDC is unavailable | — |
| `UPLOAD_MAX_FILE_SIZE_BYTES` | Maximum upload size. Aliases are `UPLOAD_MAX_FILE_SIZE` and `STORAGE_MAX_UPLOAD_BYTES`. | `5242880` (5 MB) |

New Blob uploads fail if private storage is unavailable. See the [storage strategy](STORAGE_STRATEGY.md) and [deployment guide](deployment-vercel-neon.md) for verification and legacy assets.

---

## Analytics

| Mechanism | Purpose | Notes |
|-----------|---------|-------|
| `blog_settings.analyticsEnabled` | Toggle post view tracking and public GA4 | DB key; default enabled |
| `NEXT_PUBLIC_GA4_MANUAL_ONLY` | Enable the manual-only public GA4 integration at build time | Default unset (GA4 disabled). Set to `true` only after verifying Enhanced Measurement is off and connected tags collect no automatic browser events. |
| `ANALYTICS_ENABLED` | Reserved env name | **Not wired in code yet** — use blog settings or future env support |
| `ANALYTICS_STORE_RAW_IP` | Store raw visitor IP in `analytics_events.ip_address` | Default `false`; when false only `ip_hash` is stored |

Post view API: `POST /api/analytics/post-view` (rate-limited, published posts only).

New view events retain referrer origin and normalized hostname, UTM source/medium/campaign, coarse browser and operating system, country and city when available, device type, and route/post identifiers. Raw referrer paths, queries, credentials, user-agent strings and unreported request metadata are omitted. Existing rows remain subject to the operator’s retention policy. Enable raw IP storage only if your privacy policy covers it.

Public GA4 events include SPA page views, site search, Web Vitals, CTA clicks, Featured Insight clicks, related-article clicks, article entry, scroll depth and completion. See [analytics-events.md](analytics-events.md).

Approved site-rework manuscript import can be dry-run with:

```bash
npm run content:apply-site-rework -- --content-dir .codex-site-rework/approved-content
```

Run `npm run content:apply-site-rework -- --apply --content-dir .codex-site-rework/approved-content` only after confirming the target `DATABASE_URL` and admin author user.

---

## Timezone

| Variable | Purpose | Notes |
|----------|---------|-------|
| `DEFAULT_TIMEZONE` | Suggested default e.g. `America/Sao_Paulo` | **Not wired in code yet** — document for future scheduling/display |

---

## Local vs production

### Local development (minimum)

```
DATABASE_URL
APP_BASE_URL
NEXTAUTH_URL
NEXTAUTH_SECRET
ADMIN_EMAIL
PUBLIC_POSTS_PAGE_SIZE=5
HOME_RECENT_POSTS_LIMIT=12
HOME_POPULAR_CATEGORIES_LIMIT=6
UPLOAD_PROVIDER=local
UPLOAD_LOCAL_DIR=./storage/uploads
UPLOAD_PUBLIC_BASE_URL=/api/assets
```

OAuth, `CRON_SECRET`, and `BLOB_READ_WRITE_TOKEN` can stay empty for basic local blogging.

Email defaults to the console provider:

```env
EMAIL_PROVIDER=console
EMAIL_FROM="PostForge <noreply@localhost>"
```

### Production on Vercel (additional)

- Strong `NEXTAUTH_SECRET` and `CRON_SECRET`
- `APP_BASE_URL` / `NEXTAUTH_URL` set to your HTTPS domain
- `AUTH_COOKIE_SECURE=true` (HTTPS)
- Managed PostgreSQL `DATABASE_URL`
- `UPLOAD_PROVIDER=vercel-blob` + connected `BLOB_STORE_ID`; Vercel supplies OIDC at runtime
- **Do not** rely on `UPLOAD_LOCAL_DIR` on serverless — see [STORAGE_STRATEGY.md](STORAGE_STRATEGY.md)
- OAuth secrets if using social login
- Transactional email via Resend — see [EMAIL_PROVIDERS.md](EMAIL_PROVIDERS.md)

### Production on VPS (alternative)

- `UPLOAD_PROVIDER=local` with persistent `UPLOAD_LOCAL_DIR` on mounted disk
- No Blob credentials required

---

## Related documentation

- [.env.example](../.env.example) — copy-paste template
- [EMAIL_PROVIDERS.md](EMAIL_PROVIDERS.md) — console vs Resend setup
- [CREATE_A_BLOG.md](CREATE_A_BLOG.md) — setup walkthrough
- [DEPLOYMENT.md](DEPLOYMENT.md) — production checklist


### GA4 reporting in Admin

The Google Analytics events section on `/admin/analytics` reads aggregate
event counts for the last 30 complete days from the GA4 Data API. Configure
`GA4_REPORTING_PROPERTY_ID` with the numeric GA4 property ID and
`GA4_REPORTING_CREDENTIALS` with the service-account JSON as a server-only
secret. Enable the Google Analytics Data API in its Cloud project and grant
that account Viewer access to the GA4 property. The server uses the
`analytics.readonly` scope. Existing collection settings are independent of
these reporting credentials.

## PostForge Publisher MCP

Both `ARTICLE_MCP_ENABLED` and `AUTH_API_KEYS_ENABLED` must be `true` to enable machine access. Keep `ARTICLE_MCP_REQUIRE_APPROVAL=true` (default). Only literal `false` permits direct publication with the additional `articles:publish` scope. Set `APP_BASE_URL` to the canonical HTTPS origin. Use `ARTICLE_MCP_TEST_DATABASE_URL` only with a disposable migrated loopback database ending in `_test`. See the [operator guide and tool reference](article-mcp.md).

`ARTICLE_MCP_METRICS_ENABLED` defaults to true for enabled Publisher deployments. Set false to turn off the private [operational counters](analytics-events.md) and report.

## Responsive article images

REQUIRE_OPTIMIZED_IMAGES, RESPONSIVE_MEDIA_ENABLED and READER_CACHE_ENABLED default to true. See [automatic optimization, publication checks, public delivery and rollback](image-delivery.md) and [transfer reporting](media-report.md).

## Blog cover revalidation

`NEXT_PUBLIC_BLOG_COVER_REVISITS` defaults to true at build time. Set it to false to disable the scoped worker. See [image delivery](image-delivery.md) for rollback and browser support.

### Coordinated production publishing

READER_RUNTIME_URL selects the restricted application pool. READER_WRITER_URL selects the independent publication pool. READER_PRIVATE_READ_WRITE_TOKEN must belong to the dedicated production-only private store. Never provide these to previews. READER_OPERATOR_URL and READER_OPERATOR_HOST are local migration inputs only. See the [operating sequence](reader-sleep.md#production-operator).
