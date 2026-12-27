# PF-retry-v1 isolation results

Base c2f5e13, PostForge fb0ca8a4eeb55f660da28453b11af5c2650f5820. Run
`node_modules/.bin/vitest run src/modules/public/catalog-read.test.ts`.
The portfolio adapter uses its existing dedicated production token,
settings namespace and schema without embedded settings. It requires
explicit catalog reads and READER_CATALOG_RETRY=true. Remove that flag
or set it to off to restore SDK reads. No database changes.

One uncached GET, at most one further attempt on selected temporary
failures within a shared 1500 ms deadline. No retries for invalid or
pending payloads, partial responses, redirects, access denial, 404,
rate limiting or cancellation. Catalog validation runs on the final
body. Queued siblings can share work only before dispatch. A later
caller gets a fresh check. In v1, settings, companions and writers retain their
own paths. No production rollout or CU savings estimate.

## Local HTTP results

Synthetic fixtures, Next production builds, private Blob transport simulated
using Undici MockAgent and global fetch, PostgreSQL 16 statement and connection
logs. Each row aggregates serial GETs on a shared pool. Counts include driver
setup. Times are nearest-rank elapsed milliseconds including response body.
Small samples are diagnostic. The first mock wiring check missed Undici and
received an external 400 using a synthetic token. It was excluded. The runs
below used network blocking and verified mock request counts.

| Build | Object / response | Path | n | Attempts min–max | Connections | SQL | p50 | p95 | p99 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| before | catalog ok | / | 20 | 1–1 | 0 | 0 | 4.9 | 10.8 | 16.8 |
| before | catalog ok | /tags/audit-smoke | 20 | 1–1 | 0 | 0 | 3.7 | 7.4 | 9.2 |
| before | catalog ok | /blog/unknown | 20 | 1–1 | 0 | 0 | 3.1 | 4.4 | 26.6 |
| before | catalog ok | /privacy | 20 | 1–1 | 0 | 0 | 2.8 | 4.9 | 7.1 |
| before | catalog ok | /blog/2025-01-03-audit-smoke-three | 20 | 1–1 | 0 | 0 | 3.3 | 5.2 | 8.7 |
| before | catalog once | / | 20 | 1–1 | 2 | 62 | 6.0 | 13.1 | 34.1 |
| before | catalog once | /tags/audit-smoke | 20 | 1–1 | 0 | 40 | 4.9 | 6.3 | 8.6 |
| before | catalog once | /blog/unknown | 20 | 1–1 | 0 | 40 | 4.2 | 5.4 | 6.8 |
| before | catalog once | /privacy | 20 | 1–1 | 0 | 20 | 3.2 | 4.7 | 5.7 |
| before | catalog once | /blog/2025-01-03-audit-smoke-three | 20 | 1–1 | 1 | 261 | 7.9 | 9.2 | 21.0 |
| before | catalog 503 | / | 3 | 1–1 | 0 | 9 | 5.4 | 7.1 | 7.1 |
| before | catalog 503 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 6.3 | 6.4 | 6.4 |
| before | catalog 503 | /blog/unknown | 3 | 1–1 | 0 | 6 | 4.3 | 5.4 | 5.4 |
| before | catalog 503 | /privacy | 3 | 1–1 | 0 | 3 | 4.3 | 5.1 | 5.1 |
| before | catalog 503 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 8.8 | 9.2 | 9.2 |
| before | catalog 403 | / | 3 | 1–1 | 0 | 9 | 5.1 | 6.3 | 6.3 |
| before | catalog 403 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 7.9 | 8.0 | 8.0 |
| before | catalog 403 | /blog/unknown | 3 | 1–1 | 0 | 6 | 7.1 | 7.8 | 7.8 |
| before | catalog 403 | /privacy | 3 | 1–1 | 0 | 3 | 8.2 | 8.7 | 8.7 |
| before | catalog 403 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 9.7 | 10.0 | 10.0 |
| before | catalog 404 | / | 3 | 1–1 | 0 | 9 | 5.3 | 6.1 | 6.1 |
| before | catalog 404 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 7.2 | 7.5 | 7.5 |
| before | catalog 404 | /blog/unknown | 3 | 1–1 | 0 | 6 | 5.3 | 7.6 | 7.6 |
| before | catalog 404 | /privacy | 3 | 1–1 | 0 | 3 | 3.9 | 5.0 | 5.0 |
| before | catalog 404 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 8.5 | 9.0 | 9.0 |
| before | catalog 429 | / | 3 | 1–1 | 0 | 9 | 6.3 | 6.5 | 6.5 |
| before | catalog 429 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 5.2 | 6.1 | 6.1 |
| before | catalog 429 | /blog/unknown | 3 | 1–1 | 0 | 6 | 4.5 | 5.3 | 5.3 |
| before | catalog 429 | /privacy | 3 | 1–1 | 0 | 3 | 4.4 | 4.7 | 4.7 |
| before | catalog 429 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 7.7 | 8.8 | 8.8 |
| before | catalog invalid | / | 3 | 1–1 | 0 | 9 | 5.3 | 6.5 | 6.5 |
| before | catalog invalid | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 6.1 | 6.6 | 6.6 |
| before | catalog invalid | /blog/unknown | 3 | 1–1 | 0 | 6 | 4.5 | 5.3 | 5.3 |
| before | catalog invalid | /privacy | 3 | 1–1 | 0 | 3 | 3.4 | 4.5 | 4.5 |
| before | catalog invalid | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 8.6 | 8.6 | 8.6 |
| before | settings once | / | 3 | 1–1 | 0 | 3 | 4.8 | 5.2 | 5.2 |
| before | settings once | /tags/audit-smoke | 3 | 1–1 | 0 | 3 | 3.3 | 4.6 | 4.6 |
| before | settings once | /blog/unknown | 3 | 2–2 | 0 | 3 | 3.6 | 4.5 | 4.5 |
| before | settings once | /privacy | 3 | 2–2 | 0 | 3 | 4.1 | 5.8 | 5.8 |
| before | settings once | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 3 | 3.9 | 5.0 | 5.0 |
| after | catalog ok | / | 20 | 1–1 | 0 | 0 | 3.8 | 7.4 | 8.2 |
| after | catalog ok | /tags/audit-smoke | 20 | 1–1 | 0 | 0 | 2.9 | 4.3 | 4.4 |
| after | catalog ok | /blog/unknown | 20 | 1–1 | 0 | 0 | 2.9 | 4.5 | 4.6 |
| after | catalog ok | /privacy | 20 | 1–1 | 0 | 0 | 2.8 | 4.0 | 4.1 |
| after | catalog ok | /blog/2025-01-03-audit-smoke-three | 20 | 1–1 | 0 | 0 | 3.5 | 5.8 | 9.8 |
| after | catalog once | / | 20 | 2–2 | 0 | 0 | 25.2 | 26.2 | 26.8 |
| after | catalog once | /tags/audit-smoke | 20 | 2–2 | 0 | 0 | 25.0 | 27.2 | 28.1 |
| after | catalog once | /blog/unknown | 20 | 2–2 | 0 | 0 | 25.3 | 26.9 | 27.4 |
| after | catalog once | /privacy | 20 | 2–2 | 0 | 0 | 25.2 | 27.2 | 27.4 |
| after | catalog once | /blog/2025-01-03-audit-smoke-three | 20 | 2–2 | 0 | 0 | 26.0 | 28.2 | 29.5 |
| after | catalog 503 | / | 3 | 2–2 | 2 | 11 | 31.9 | 54.7 | 54.7 |
| after | catalog 503 | /tags/audit-smoke | 3 | 2–2 | 0 | 6 | 28.9 | 30.1 | 30.1 |
| after | catalog 503 | /blog/unknown | 3 | 2–2 | 0 | 6 | 26.2 | 26.4 | 26.4 |
| after | catalog 503 | /privacy | 3 | 2–2 | 0 | 3 | 24.9 | 25.1 | 25.1 |
| after | catalog 503 | /blog/2025-01-03-audit-smoke-three | 3 | 2–2 | 1 | 40 | 32.2 | 39.2 | 39.2 |
| after | catalog 403 | / | 3 | 1–1 | 0 | 9 | 5.5 | 6.8 | 6.8 |
| after | catalog 403 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 5.5 | 6.7 | 6.7 |
| after | catalog 403 | /blog/unknown | 3 | 1–1 | 0 | 6 | 5.9 | 5.9 | 5.9 |
| after | catalog 403 | /privacy | 3 | 1–1 | 0 | 3 | 4.0 | 4.7 | 4.7 |
| after | catalog 403 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 8.3 | 9.2 | 9.2 |
| after | catalog 404 | / | 3 | 1–1 | 0 | 9 | 6.2 | 7.0 | 7.0 |
| after | catalog 404 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 5.7 | 6.0 | 6.0 |
| after | catalog 404 | /blog/unknown | 3 | 1–1 | 0 | 6 | 4.2 | 5.7 | 5.7 |
| after | catalog 404 | /privacy | 3 | 1–1 | 0 | 3 | 4.6 | 4.7 | 4.7 |
| after | catalog 404 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 8.3 | 9.1 | 9.1 |
| after | catalog 429 | / | 3 | 1–1 | 0 | 9 | 5.5 | 6.3 | 6.3 |
| after | catalog 429 | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 6.3 | 6.4 | 6.4 |
| after | catalog 429 | /blog/unknown | 3 | 1–1 | 0 | 6 | 4.3 | 5.5 | 5.5 |
| after | catalog 429 | /privacy | 3 | 1–1 | 0 | 3 | 3.6 | 4.9 | 4.9 |
| after | catalog 429 | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 8.8 | 8.9 | 8.9 |
| after | catalog invalid | / | 3 | 1–1 | 0 | 9 | 5.8 | 7.0 | 7.0 |
| after | catalog invalid | /tags/audit-smoke | 3 | 1–1 | 0 | 6 | 5.3 | 6.3 | 6.3 |
| after | catalog invalid | /blog/unknown | 3 | 1–1 | 0 | 6 | 5.3 | 5.9 | 5.9 |
| after | catalog invalid | /privacy | 3 | 1–1 | 0 | 3 | 3.6 | 4.7 | 4.7 |
| after | catalog invalid | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 39 | 7.9 | 9.2 | 9.2 |
| after | settings once | / | 3 | 1–1 | 0 | 3 | 5.2 | 6.0 | 6.0 |
| after | settings once | /tags/audit-smoke | 3 | 1–1 | 0 | 3 | 3.4 | 4.4 | 4.4 |
| after | settings once | /blog/unknown | 3 | 2–2 | 0 | 3 | 3.9 | 4.7 | 4.7 |
| after | settings once | /privacy | 3 | 2–2 | 0 | 3 | 3.2 | 4.6 | 4.6 |
| after | settings once | /blog/2025-01-03-audit-smoke-three | 3 | 1–1 | 0 | 3 | 5.1 | 5.6 | 5.6 |

"once" means one 503 per incoming GET, then success. "ok" means no
injected error. The separate cold browser sequence injected one 503
across the entire run. Brave hydration, prefetch and navigation produced
88 RSC requests, 33 → 34 primary reads, 5 → 0 statements, zero new
connections after the change. Analytics disabled. Two processes passed
media withdrawal, rollback, aliases, scheduled publication and races.

A settings failure follows getBlogConfig → loadSettings → readSharedSettings
→ blog_settings. Every affected request still used one SELECT. A failed
primary instead reads the relevant public tables or redirects. Logs here
establish local causality only. No production incident is attributed to
a specific Blob failure.


## Independent settings (PF-retry-v2)

Reference 82056994d43a33060a27df1415bb3991307c174b. Same switch as above,
only with dedicated private storage, explicit reads and editorial settings
enabled. The settings object has its own publication fence and version,
independent of the editorial snapshot. Validate the ready envelope, UUID,
namespace and complete public-only fields after transport. The schema has
no separate digest or cross-object version pointer. Trust requires the
exclusive current origin, uncached reads and fenced writers. Never use a
previous value on error. Restore the SDK path by removing the retry flag;
keep all fences active.

Max two transport attempts per logical read within 800 ms for settings
(64 KiB) and 1500 ms for primary. These limits exclude SQL fallback time.
No retries of mutations, tracking or companion reads. Two distinct Next
renders on 404 paths each load settings, hence up to four settings GETs
and two SQL reads under persistent failure. No shared cache between renders.

Local production build with synthetic private transport and PostgreSQL 16.
Before = PF-retry-v1, after = settings adapter. Each mode injects at most
one 503 per specified object per incoming request for "once", or the
specified error on every read. First home row includes cold start.
Counts are logged per response for GET attempts and per sample group for
connections and statements. Latencies are nearest-rank milliseconds.
No production traffic or hosting cost extrapolation.

| Build | Injection | Route | n | Settings GET | Primary GET | New connections | SQL | Settings SQL | p50 | p95 | p99 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| before | settings once | / | 20 | 1 | 1 | 1 | 21 | 20 | 6.2 | 9.4 | 259.0 |
| before | settings once | /tags/audit-smoke | 20 | 1 | 1 | 0 | 20 | 20 | 4.8 | 6.7 | 8.9 |
| before | settings once | /blog/unknown | 20 | 2 | 1 | 0 | 20 | 20 | 4.6 | 6.5 | 29.6 |
| before | settings once | /privacy | 20 | 2 | 1 | 0 | 20 | 20 | 4.4 | 5.9 | 7.3 |
| before | settings once | /blog/2025-01-03-audit-smoke-three | 20 | 1 | 1 | 0 | 20 | 20 | 5.1 | 6.9 | 12.0 |
| before | settings ok | / | 20 | 1 | 1 | 0 | 0 | 0 | 4.0 | 5.0 | 5.1 |
| before | settings ok | /tags/audit-smoke | 20 | 1 | 1 | 0 | 0 | 0 | 3.0 | 4.2 | 4.5 |
| before | settings ok | /blog/unknown | 20 | 2 | 1 | 0 | 0 | 0 | 3.0 | 4.2 | 4.6 |
| before | settings ok | /privacy | 20 | 2 | 1 | 0 | 0 | 0 | 3.3 | 4.9 | 6.2 |
| before | settings ok | /blog/2025-01-03-audit-smoke-three | 20 | 1 | 1 | 0 | 0 | 0 | 3.6 | 4.9 | 5.3 |
| before | both once | / | 20 | 1 | 2 | 0 | 20 | 20 | 24.8 | 25.9 | 26.0 |
| before | both once | /tags/audit-smoke | 20 | 1 | 2 | 0 | 20 | 20 | 24.4 | 31.7 | 74.1 |
| before | both once | /blog/unknown | 20 | 2 | 2 | 0 | 20 | 20 | 26.1 | 27.2 | 28.8 |
| before | both once | /privacy | 20 | 2 | 2 | 0 | 20 | 20 | 24.8 | 26.3 | 27.0 |
| before | both once | /blog/2025-01-03-audit-smoke-three | 20 | 1 | 2 | 0 | 20 | 20 | 25.5 | 27.8 | 28.3 |
| before | settings 503 | / | 3 | 1 | 1 | 0 | 3 | 3 | 4.9 | 5.3 | 5.3 |
| before | settings 503 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.4 | 5.1 | 5.1 |
| before | settings 503 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 3.7 | 5.0 | 5.0 |
| before | settings 503 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 4.3 | 4.8 | 4.8 |
| before | settings 503 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 4.4 | 5.5 | 5.5 |
| before | settings 403 | / | 3 | 1 | 1 | 0 | 3 | 3 | 4.0 | 6.2 | 6.2 |
| before | settings 403 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.4 | 4.6 | 4.6 |
| before | settings 403 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 4.2 | 5.0 | 5.0 |
| before | settings 403 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 4.1 | 4.9 | 4.9 |
| before | settings 403 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 4.9 | 6.0 | 6.0 |
| before | settings 404 | / | 3 | 1 | 1 | 0 | 3 | 3 | 4.7 | 5.8 | 5.8 |
| before | settings 404 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.6 | 5.3 | 5.3 |
| before | settings 404 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 4.4 | 6.6 | 6.6 |
| before | settings 404 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 4.8 | 5.4 | 5.4 |
| before | settings 404 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 5.5 | 5.8 | 5.8 |
| before | settings 429 | / | 3 | 1 | 1 | 0 | 3 | 3 | 5.6 | 6.1 | 6.1 |
| before | settings 429 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 3.7 | 4.4 | 4.4 |
| before | settings 429 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 5.4 | 7.2 | 7.2 |
| before | settings 429 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 4.3 | 5.6 | 5.6 |
| before | settings 429 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 5.7 | 7.0 | 7.0 |
| before | settings invalid | / | 3 | 1 | 1 | 0 | 3 | 3 | 5.6 | 6.6 | 6.6 |
| before | settings invalid | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.7 | 4.9 | 4.9 |
| before | settings invalid | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 6.2 | 6.5 | 6.5 |
| before | settings invalid | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 5.0 | 5.1 | 5.1 |
| before | settings invalid | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 6.4 | 8.1 | 8.1 |
| after | settings once | / | 20 | 2 | 1 | 0 | 0 | 0 | 28.9 | 34.7 | 224.8 |
| after | settings once | /tags/audit-smoke | 20 | 2 | 1 | 0 | 0 | 0 | 32.1 | 37.9 | 39.5 |
| after | settings once | /blog/unknown | 20 | 3 | 1 | 0 | 0 | 0 | 33.1 | 41.4 | 117.1 |
| after | settings once | /privacy | 20 | 3 | 1 | 0 | 0 | 0 | 28.9 | 32.8 | 33.8 |
| after | settings once | /blog/2025-01-03-audit-smoke-three | 20 | 2 | 1 | 0 | 0 | 0 | 26.8 | 29.4 | 35.4 |
| after | settings ok | / | 20 | 1 | 1 | 0 | 0 | 0 | 5.6 | 7.8 | 7.9 |
| after | settings ok | /tags/audit-smoke | 20 | 1 | 1 | 0 | 0 | 0 | 5.0 | 8.4 | 9.3 |
| after | settings ok | /blog/unknown | 20 | 2 | 1 | 0 | 0 | 0 | 10.3 | 14.1 | 17.3 |
| after | settings ok | /privacy | 20 | 2 | 1 | 0 | 0 | 0 | 7.2 | 10.9 | 13.4 |
| after | settings ok | /blog/2025-01-03-audit-smoke-three | 20 | 1 | 1 | 0 | 0 | 0 | 6.7 | 10.4 | 16.3 |
| after | both once | / | 20 | 2 | 2 | 0 | 0 | 0 | 26.8 | 32.0 | 33.6 |
| after | both once | /tags/audit-smoke | 20 | 2 | 2 | 0 | 0 | 0 | 25.1 | 26.1 | 26.6 |
| after | both once | /blog/unknown | 20 | 3 | 2 | 0 | 0 | 0 | 26.4 | 28.4 | 30.0 |
| after | both once | /privacy | 20 | 3 | 2 | 0 | 0 | 0 | 25.8 | 27.2 | 27.2 |
| after | both once | /blog/2025-01-03-audit-smoke-three | 20 | 2 | 2 | 0 | 0 | 0 | 26.3 | 28.2 | 28.7 |
| after | settings 503 | / | 3 | 2 | 1 | 1 | 4 | 3 | 26.9 | 55.9 | 55.9 |
| after | settings 503 | /tags/audit-smoke | 3 | 2 | 1 | 0 | 3 | 3 | 26.4 | 27.1 | 27.1 |
| after | settings 503 | /blog/unknown | 3 | 4 | 1 | 0 | 6 | 6 | 47.5 | 48.7 | 48.7 |
| after | settings 503 | /privacy | 3 | 4 | 1 | 0 | 6 | 6 | 48.7 | 48.8 | 48.8 |
| after | settings 503 | /blog/2025-01-03-audit-smoke-three | 3 | 2 | 1 | 0 | 3 | 3 | 26.2 | 27.5 | 27.5 |
| after | settings 403 | / | 3 | 1 | 1 | 0 | 3 | 3 | 6.7 | 7.5 | 7.5 |
| after | settings 403 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.8 | 5.1 | 5.1 |
| after | settings 403 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 8.9 | 9.0 | 9.0 |
| after | settings 403 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 6.1 | 6.1 | 6.1 |
| after | settings 403 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 5.7 | 9.8 | 9.8 |
| after | settings 404 | / | 3 | 1 | 1 | 0 | 3 | 3 | 5.8 | 7.4 | 7.4 |
| after | settings 404 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.7 | 4.9 | 4.9 |
| after | settings 404 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 4.9 | 5.8 | 5.8 |
| after | settings 404 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 5.1 | 5.6 | 5.6 |
| after | settings 404 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 5.6 | 6.8 | 6.8 |
| after | settings 429 | / | 3 | 1 | 1 | 0 | 3 | 3 | 5.0 | 5.2 | 5.2 |
| after | settings 429 | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.3 | 4.6 | 4.6 |
| after | settings 429 | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 5.7 | 6.0 | 6.0 |
| after | settings 429 | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 4.6 | 5.3 | 5.3 |
| after | settings 429 | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 10.8 | 16.9 | 16.9 |
| after | settings invalid | / | 3 | 1 | 1 | 0 | 3 | 3 | 5.4 | 5.5 | 5.5 |
| after | settings invalid | /tags/audit-smoke | 3 | 1 | 1 | 0 | 3 | 3 | 4.7 | 6.7 | 6.7 |
| after | settings invalid | /blog/unknown | 3 | 2 | 1 | 0 | 6 | 6 | 6.2 | 6.5 | 6.5 |
| after | settings invalid | /privacy | 3 | 2 | 1 | 0 | 6 | 6 | 4.8 | 5.1 | 5.1 |
| after | settings invalid | /blog/2025-01-03-audit-smoke-three | 3 | 1 | 1 | 0 | 3 | 3 | 5.5 | 6.5 | 6.5 |

On the final build, both transient failures together cost two requests
per object and zero SQL on RSS, sitemap, llms.txt and llms-full.txt.
Persistent primary failure used two GETs then live queries. An independent
new revision disabling RSS returned 404 after retry. A pending revision
required one authoritative settings SELECT. Ready restoration returned
200 without SQL. Two processes passed the existing withdrawal, scheduled
publication, redirect and concurrent write checks. A browser run after
media setup logged 61 RSC requests and no database connection or SQL.
The local analytics fixture is disabled. Authentication used a synthetic
user and virtual passkey. No real identities or remote Blob were needed.

Reproduce the contract checks with
`node_modules/.bin/vitest run src/modules/public/{catalog-read,settings-revision}.test.ts`.
For transport experiments, mock both the SDK Undici dispatcher and fetch,
deny outbound requests, use synthetic credentials and a fresh disposable
database, and count SQL using PostgreSQL statement and connection logs.
Measure the HTTP pass separately from fixture setup and browser startup.
