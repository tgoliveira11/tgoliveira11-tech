# Reader sleep study

Review only. Reference 144f8bec7ea8ba38136833b27a6913111fd3c9c1, Next.js 16.5.3, Node 26, PostgreSQL 16. [Stage one](reader-pilot.md) introduced several independent options. Use only the six deployed controls below for the baseline. No hosted requests, data copies, migration, new provider, capacity change, refresh job or production observer are part of this test.

## Decisions and consistency boundaries

The following baseline applies with READER_CATALOG=false. The [guarded editorial catalog](#guarded-editorial-catalog) below supersedes only the listed reads when explicitly enabled.

1. Keep one dynamic root with its nonce, session provider, authentication, cookies and analytics. The public route groups share PublicPageFrame. Both generate metadata and the page using the same request-scoped React cache. Next also renders the not-found boundary on a successful document. It must use the same resolver. A shared layout that always queried settings defeated the independent routes. No public URL changed.
2. The profile group, robots.txt and profile.json use the settings projection when configured. READER_EDITORIAL_SETTINGS=true separately extends the same seven fields to editorial pages, documents and post-view settings. It never projects actual analytics events. Keep this extra switch off if origin reads cost more than the avoided SQL. The professional data, PDF and images already come from repository files. The profile routes remain dynamic where user context is required. The normal SQL reader remains authoritative on missing, malformed, incompatible, pending and unavailable projections. Keep the old READER_PUBLIC_SETTINGS fixture override unset. Private settings, session, tokens, personal consent, preferences, analytics events and drafts are never projected. The site-wide analytics switch remains effective.
3. Home and About use current editorial selections. Articles, tag and category details, index pages, feeds, llms.txt, llms-full.txt and sitemap depend on actual publication eligibility. They retain SQL and stage-one batching. Rendering from the last successful export could expose a withdrawn article. Search keeps native GET, the enhanced form and PostgreSQL ranking. Do not store terms. The static legacy map takes precedence. Unknown paths use the redirect table with no new cache key.
4. Preserve visible analytics and post-view validation, session checks, key revocation, rate limits, approval and auditing. Auth, admin, MCP, previews and telemetry never read a projected user or response. A session or an editorial link can still wake SQL. RSC alone does not identify speculative work.
5. The secondary prefetch option targets the article neighbors, blog returns, article author, search listing links and case breadcrumb. It leaves primary professional navigation and user-initiated GETs intact. Keep it independent from the settings option. A disabled prefetch can shift work to the next tap. Measure both.
6. Home uses a preloaded responsive portrait. The portfolio uses fixed-dimension local SVG and WebP previews. Experience, case index, recruiters and resume use repository content. Retain existing URLs, alt text, native lazy loading, PDF and social links. No immutable public copies of uploads. Each original and each 480, 768, 1200 or social derivative checks live ownership and visibility. The original now also requires an active reference for anonymous delivery. Admin-only access to detached assets stays private. Check historical content with missing HTML caches or nonstandard references before rollout. An old standalone upload URL is not proof of publication.

### Writer boundary

The settings projection is deliberately narrower than an editorial export. No production writer for blog_settings exists in this tree. SQL fixtures, operators and imports can bypass application callbacks. Do not enable a projection until all writers honor its fence and the database role design has been reviewed. The sample guard is deliberately outside Drizzle and refuses a non-fixture database. The fixture owner can change a trigger. Never grant this permission to a web request role.

- Install the guard before creating the first artifact. Reserve a fresh random UUID per database and environment. Never copy an enabled namespace into preview, a restore or another branch. Isolate the private store and protect its write credentials. A restored database must start with the option off and a new namespace.
- The only coordinated settings writer is publish in scripts/reader-pilot/settings-writer.mjs. Validate an allowlisted patch. Take a table lock, verify guard and binding, atomically replace the private origin object with a unique pending fence, then mutate SQL in a transaction. The guard prevents uncoordinated updates, deletions and truncation. Changes to the guard are transactional. A failed fence stops the write. An abort after fencing leaves SQL authoritative.
- After commit, take the publication lock, verify the generation, re-read only the seven allowed public keys and validate the complete document. A JSON null represents a missing row. Missing schema fields are invalid. Atomically replace the exact pending object by ETag. Each emission has a unique ID. A competing commit supersedes old work. A failed promotion stays on the SQL path. Re-run the writer with an empty patch to repair from committed state. A deployment cannot repair a missing guard.
- Local atomic rename simulates a shared origin for two processes. The private adapter requests origin reads and conditional writes. Prove read-after-write consistency, ETag behavior under delayed writes, token isolation, lock duration, cost and latency on an approved isolated provider before any production use. Local timings omit that network. If an origin can return a previous ready object, the protocol is unsafe. Never substitute a CDN TTL, instance memory or an unawaited callback.
- Admin actions, MCP review, scheduling, taxonomy changes, deletion, media and imports continue through the existing visibility queries and src/modules/admin/revalidate-public.ts where applicable. A direct SQL change can skip hooks. Existing fixture-only revision caches still require live SQL and are excluded. No article or media response cache is introduced. A post may affect both slugs, all listing pages, recommendations, tags, categories, discovery, metadata, social images and derivatives. Re-read current state after each change. Scheduled rows require the existing publication transition and future timestamps are ineligible. Keep editorial caching blocked until every writer, time transition, CDN and client history boundary can be certified. Previously delivered bytes cannot be recalled.

## Reproduce locally

Use clean worktrees and disposable loopback databases as in [the fixture procedure](reader-pilot.md#reproduction). Run npm ci, the migrations and the synthetic professional seed. Include reader-pilot/install.sql only for the consistency test's transaction witness. Do not turn on either revision cache. Use a separate article_mcp_test for the MCP/media integration suite. Avoid local provider credentials. Use unique ports and APP_BASE_URL and NEXTAUTH_URL matching each process. No production data is needed.

~~~sh
export READER_BATCH=true READER_FEEDS=true READER_LAZY_ADMIN=true READER_SEARCH_NAVIGATION=true
export READER_LINK_PREFETCH=off READER_TOPIC_PREFETCH=off
export PUBLIC_POSTS_PAGE_SIZE=2 EMAIL_PROVIDER=console AUTH_COOKIE_SECURE=false
export ADMIN_EMAIL=pilotadmin@example.com EMAIL_VERIFICATION_SEND_ON_REGISTER=false
unset READER_PUBLIC_SETTINGS READER_PAGE_CACHE READER_DOCUMENT_CACHE
~~~

Build reference and candidate with npm run build. Copy the updated observer only into the reference tree. Use the local-only preload documented in stage one, recording stdout in a separate private log per process. Reference on 3198 uses the six controls only. For candidate, run the following **only against site_audit_smoke on 127.0.0.1**. Prepare the private logs directory before redirecting output.

~~~sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/reader-pilot/settings-guard.sql
export READER_SETTINGS_NAMESPACE=$(node -p 'crypto.randomUUID()')
export READER_SETTINGS_STORE=fixture READER_SECONDARY_PREFETCH=off
export READER_REQUEST_TAXONOMY=true READER_PARALLEL_SEARCH=true
node --import tsx scripts/reader-pilot/settings-writer.mjs
~~~

Start candidate on 3199 and 3200 using the same synthetic workspace. Set PILOT_PLAYWRIGHT and PILOT_CHROME to the external local Playwright module and Chromium binary. Use WebKit for mobile. Run serially so unrelated SQL cannot enter a measured session. Neither browser route interception nor the local Speed Insights stub represents field caching.

~~~sh
node --test scripts/reader-pilot/{windows,suspension}.test.mjs
node --import tsx scripts/reader-pilot/settings-check.mjs
node scripts/reader-pilot/consistency.mjs
node scripts/reader-pilot/profile.mjs "$BASE_LOG" "$PILOT_LOG"
node scripts/reader-pilot/http.mjs 500
node scripts/reader-pilot/http.mjs 500 8 10 11 14 20 27 32
PILOT_EXTENDED=true node scripts/reader-pilot/browser.mjs 60 > "$BROWSER_LOG"
node scripts/reader-pilot/summary.mjs "$BROWSER_LOG" "$BASE_LOG" "$PILOT_LOG"
node scripts/reader-pilot/journeys.mjs "$BASE_LOG" "$PILOT_LOG"
node scripts/reader-pilot/search.mjs
node scripts/reader-pilot/sleep.mjs
PILOT_OUTAGE_BATCH=true node scripts/reader-pilot/outage.mjs
node scripts/reader-pilot/author.mjs
~~~

Run the author flow last on a fresh fixture. The network outage relay uses 3204. For an independent prefetch comparison run two additional copies of the same build on 3205 and 3206 with the six controls, no projection, and READER_SECONDARY_PREFETCH=off only on 3206. Run PILOT_ROUNDS=20 node scripts/reader-pilot/secondary.mjs "$DEFAULT_LOG" "$DEFERRED_LOG". This applies Chromium emulation of 150 ms latency and 200,000/95,000 bytes per second down/up. For a dedicated one-hour baseline observation run node scripts/reader-pilot/quiet.mjs on otherwise unused ports 3201 and 3202. Do not health-check them. Keep the second tab open for 30 minutes with a foreground switch halfway through. Timer waits perform no SQL.

## Operational accounting

Use UTC, completed operations and an explicit deployment boundary. Retrieve the latest state strictly before the window, include only successful transitions for the main endpoint and keep previews, deploys, release checks and gaps separate. Split discontinuous windows before analysis. A zero timeout field denotes a provider default in this study. A precise idle timeout cannot be reconstructed from hourly billing. A 300-second sensitivity case is illustrative only.

- Run node scripts/reader-pilot/windows.mjs "$LOG" 300 on each complete, unsampled loopback trace. This unions SQL execution intervals through the timeout tail and recalculates the union after removing each family. Marginal savings overlap. Never sum them. The matrix retains request transport, first operation counts and estimated serialized row bytes. Bot and HEAD signals are proxies for metadata. HTML and metadata can share a read. Without query timestamps earlier traces use approximate request starts. Exclude incomplete observations from certification.
- Run node scripts/reader-pilot/suspension.mjs sanitized.json with UTC from and to strings, events containing at and action (start_compute or suspend_compute), and optional visits, cuSeconds and otherMonthlyUsd. Include the preceding state. The report clips both boundaries and uses only complete gaps for the median and maximum. Keep unknown costs null. Consumption never supplies a synthetic endpoint state.
- Compare comparable traffic at 24 hours, 72 hours and seven days after an authorized rollout. Group production by deployment, domain, route, traffic class and hour. Use CDN and function counts separately. Check preview database bindings, CI services, synthetic monitors and direct clients if active periods lack HTTP. No polling or keepalive. Measure egress per 1,000 equivalent reads and starts per 1,000 actual visits. Count database storage, Blob origin operations and transfer, builds, functions, CDN, invalidation and telemetry alongside compute. Budget at the supplied rate is average daily CU-hours times 31 times USD 0.106. Do not infer suspension from CU-hours.

## Evidence and limits

The following is a synthetic loopback experiment. Results include requests for secondary resources observed during each interval. The fixture does not reproduce the production catalog, external clients, live uploads or a remote store. A repeated pass warms the process. Browser interception disables the HTTP cache. Counts include driver initialization in journeys and exclude it in browser summaries. Row sizes estimate serialized results, not provider egress.

| Fresh JS journey | SQL before / after | Estimated bytes before / after | Modeled windows before / after |
| --- | ---: | ---: | ---: |
| Home, experience, projects, recruiters, resume | 16 / 4 | 3095 / 1523 | 1 / 1 |
| Experience, projects, recruiters, resume, portfolio | 23 / 0 | 3013 / 0 | 1 / 0 |
| Article, tag, category, pagination, search and history | 45 / 33 | 12678 / 9787 | 1 / 1 |
| Robots and profile JSON | 2 / 0 | 262 / 0 | 1 / 0 |
| RSS, sitemap and both AI documents | 26 / 26 | 7552 / 7552 | 1 / 1 |

Forty traces cover both builds, JS modes and passes. The independent flows had zero SQL on all candidate passes. A separate TCP relay recorded no connection for the professional circuit, documents and PDF. With an artificial 750 ms wake penalty, Home took 814 ms, blog 25 ms and tag 14 ms. Only the first connection pays that simulated delay. No hosted suspension was induced.

### Priorities

The baseline mixed trace contained 137 operations, one 318.48 s window and 77,902 estimated bytes. Line numbers refer to this revision. Families are exclusive in the observer. A prefetch can include settings reads. The first operation by request and normalized route is in the windows report matrix.

| Cause and starting point | Operations | Marginal time removed | Estimated bytes | Decision |
| --- | ---: | ---: | ---: | --- |
| Settings on profile pages, src/modules/public/blog-config.ts:42 | 79 | 33 ms | 10349 | High confidence from isolated removal. Medium to high coordination cost. Project public keys only. |
| Live discovery, src/modules/public/public-posts.repository.ts:83 and document handlers | 22 | 5 ms | 7028 | High visibility risk and high cost. Keep current reads. |
| Driver type setup on cold pools | 5 | 0 | 49085 | Highest bytes. Avoid unnecessary connections. Do not keep the pool awake. |
| HTML including article and archive, public-posts.repository.ts:105 and :190 | 26 | 0 | 8495 | High confidence in live eligibility requirement. Use request-local reuse. |
| Other speculative requests, article and listing links | 5 | 0 | 2945 | Medium attribution confidence. Low-cost independent switch. |

By estimated bytes the order is driver, settings, HTML, documents, prefetch. Media authorization (src/modules/assets/assets.repository.ts:63), authenticated session and externally initiated jobs were not dominant in this fixture. Their production share is unknown. The modeled settings benefit rises to an entire window only for a separated professional visit. A busy stream of tag views can erase that benefit.

### Regression checks

- 33 HTTP cases × 500 alternating pairs matched on status, redirect, MIME and normalized visible content, canonical, Open Graph, links, images and structured data where applicable. Seven p95 values exceeded the 5% limit on the first run. All seven were within the limit on a separate 500-pair run starting in reverse order. Category detail was 9.08 / 9.58 ms and then 7.83 / 8.12 ms. Keep both samples.
- 60 fresh pairs per device produced 6900 / 2280 SQL operations, 4020 / 0 attributed to prefetch and 1756140 / 1034400 estimated bytes. Zero here applies only to these specific journeys. Mobile search p95 rose from 22.60 to 26.46 ms, desktop experience from 47.89 to 51.63 ms and desktop tag navigation from 99.54 to 105.86 ms. Hold rollout for any reproducible increase over 5%. Accessibility tree and screenshot checks cover the first pair. They do not replace human screen reader testing.
- Separate mobile network experiment, 20 pairs per destination, secondary switch alone. Speculative SQL fell from 380 to 180. Neighbor, blog return and search listing p95 in ms changed from 266 to 265.8, 457.5 to 440.7 and 457.5 to 439.1 respectively.
- Native and enhanced search passed on both engines. The local collector checked 1077 anchors on 40 routes and 19 click events. Two server processes reflected draft, future date, due, rollback, rename, withdrawal and restoration in 59–151 ms. Browser admin transitions including scheduling, publication, rename, withdrawal and republication took 122–149 ms. Separate admin and anonymous sessions passed. The MCP HTTP and media integration tests run independently. These are sampled observations, not a five-second guarantee under all failure modes.
- Under abrupt SQL disconnect six independent routes returned 200. A concurrent live request exceeded the 15 s test deadline. Retain that failure. For diagnosis only, repeat with PILOT_OUTAGE_TIMEOUT_MS=60000 and PILOT_OUTAGE_BATCH=true. All five mutable routes failed closed with 500 in 78–18054 ms and returned 200 after reconnection, taking up to 7696 ms to recover. Do not serve stale content to speed up recovery. Review reconnection backoff before rollout.

## Rollout and reversal

1. No deployment is authorized by this study. Leave new options unset. Even with them unset the route grouping and active-reference checks apply. Compare historical uploads and rollback compatibility first. Preserve active-reference enforcement in any rollback target. Require separate approval for changes to roles, guards, origin or hosting.
2. Before rollout test a dedicated private store with READER_SETTINGS_ORIGIN set to the exact HTTPS origin matching https://<store>.private.blob.vercel-storage.com. Validate the writer constraints above, verify worst-case latency and model the additional origin reads. Run a real isolated suspension exercise and review accessibility manually. Stop if net cost increases, authorization changes, stale content appears or a reproducible p95 regression exceeds 5%.
3. After approval canary one option per deployment. Start with request taxonomy, then parallel search, then secondary prefetch. Enable profile settings after provisioning a pending fence, matching guard binding and verified initial publication. Evaluate editorial settings separately after that. Inspect p75 LCP, INP and CLS separately by device and visit type. Preserve better existing values and require at most 2500 ms, 200 ms and 0.1 respectively. Use the accounting windows above.
4. For ordinary regressions unset the affected option and redeploy the last verified safe build. For suspected exposure stop affected traffic and writers first. Fence the origin, disable projected reads, drain old instances, purge shared copies and invalidate the namespace. Restore live checks, verify anonymous and authenticated responses, conditional requests, redirects and withdrawals across instances before reopening. Remove guard infrastructure only after every reader is off and verified. Preserve audit records and rotate compromised credentials.

## Larger independent replication

120 new pairs per device. SQL dropped from 13,800 to 4560 across 240 sessions per build. Estimated result bytes per 1000 matching sessions fell from 14,634,500 to 8,620,000. Live traffic can have a different mix. The three initial browser flags did not recur. Desktop resume exceeded the threshold in this run. Durations in milliseconds, rounded after computing quantiles.

| Device | Page or action | Reference p50 / p95 | Candidate p50 / p95 |
| --- | --- | ---: | ---: |
| mobile | home | 78.99 / 85.69 | 79.30 / 84.59 |
| mobile | experience | 39.17 / 43.76 | 37.27 / 43.38 |
| mobile | projects | 44.79 / 49.01 | 43.03 / 47.37 |
| mobile | resume | 57.15 / 63.61 | 55.91 / 61.89 |
| mobile | recruiters | 51.86 / 59.07 | 50.47 / 55.29 |
| mobile | blog | 60.19 / 69.58 | 61.18 / 68.89 |
| mobile | tags | 53.06 / 59.35 | 54.26 / 61.45 |
| mobile | search | 41.11 / 48.18 | 39.79 / 45.15 |
| mobile | navigation | 27.90 / 32.26 | 28.15 / 32.91 |
| mobile | submit search | 19.65 / 29.66 | 19.34 / 27.87 |
| mobile | topic | 59.69 / 74.19 | 61.93 / 73.96 |
| desktop | home | 82.11 / 91.47 | 82.78 / 90.11 |
| desktop | experience | 40.33 / 52.83 | 40.53 / 48.33 |
| desktop | projects | 49.35 / 55.50 | 48.40 / 54.94 |
| desktop | resume | 56.65 / 63.19 | 56.66 / 66.89 |
| desktop | recruiters | 57.74 / 66.18 | 56.29 / 64.55 |
| desktop | blog | 62.89 / 69.27 | 62.69 / 70.32 |
| desktop | tags | 60.13 / 68.11 | 59.65 / 68.64 |
| desktop | search | 57.67 / 67.43 | 57.30 / 65.64 |
| desktop | navigation | 22.27 / 30.49 | 23.06 / 30.83 |
| desktop | submit search | 20.39 / 27.18 | 20.36 / 27.39 |
| desktop | topic | 70.13 / 107.25 | 69.61 / 107.21 |

A further desktop sample of 60 pairs put resume at 60.80 / 60.87 ms but flagged search submission (25.23 / 26.94) and topic navigation (81.90 / 103.85). Home p75 laboratory LCP in the larger replication was 43 / 45 ms on mobile and 72 / 68 ms on desktop. Desktop CLS was zero. Field INP and field quality remain unverified. Keep the rollout on hold. All browser timing samples above precede the separate editorial settings option.

## Database-first verification

Repeat settings-check, journeys and sleep with READER_EDITORIAL_SETTINGS=true on both candidate processes and the harness. Keep the reference unchanged. The harness rejects any settings SELECT on the candidate when the fixture is ready. Missing promotion, rollback, corruption, racing writers and delayed replay were exercised against both blog and profile URLs. A unit test verifies SQL fallback. Repeated HTTP contract checks covered all 33 cases.

| Fresh JS run | Reference SQL | Candidate SQL | Estimated bytes before / after | Remaining first read |
| --- | ---: | ---: | ---: | --- |
| Recruiter including Home | 18 | 3 | 3342 / 1392 | Home posts, followed by categories and post tags |
| Institutional | 25 | 0 | 3250 / 0 | None |
| Reader including search | 45 | 26 | 12663 / 8870 | Posts or taxonomy depending on route |
| Robots and profile | 2 | 0 | 260 / 0 | None |
| Discovery | 26 | 22 | 7548 / 7028 | Current posts in each document |

All 20 candidate passes avoided blog_settings SQL. The TCP relay recorded no connection across experience, projects, recruiters, resume, portfolio, contact, skills, products, open source, PostForge MCP documentation, robots, profile and PDF. Home, blog and tag were positive controls. This additional option reduces SQL volume on a live request without eliminating that activation. Each projected request may now require a remote read. Never count those saved statements as separate idle windows.

A separate baseline process observed for 3,600,017 ms received no traffic and emitted zero observed SQL. Another baseline process with a 30-minute tab and foreground switch at 15 minutes emitted 17 initial operations and zero after the first minute. This isolates application behavior, not provider suspension or unrelated clients.

## Guarded editorial catalog

READER_CATALOG defaults to false. No production schema or store has been provisioned. The experiment moves reads to a private, shared object. It does not make HTML, cookies or authentication cacheable. The independent settings projection remains necessary for zero-SQL documents.

### Boundaries

- Home and About use the same published cards. The writer uses existing filtered, ordered card batches, canonical tags and editorial categories. Home still applies its selected-slug order and limit. The indexes, filtered tag and category pages, empty results and pagination use the same generation. No arbitrary visitor keys are written. Blog listings and filters now use the same ordered cards. Article bodies, search, analytics events, discovery feeds, redirects, previews and admin remain outside this projection.
- Every request reads the latest private object directly. React may coalesce reads within a render. A strict schema, namespace, version and checksum reject partial or incompatible objects. The checksum detects corruption. Origin permissions and conditional replacement protect authenticity and ordering. Never use a public CDN, an eventually consistent replica, stale fallback or a shared namespace across deployments with incompatible schemas.
- Original and derived images can reuse only a unique storage key joined to the owning published post and its active cover. Recheck the current generation before consulting bytes or matching an ETag. Unlisted images still go through SQL. A withdrawn image can therefore wake the database to verify access. No article body, private file, access key or user session is exported. A valid logged-in session can still require SQL.
- New reads starting after a successful fence see pending or newer state. Responses already in flight, rendered browser history and downloaded bytes cannot be recalled. Pending, corrupt, missing or unavailable objects fall back to live reads. If both sources fail, never use an older catalog. A catalog exceeding 1000 cards or 2 MiB stays pending. Future-dated published rows also keep it pending until a later refresh. Scheduled drafts remain invisible until their normal publication transition.

### Write and recovery protocol

1. Before a protected mutation the writer takes a transaction advisory lock, verifies five always-on triggers and the database-to-object binding, then conditionally replaces the object with a unique pending generation. If fencing fails the mutation aborts. The guard accepts only the recorded transaction ID. Raw writes and truncation outside the coordinator fail. Repository writes and MCP transactions use this protocol. Direct imports and maintenance scripts must be adapted to catalogTransaction or run during a controlled offline interval. Never bypass the guard while a reader is enabled.
2. After commit the writer rebuilds from current SQL. A second transaction locks, checks the committed generation and promotes only over the matching pending object. A concurrent edit supersedes previous work. A rollback, process exit or promotion failure may leave a pending fence. Keep serving SQL and repair by rebuilding from committed rows with an empty coordinated transaction. Never replay a saved payload or retry a committed write to repair the catalog.
3. Before any separately authorized rollout, validate on isolated infrastructure the exact private origin, read-after-write semantics, conditional writes, restricted credentials, database roles and all import paths. Reserve a fresh namespace, pre-create a pending reader-catalog/{namespace}.json and bind its exact private URL in reader_pilot.catalog. Restrict binding changes and guard DDL to trusted operators. Require a trusted writer and prevent arbitrary SQL under its identity. The fixture uses an owner and is not a production permissions model. Verify the current release on every writer before admitting readers. A restore needs a new namespace.
4. Measure private object reads per page and per image and rebuild cost per write including drafts. Compare against observed suspension and total costs. No additional polling, scheduled rebuild or new subscription. For reversal stop writers, fence the catalog, drain readers, unset READER_CATALOG on readers, verify SQL visibility and withdrawal, then retire guards before reverting writers. Never roll back to an old ready object.

### Reproduction and evidence

Use a fresh loopback seed with install.sql, settings-guard.sql and then catalog-guard.sql. The CI job contains the complete commands. Set READER_BATCH=true, READER_SETTINGS_STORE=fixture, a fresh READER_SETTINGS_NAMESPACE, READER_EDITORIAL_SETTINGS=true, READER_CATALOG=true, READER_CATALOG_READS=true and PUBLIC_POSTS_PAGE_SIZE=2. Run settings-writer.mjs and catalog-refresh.mjs with node --import tsx. Start candidates on ports 3199 and 3200. Run catalog-check.mjs, catalog-races.mjs and catalog-offline.mjs with the same loader. The checks mutate synthetic rows and require a clean database. Drop the disposable container after testing.

The original seven-page experiment below predates the blog extension. See the [updated circuit](#expanded-reader-circuit) for current checks.

The disconnected process refused and counted TCP attempts. Home, both indexes, both detail pages and their second pages, one original and all three WebP widths returned 200 with zero attempts. A separate sleeping relay confirmed the blog still opens a connection. Two processes verified withdrawal including an old validator, rollback, a future publication, concurrent edits, stale promotion rejection, tag rename and category reassignment. The admin browser flow also passed with catalog writes enabled.

For the paired browser check, use the same build and settings projection on port 3198 with only READER_CATALOG disabled. Enable the observer for both processes and run node scripts/reader-pilot/catalog-browser.mjs "$BASE_LOG" "$PILOT_LOG". Use the six original controls plus stage-two navigation flags as above. Each row is one seven-document synthetic circuit including scrolling and secondary resources. Visible text matched. Driver startup may affect absolute counts.

| Browser | JavaScript | SQL without catalog | SQL with catalog |
| --- | --- | ---: | ---: |
| WebKit 390 px | Off | 26 | 0 |
| WebKit 390 px | On | 29 | 0 |
| Chromium 1280 px | Off | 27 | 0 |
| Chromium 1280 px | On | 27 | 0 |

The local file origin simulates shared state only. See the separate hosted validation below. This does not certify remote store consistency, billed savings, field performance or actual Neon suspension.

## Isolated hosted validation, December 21, 2026

A separate Vercel project, private Blob store in iad1 and Neon project in us-east-1 used three synthetic posts, one synthetic image and an isolated namespace. No production traffic or credentials were used. A disposable deployment copy changed the two production environment predicates to preview and applied the reader flags. The default branch deployment settings were untouched. A separate trusted process used the repository writer against the lab. The disposable SQL guards checked the lab database instead of the local fixture name. The protected preview used the store ID and OIDC. The hosted trial did not run the full admin and MCP suite or validate production database roles.

Two issues surfaced. Blob GET returned a mixed-case DNS name while PUT used lowercase. Normalize only host casing and keep the rest of the URL exact. A compressed GET returned a weak ETag, causing the first attempted withdrawal to abort before mutation. Acquire the strong validator from metadata and retain the original conditional write. With both corrections the withdrawal removed the card on Home and both detail pages and the prior image returned 404. Restoration returned the card and image.

### Compute evidence

UTC events from the lab endpoint, no SQL health checks. Neon completed automatic suspension at 21:11:15. Seven documents and four images returned 200 and Vercel MISS between 21:11:33 and 21:11:47. WebKit at 390 px and Chromium at 1280 px then loaded the seven documents with JavaScript, scrolling and secondary resources. The first pair made 331 same-origin requests including 88 RSC requests. A second pair with aggregate Blob read markers made 328 including 88 RSC requests. No HTTP errors were recorded. Browser routing disabled HTTP caching, blocked other origins and disabled service workers. The endpoint remained idle through both pairs. A positive control on /blog at 21:14:29 produced a start at 21:14:31, completed at 21:14:32. The observed uninterrupted suspended interval was 196 seconds. The lab compute was configured at 1 CU. This is a functional check, not a production cost comparison.

### Incremental cost sensitivity

The instrumented preview produced 58 public settings reads and 22 catalog reads in 14 document visits. This includes speculative traffic and cover checks. The store listed 300 and 5452 bytes respectively. One marker per SDK read is not a billing counter. At this mix, 1000 document visits imply approximately 5714 reads and 9.81 MB of uncompressed payload. The first improvement to investigate is repeated settings reads during speculative navigation.

Illustrative gross USD per 1000 document visits before allowances, using [Blob prices](https://vercel.com/docs/vercel-blob/usage-and-pricing) and the [regional pricing range](https://vercel.com/docs/pricing/regional-pricing). Model one simple operation and one CDN request per read, all origin misses. Use USD 0.40 and 2.00–3.20 per million respectively, plus USD 0.05 and 0.06–0.43 per decimal GB for Blob and origin transfer. These scenarios are sensitive to region, compression and charging rules.

| Catalog bytes | Estimated read cost per 1000 visits |
| ---: | ---: |
| 5452 | 0.015–0.025 |
| 50000 | 0.022–0.059 |
| 200000 | 0.048–0.172 |

At USD 0.023/GB-month the two synthetic objects together cost under USD 0.000001 per month to store. Each successful single-part fence and promotion pair adds two advanced writes at USD 5 per million plus a metadata read. Excludes incremental function execution, extra rebuild SQL, media bytes, builds, observability and credits. The billing API had no settled charge during this trial. Do not infer a zero bill, net savings or the production monthly target. Validate the real catalog size, origin consistency, write activity and effective price before enabling.

### Expanded reader circuit

Use the same fixture build on ports 3198 and 3199 with catalog reads on. Set READER_PROFILE_PREFETCH=off only on 3199. Run the browser comparison above with PILOT_COMPARE_PREFETCH=true. The eleven documents include Home, blog pages one and two, both blog filters, both taxonomy indexes and two pages per taxonomy. The article detail is now the positive database control. The hosted suspension result above covers the earlier circuit only.

| Local JS circuit | Settings before → after | Catalog before → after | Speculative RSC before → after |
| --- | ---: | ---: | ---: |
| WebKit 390 px | 45 → 11 | 22 → 22 | 68 → 0 |
| Chromium 1280 px | 45 → 11 | 17 → 17 | 68 → 0 |

Both variants recorded zero SQL. Without JavaScript the settings count stayed at eleven per browser. The disconnected test covers eleven documents and four images. For SQL parity, start a third process on 3201 with READER_CATALOG=true and READER_CATALOG_READS=off and run
`PILOT_SHADOW=true node scripts/reader-pilot/http.mjs 2 0 8 10 11 12 13 14 29 31 32`.

### Controlled rollout gates

Hold production until all checks pass and a deployment is authorized. Record the commit, namespace, guard version, operator and rollback deployment in the private change record.

1. Rehearse with a production-equivalent isolated private store. Reject public access, preview credentials and mismatched bindings. Confirm immediate visibility of pending writes from every serving region and rejection of stale conditional writes. Test backup restoration with a fresh namespace. Audit detached historical media. Never execute fixture SQL against production.
2. Validate least-privilege roles and a reviewed migration separately. Pause mutations, drain old writers, install guards and pending bindings, then start coordinated writers with READER_CATALOG=true and READER_CATALOG_READS=off. Verify admin, MCP, scheduling, imports and maintenance paths including failure and recovery before resuming writes. Compare rebuilt objects against committed public SQL and confirm withdrawal with old validators.
3. Repeat the expanded circuit on isolated hosted infrastructure. Observe idle state through the Neon control plane without SQL probes. Verify the article wakes compute. Require zero unexpected SQL, no visibility differences, passing navigation and performance gates and a positive net saving at the conservative estimate.
4. After approval, route a restricted canary to READER_CATALOG_READS=true with identical writer bindings. Compare against SQL controls. Review errors, pending duration, active CU-hours and incremental charges at 24 and 72 hours before expanding. Stop immediately on stale content, authorization mismatch, blocked publishing or unexpected cost.
5. For routine rollback set reads off and drain prior readers while keeping writers coordinated. For suspected stale exposure pause traffic and writes, fence both projections and verify live SQL before reopening. Follow the full retirement sequence above to remove guards. Never restore a previous ready generation.

For the new JS mix, 61 reads across 22 documents replace 129. With the same synthetic sizes and pricing assumptions above, 1000 documents imply 2773 reads and 9.96 MB, roughly USD 0.008–0.015 gross. Recalculate bytes as (22 × settings bytes + 39 × catalog bytes) / 22 per document. Add writes, storage, transfer, functions and rebuild SQL using actual monthly volume and effective rates. Compare with avoided billed CU-hours after allowances. Production object sizes, regional consistency, permissions and net cost remain unverified.

### Production operator

The operator is a trusted local process. Use a fresh namespace and private production store, with no preview connection. Keep its credential separate from media. Both server paths run in one trusted deployment with access to the private credential. There is no client credential or diagnostic route.

- Run `node --import tsx scripts/reader-live/operator.mjs install` once with the direct owner URL and explicit host, and new pooled role URLs for site_runtime and site_publisher. Use random 32-byte hex passwords. Only pass role URLs, store configuration and reader flags to the app. The owner remains offline. Restrict database administrative access and audit grants after schema changes.
- The runtime role serves SQL and performs normal application operations. It cannot modify protected tables. The publisher handles post, media and taxonomy repositories and MCP transactions, including approval, revisions and scheduling. Its limited user and API key grants support authority locks. Imports and maintenance must use the same coordinator. The owner runs the settings operator. These trusted publishers must never accept arbitrary SQL.
- Stage with reads off and READER_CATALOG=true. During transition guards permit old writers until enforcement. Never admit readers during that window. Verify publication permissions, drain the previous deployment and run arm, settings, refresh and verify in order. The arm transaction locks protected tables and fences both objects. The DB rejects protected mutations outside their recorded transactions. An aborted publication can leave SQL fallback active. Repair with refresh, never by replaying the mutation. For public setting changes supply a JSON patch file as the second argument to settings. A failed settings promotion requires rebuilding from SQL with settings and no patch.
- The gzip envelope is bounded to the existing maximum before and after expansion. Verify the candidate deployment with the same bindings and READER_CATALOG_READS=true before promoting. Any incompatible writer or stale response blocks promotion. Operational rollback promotes the coordinated SQL build, keeps guards armed, and fences settings separately if necessary. Full retirement requires draining readers and writers, running disarm, returning to an SQL-only deployment with the previous DB connection and then executing retire.sql. Remove role URLs and dedicated credentials when unused. Never restore a ready object after DB recovery.

## Article and discovery reads

The public reader checks the existing private catalog at the origin on each request. Published Markdown and SEO fields live in one additional private object under reader-articles in the same store. This keeps home and topic responses small. A catalog generation change invalidates the entire secondary object immediately. A previous generation can remain in private storage until replacement and cannot authorize any public request. Do not reuse namespaces across restores or installations.

On the first eligible article or full discovery request for a generation, the reader selects published rows and referenced image metadata, validates the exact card set, checks the generation again and writes the bounded compressed object. Concurrent readers can race to populate it. Each reader checks the namespace, generation, digest, IDs, slugs and modification times. Missing, pending, invalid or oversized projections fall back to live reads. The object contains no session, account, analytics or draft data. It grants no access to image bytes. Existing image authorization remains mandatory.

Set READER_ARTICLES=off to bypass the article object without disabling the primary catalog. Disable READER_CATALOG_READS for full SQL fallback. Keep coordinated writes enabled during rollback. Sitemap, RSS, the AI index and recent search suggestions use public cards. Explicit searches, legitimate redirect lookups, editorial writes and analytics can still wake the database.

Run the CI reader fixture to check two workers during withdrawal, rollback and future publication. The offline test warms one article and starts another worker with a PostgreSQL connection trap. Count successful suspends and starts from the Neon management API and correlate UTC timestamps with function invocations. Coincident requests alone cannot attribute every SQL query. Compare equivalent traffic windows, including the first rebuild and remaining database writes.

## Coordinated legacy redirects

Deploy guard-aware writers before enabling this optional extension. Confirm the catalog is armed on the production primary, the application uses the restricted runtime and publisher logins and the private store belongs to this installation. Run scripts/reader-live/guard-redirects.sql once as owner inside a transaction. The script requires active publication guards and acquires the same advisory lock. It installs an always-enabled statement trigger and switches insert and delete permissions to the publisher. Verify unchanged row count, trigger mode and privileges before commit. Direct SQL mutations are rejected. Use the repository insert and delete operations, including for import scripts.

The first unknown legacy path after a generation change can read up to 10,001 source paths. Only hashes of up to 10,000 configured sources are stored in a single private object. Requests never add keys. Known redirects always resolve the live target. Missing paths return 404 only after checking the current publication generation and index integrity. The index is optional and unavailable or invalid objects fall back to SQL. Reserved environment file, Git and WordPress internals always return 404.

For rollback set READER_REDIRECT_INDEX=off, deploy and drain all previous readers and writers. Run scripts/reader-live/unguard-redirects.sql inside an owner transaction, then retire the private reader-redirects object. Keep index reads off until the guard is restored, the catalog is refreshed with a fresh generation and all writes are coordinated again. Do not remove or disable triggers under active projected readers.

## Inline images and social images

For posts in the current publication catalog, a dedicated private reader-media object holds only metadata for unique, owned storage keys with canonical URLs and supported media types. Eligibility requires an active social image or an exact img src in the published HTML. Historical posts without cached HTML use the Markdown renderer. Links, data attributes and text are not image references. The first eligible non-cover request can rebuild this bounded object for a new generation.

The public handler checks the origin generation before serving bytes or validators. Rebuild checks it again before promotion. Detached assets and unknown keys use live authorization, including the administrator check for originals. Existing browser cache directives remain unchanged. Set READER_INLINE_MEDIA=off to bypass the derived media index without affecting other projections.
