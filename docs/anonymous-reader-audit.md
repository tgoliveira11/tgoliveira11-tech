# Anonymous reader audit, 2026-12-26

Local production builds against disposable PostgreSQL 16, base 275fa50 and
PF-reader-v1 integration. Three published fixture posts, one tag, five
categories, separate namespace per installation and language, fixture store,
catalog reads, batch, editorial settings and lazy admin enabled. No remote
database or credentials. No estimate of production CU-hours.

## Results

Each cell gives new PostgreSQL connections / logged statements / elapsed
milliseconds including response body. One serial sample per route in each
pass, pooled connections shared across routes. The first GET starts a fresh
process after publication. Later rows in that pass can reuse prior work.
HEAD follows GET. Timings are diagnostic only. A new connection can include
driver setup in the statement count. The 307 responses from hand-built RSC
requests are excluded. Actual browser prefetch was measured separately.

| Path | First GET before → after | HEAD before → after | Repeat GET before → after |
| --- | --- | --- | --- |
| `/tags/audit-smoke` | 0/0/236 → 0/0/159 | 0/0/5 → 0/0/4 | 0/0/5 → 0/0/5 |
| `/` | 0/0/12 → 0/0/11 | 0/0/7 → 0/0/5 | 0/0/8 → 0/0/6 |
| `/privacy` | 1/3/31 → 0/0/8 | 0/0/7 → 0/0/4 | 0/0/6 → 0/0/4 |
| `/blog/unknown` | 0/2/31 → 0/0/25 | 0/2/6 → 0/0/4 | 0/2/6 → 0/0/4 |
| `/blog/2025-01-03-audit-smoke-three` | 0/2/15 → 0/0/10 | 0/0/6 → 0/0/5 | 0/0/5 → 0/0/5 |
| `/blog` | 0/0/8 → 0/0/7 | 0/0/5 → 0/0/4 | 0/0/5 → 0/0/7 |
| `/categories/ai-engineering` | 0/0/10 → 0/0/6 | 0/0/5 → 0/0/5 | 0/0/4 → 0/0/5 |
| `/tags/unknown` | 0/0/7 → 0/0/5 | 0/0/4 → 0/0/6 | 0/0/4 → 0/0/4 |
| `/rss.xml` | 0/0/23 → 0/0/29 | 0/0/2 → 0/0/2 | 0/0/3 → 0/0/2 |
| `/sitemap.xml` | 0/0/4 → 0/0/4 | 0/0/2 → 0/0/2 | 0/0/2 → 0/0/2 |
| `/search?q=Audit` | 0/1/14 → 1/2/24 | 0/1/7 → 0/1/7 | 0/1/6 → 0/1/6 |
| `/search` | 0/0/5 → 0/0/5 | 0/0/5 → 0/0/6 | 0/0/5 → 0/0/4 |
| `/tags` | 0/0/9 → 0/0/5 | 0/0/5 → 0/0/4 | 0/0/4 → 0/0/4 |
| `/categories` | 0/0/6 → 0/0/5 | 0/0/5 → 0/0/4 | 0/0/6 → 0/0/4 |

## Attribution and reproduction

- Use the CI smoke fixture and guards, PostgreSQL log_connections=on and
  log_statement=all **only on disposable synthetic data**. Capture deltas
  around each request after catalog-refresh, before visitor traffic. Run
  catalog-check, catalog-races and catalog-offline against the same two
  instances as CI. The last script starts a third instance with a TCP trap
  and no preliminary visitor warmup. It checks static aliases, article
  misses, private media references, documents and HEAD requests.
- Before the change, the first legacy miss invoked guardedRedirects and
  loadIndex (trigger guard and redirects). Article rendering loaded posts
  and assets to construct its companion. Missing article metadata and page
  shared the published slug query, then the page checked redirects. The
  writer now prepares three companions once per eligible generation.
  This shifts SQL and storage work to writes. A concurrent first request
  during preparation or failed companion write can still use SQL. Guards
  and generation checks remain authoritative. No scheduled work was added.
- Home and tag pages did not reproduce the production wakeups. Removing
  only the catalog yielded 2 statements for the tag (posts, post_tags,
  tags), 5 for home, 1 for /privacy, 2 for the article miss and 16 for the
  published article in a separate run after adding media. Removing only
  the settings snapshot yielded 1, 1, 2, 2 and 1 respectively, all reading
  blog_settings. Missing, corrupt, pending or wrong-namespace data must not
  authorize negative answers. A real redirect hit still uses SQL.
- Headless Brave with hydration, tag → article click and Back, home, blog,
  category and legacy 404 generated 88 RSC GETs and no logged connection
  or statement. This includes automatic prefetch. External requests were
  blocked. The smoke fixture disables analytics. The post-view POST returned
  disabled. If enabled, real analytics writes are outside the read guarantee.
  Session-bearing traffic, admin, previews and explicit full-text searches
  remain outside this result. PostgreSQL English text search over the full
  markdown is retained to preserve stemming, ranking and pagination.
- The shared lookup uses the existing validated schema 1 and exclusive
  namespace. It cannot independently detect replay of a complete old primary
  by an uncoordinated external writer. Keep coordinated writers, private
  uncached storage and SQL fences mandatory. No claims about live Blob
  availability, actual production flags, regional latency or Neon suspension.
- Roll back by reverting this patch (no schema migration). In an integrity
  incident disable catalog reads first, retain the SQL guards and coordinated
  writer, refresh and verify before re-enabling. Do not serve stale data.

## Candidate verification

The lookup and its test match the PostForge archive at
253440cedf9751d1ab717a55ec8e10cfa207ba75. The upstream build and isolated
reader smoke passed separately. The portfolio retains its own reader_pilot
guards, taxonomy and settings binding. No upstream SQL installer is required.

After copying the exact contract, 1,385 tests passed. Repeating the local
route matrix reproduced zero connections and statements for eligible reads,
including 88 browser RSC requests. The anonymous admin request redirected to
login with private/no-store, the blog returned CSP and a canonical link, and
a disposable signed-in user registered, listed and removed a login passkey
using a virtual authenticator in Brave. This does not test Enpass or real
production accounts.
