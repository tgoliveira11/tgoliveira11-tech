# Isolated reader pilot

Draft for review against de6d301. Production stays unchanged. This branch explicitly opts out of automatic Vercel deployment. Do not merge or provision another service to run the experiment. All switches are off by default. No new public endpoint, database migration, polling job, index or analytics write is required.

## What changes

| Control | Independent effect | Rollback |
| --- | --- | --- |
| Explicit Node preload of scripts/reader-pilot/observe.mjs | Loopback-only driver observation, including setup and requests | Omit the preload and restart |
| READER_BATCH=true | Narrow card fields, paginate before grouping unique IDs in batches of 200, one full-text evaluation on the first page | Set false |
| READER_FEEDS=true | Batch document relations, omit image reads and unused bodies, keep Markdown in the full document | Set false |
| READER_PUBLIC_SETTINGS | Strict server-only public settings snapshot for an immutable fixture | Unset it and restore live settings |
| READER_LAZY_ADMIN=true | Defer bootstrap, skip session lookup without credentials, guard dashboard and post list before reads | Set false |
| READER_TOPIC_PREFETCH=off | Disable speculative detail links in dense tag and category components | Unset it |
| READER_PAGE_CACHE=true | Anonymous revision-checked page data per process | Set false |
| READER_DOCUMENT_CACHE=true | Anonymous RSS, discovery and sitemap source data, with private sitemap headers at build time | Set false and rebuild |

Restart **every** instance after changing settings. The original READER_CACHE_ENABLED switch still controls the short relation cache on the original path. Either revision switch bypasses it. Never pin a live mutable setting, user preference or consent decision. A pinned snapshot must contain every non-default value, including SEO and page size. A database settings change cannot refresh a pinned snapshot. This is a rollout blocker where settings can change independently.

The root layout remains dynamic. Professional pages can read local content without SQL. Home and About still depend on live eligibility. Cache hits on mutable pages require a live revision check, even after a cache hit in another process. Search uses a native GET form and browser navigation cancellation. Full-text matching, ordering and page clamping stay on PostgreSQL. No search term is a cache key. There is no complete static redirect inventory. Keep the database lookup for unmatched paths and the existing precedence of static redirects. Media and assets always use their existing live visibility checks, including conditional requests. No auth, preview, admin, MCP or telemetry response is cached here.

## Consistency and limits

Install scripts/reader-pilot/install.sql only on a fresh disposable fixture. A singleton revision changes inside the same transaction as statement-level mutations on posts, post_tags, categories, tags, assets, redirects and blog_settings. This covers imports that omit application hooks. Rollback also rolls back the revision. The application still revalidates paths after writes. A new epoch makes all old keys unreachable, including both slugs, pages of lists, fallback picks, related articles, feeds and sitemap. This conservative invalidation is broader than a dependency graph. The singleton can serialize writers and introduce lock ordering risks. Measure write latency and deadlocks before evaluating a narrower design.

Cookie, authorization and server-action requests bypass the store. A future published timestamp blocks reuse until eligible. The existing admin scheduled state stays private until its existing publication transition. No scheduler is added. Each regeneration verifies the epoch again. A revision race or unavailable database fails closed for mutable reads. In-flight requests can reflect the state at their validation point. Existing client history, old CDN objects and open tabs are separate boundaries. There is no cross-region purge proof or guarantee for previously delivered bytes.

Each process coalesces concurrent loads per key, bounded to 96 entries, 60 seconds and an estimated 8 MiB of serialized resolved data. This is not a heap ceiling. Concurrent work and large full documents consume additional memory. No shared service is introduced. Before any production proposal, validate time synchronization, write contention, deployment overlap, migrations, alerting and actual client/CDN invalidation. Keep both revision switches off outside disposable fixtures.

## Reproduction

Use Node and npm from the repository toolchain, PostgreSQL 16 on loopback and two clean worktrees. Build the base SHA and candidate separately with npm ci and npm run build. Keep all production credentials and external providers out of both environments. Generate random local NEXTAUTH_SECRET values. Use console mail and a loopback APP_BASE_URL and NEXTAUTH_URL matching each port. Run the CI migrations on empty site_audit_smoke, article_mcp_test and reader_pilot databases with npm run db:migrate for each DATABASE_URL. Set ARTICLE_MCP_TEST_DATABASE_URL to the last migrated URL ending in article_mcp_test for npm run validate. Never point the scripts at a shared database.

1. On site_audit_smoke run scripts/fixtures/professional-http-smoke.sql, then scripts/reader-pilot/install.sql using psql with ON_ERROR_STOP. Insert one fixture redirect from /pilot-old to /blog in redirects(source_path,target_path). Keep the seeded settings unchanged.
2. On reader_pilot run the following twice against the same data. Compare the 16 JSON digests, query counts, result row counts and bytes. The script seeds only an empty fixture. The 200-item RSS repository stress case exceeds the public limit of 50. Full discovery keeps its 1,000-item cap.

```sh
node --conditions=react-server --import tsx scripts/reader-pilot/bench.mjs
READER_BATCH=true READER_FEEDS=true node --conditions=react-server --import tsx scripts/reader-pilot/bench.mjs
```

3. Use site_audit_smoke for the HTTP servers. Copy only the observer to the baseline worktree. Start baseline on 3198 without switches, then candidate on 3199 and 3200 with the controls above. Set ADMIN_EMAIL=pilotadmin@example.com, EMAIL_PROVIDER=console and EMAIL_VERIFICATION_SEND_ON_REGISTER=false only on disposable candidate servers. Use the following fixture snapshot. Set READER_DOCUMENT_CACHE at build time as well to test the sitemap header separately.

```sh
export READER_PUBLIC_SETTINGS='{"baseUrl":"https://tgoliveira11.tech","analyticsEnabled":"false","rssEnabled":"true"}'
node --import ./scripts/reader-pilot/observe.mjs node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3199
```

4. Run node scripts/reader-pilot/http.mjs 100 before any author writes. This alternates order and compares status, redirect, MIME, main text, links, image sources, canonical, OG, JSON-LD and discovery output. It normalizes only current-time sitemap entries. Index 6 exercises the missing /case-studies alias. The actual cases index is /projects. Indices 15–18 cover empty, matching, accented and multiword search. Separate the initial pass from warm runs and record driver initialization separately.
5. Install Playwright and WebKit/Chromium outside the application. Set PILOT_PLAYWRIGHT to the absolute module path, PILOT_CHROME to a Chromium executable if needed and PILOT_SHOTS to an existing private directory. Run PILOT_EXTENDED=true node scripts/reader-pilot/browser.mjs 60. Each round creates new contexts, blocks non-loopback requests and alternates order. Compare screenshot and main accessibility-tree hashes in round zero. Timing spans navigation through load and fonts, or interaction through the target selector. Network interception disables browser caching. These are local navigation proxies with warm servers, not field metrics or a human assistive-technology review.
6. Run npm run smoke:professional -- http://127.0.0.1:3199 --seeded and npm run smoke:analytics -- http://127.0.0.1:3199. Then run node scripts/reader-pilot/consistency.mjs and node scripts/reader-pilot/author.mjs. The latter requires a fresh administrator fixture and leaves disposable author data. Destroy that fixture before repeating. MCP HTTP, workflow and tool tests use the independent article_mcp_test database. Keep review, revocation and publication policy intact. MCP withdrawal applies to pending submissions. Published articles remain under administrator control.
7. For idle measurement dedicate a separate server and cluster. Record xact_commit, xact_rollback and sessions from pg_stat_database via the postgres control database before and after 60 minutes without requests. Do not poll. Send isolated direct requests more than five minutes apart and compare with a concurrent burst. Stop only the disposable database to test availability. An idle PostgreSQL container cannot demonstrate Neon autosuspend.

The observer uses Node diagnostics channels and postgres.js internals. Recheck it on driver upgrades. PILOT_SAMPLE_RATE is a fraction from 0 to 1. Retain only normalized PILOT records locally, excluding other server logs. It records method, class, prefetch, RSC, Next cache header, timing and ordered driver operations. First operation identifies first SQL. Background work and driver type setup are distinct. Bytes estimate UTF-8 JSON result rows, excluding protocol overhead. No parameter, SQL text, raw path, identity, IP, key or search is emitted. Match deployment-level CDN cache separately. Sampling is disabled in the application by construction.

## Recovery and upstream

Stop comparison immediately on private data, incorrect visibility, SEO loss or net cost increase. Hold deployment for a navigation or search p95 increase above 5%. Turn off the affected control, drain all candidate instances, restore the baseline build and verify the two visibility states. Restarting removes all in-memory entries. If evaluating an authorized CDN rollout later, invalidate old objects at both slugs, all lists, taxonomy pages, discovery paths and sitemap before reopening traffic. No CDN purge is necessary for the loopback experiment. Only after all revision readers stop, run scripts/reader-pilot/remove.sql on the disposable fixture. It removes the seven triggers and dedicated schema. Re-run the parity checks and discard the fixture.

PostForge candidate changes are batch reads, projection contracts and reader consistency tests. Keep portfolio selection, routes, snapshot values and deployment policy local. No upstream PR is authorized here. On the next release sync follow [the upgrade guide](UPGRADING_FROM_POSTFORGE.md), re-check upstream open PRs and the locked tag, compare equivalent functions and tests, drop matching patches and replay only missing behavior. Preserve local design, editorial aliases and ordering. Re-run all checks before recording the new lock. See [sync policy](upstream-sync.md).

## Lab results and decision

No rollout. These are synthetic, unauthenticated measurements unless stated otherwise. They do not establish an egress bill or CU-hour reduction. No index proposal. The full-text plan needs a representative corpus before any change to indexing.

| Articles | Cards SQL | Search SQL on page one | RSS / full SQL | Cards result bytes | Full result bytes |
| --- | --- | --- | --- | --- | --- |
| 1 | 4 → 4 | 5 → 4 | 4 → 3 | 17,344 → 657 | 17,344 → 8,739 |
| 10 | 31 → 4 | 32 → 4 | 31 → 3 | 173,445 → 5,286 | 173,445 → 86,105 |
| 50 | 151 → 4 | 152 → 4 | 151 → 3 | 867,405 → 25,966 | 867,405 → 430,025 |
| 200 | 601 → 4 | 602 → 4 | 601 → 3 | 3,470,260 → 103,819 | 3,470,260 → 1,719,927 |

The synthetic 8 KiB Markdown and HTML values deliberately stress body projection. All 16 output digests matched. The search counter is included. Subsequent pages still count separately to clamp offsets. The 200-item fixture also tested empty search results and clamping to 8 results on page 17.

| Isolated check | Observation |
| --- | --- |
| Response equivalence | 29 cases × 100 alternating pairs, including raw HTTP without client rendering, matched. |
| Local experience, projects, recruiters, resume and portfolio | Each went from one settings query to zero in direct reads. |
| Warm anonymous mutable reads | Home 2 → 1, blog 7 → 1, article 10 → 1, tags detail 4 → 1, category detail 5 → 1, full discovery 6 → 1. The remaining revision check returned one estimated 66-byte row. |
| Cold or invalidated reads | The first blog and article passes required 12 and 17 statements respectively. Revision checks, counts, neighbors and global taxonomies sit outside the per-batch budget. |
| Representative mix | Equal weighting of median bytes for the 27 public HTTP cases, excluding admin and MCP, yielded about 982 kB → 112 kB per 1,000 warm reads. This mix includes redirects and missing pages. |
| Search gate | A matching HTTP search increased from 8.01 to 9.14 ms p95 in 100 pairs after removing the duplicate first-page predicate. Warm relation reuse on the original path differs from live batch hydration. Hold until the difference is understood and eliminated on comparable traffic. |
| Consistency | Two processes with no application hook reflected draft, future date, eligibility, rollback, rename, withdrawal and restore. Twenty concurrent list requests after restoration returned the new article. |
| Author | Chromium panel draft, schedule, publish, edit and rename, unpublish and republish reflected on both servers within 153 ms on the local author run. Anonymous and admin header states remained separate. |
| Security | Existing disposable MCP HTTP and workflow tests cover pending approval, draft revisions, timing and revoked keys. Conditional image tests check withdrawal. No new private data cache. |
| Remaining gates | Managed suspension and first access, field vitals, assistive technology with an actual screen reader, distributed edge eviction, writer concurrency, net cost and comparable 72-hour and seven-day follow-up require separate approval or infrastructure. |

Use the production baseline only in private analysis. Match Vercel function counts and request dimensions with Neon CU-seconds, egress and compute operations on UTC boundaries. Count each start once. Test single-route candidates separately from ambiguous minutes and unrelated clients. Measure admin prefetch changes independently before attributing any savings to the reader. Compare warm and cold paths by device and include images, bots, prefetch and uncached requests. Retain a live path wherever visibility cannot be guaranteed.

### Extended browser and outage checks

The extended sequence tested 60 pairs per device. All 32 first-round screenshots and corresponding main accessibility snapshots matched their counterparts across 16 pairs. No horizontal overflow was detected. Values below are local p75 / p95 milliseconds.

| Interaction | WebKit 390 baseline → pilot | Chromium 1280 baseline → pilot |
| --- | --- | --- |
| Home to experience, keyboard | 43.42 / 73.91 → 43.88 / 63.52 | 64.28 / 114.23 → 68.87 / 118.10 |
| Search Enter to first article | 73.10 / 119.68 → 73.79 / 122.60 | 198.32 / 331.41 → 208.29 / 309.34 |
| Open a tag | 66.00 / 116.79 → 61.11 / 120.24 | 188.14 / 330.05 → 211.31 / 346.96 |
| Home LCP proxy | 92 / 177 → 85 / 134 | 200 / 280 → 204 / 256 |

Desktop tag navigation crossed the 5% hold threshold (+5.1%). Keep speculative navigation at its original setting. Several mobile direct loads through font readiness also crossed it, including resume (99.57 → 118.09 ms p95) and search (112.60 → 124.70 ms). The extended run had much higher variance than short runs. Treat every crossing as a hold. The tests report no human INP sample. Chromium home CLS was zero. WebKit did not provide layout shift entries.

Run node scripts/reader-pilot/outage.mjs with the candidate flags and an unused local port 3201 after building. A temporary relay disconnects only the test process. Six local routes including the professional pages and robots returned HTTP 200 while disconnected. Home, blog, article, full discovery and RSS returned 500 without the fixture article and recovered to 200 on reconnect. This is a deliberate availability cost. The pilot cannot serve mutable home content without a live database. No offline snapshot should be substituted without an authoritative withdrawal mechanism.

Across 120 isolated browser sequences per side, sampled SQL fell from 17,489 to 9,505. Corresponding result bytes fell from 4,336,308 to 2,348,727 (45.8%). This broader mix missed the 50% target despite the stronger warm direct-read result. It includes prefetch and RSC. For each side, sum completed observer events with start timestamps inside that side's browser action intervals, excluding driver:types. Do not pool server measurements with body sizes or extrapolate this synthetic traffic mix to provider charges.
