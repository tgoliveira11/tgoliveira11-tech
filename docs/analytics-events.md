# Analytics events

This site uses the existing GA4 public integration and does not add a second page-view tracker.

## Provider

- Provider: Google Analytics / Google tag.
- Public-only loading: `src/app/(public)/layout.tsx`.
- Measurement ID source: `src/modules/public/google-analytics.ts`.
- Page views: emitted manually with `send_page_view: false` to avoid duplicates during App Router navigation.
- Activation requires `NEXT_PUBLIC_GA4_MANUAL_ONLY=true` at build time and the existing blog analytics setting. Before enabling it, verify that Enhanced Measurement is disabled for the web stream and that connected tags do not collect automatic browser events from these pages. Google documents that `send_page_view: false` leaves Enhanced Measurement history events active. [GA4 manual page views](https://developers.google.com/analytics/devguides/collection/ga4/views)
- Page and click URLs omit query strings and fragments. The initial document referrer is reduced to its HTTP(S) origin. App Router navigation uses the preceding sanitized page URL. Search phrases, UTM values, document title text, and clicked labels are excluded from GA4 events.

The public Publisher reference at `/mcp/postforge-publisher` is an allowed navigation destination. The MCP endpoint and review dashboard are excluded.

Register `section_id` as an event-scoped dimension to compare Publisher navigation clicks.
Only `section-1` through `section-7` are accepted. These IDs follow the order of the
guide headings. Keep the allowlist and smoke checks in sync when adding sections.
The URL excludes the fragment. These events measure documentation discovery and
navigation only. They do not indicate tool usage, article submission or publication.

## Events

| Event | Trigger | Key parameters |
|---|---|---|
| `page_view` | Public route navigation | `page_location`, `page_path`, `page_referrer`, controlled `page_title` |
| `publisher_guide_view` | Public Publisher guide navigation alongside the standard page view | Sanitized page context |
| `publisher_guide_click` | Guide link in the homepage PostForge card or Publisher MCP cards | `component` (`open_source`), `link_url` |
| `publisher_section_click` | Guide table of contents link activation | `component` (`publisher_guide`), `section_id`, `link_url` |
| `view_search_results` | Public search results visit with a nonblank query | Sanitized page context |
| `about_page_visit` | `/about` route view | `page_location` |
| `entry_article` | First session entry on `/blog/[slug]` from external/no referrer | `article_path`, `page_referrer` |
| `home_explore_work_click` | Home hero article CTA. The original event name is retained for continuity. | `component`, `link_url` |
| `home_featured_insight_click` | Featured Insight card/title/read link | `component`, `article_slug`, `link_url` |
| `about_cta_click` | About hero articles CTA to /blog | `component`, `link_url` |
| `about_work_cta_click` | About hero case studies CTA to /projects. Before this change it pointed to /blog. | `component`, `link_url` |
| `about_selected_work_click` | About selected work article card | `component`, `article_slug`, `link_url` |
| `linkedin_cta_click` | LinkedIn CTA in hero, About, footer, or professional pages | `component`, `link_url`, `source` on Recruiters (`recruiter_top`) |
| `professional_page_view` | View of `/experience`, `/skills`, `/projects`, `/resume`, `/recruiters`, `/open-source`, `/portfolio`, `/products`, known case and solution details or `/contact` | `page_location`, `page_path` |
| `case_study_index_click` | Activation of a case study link on the homepage, Experience timeline or Case Studies index | `case_study_id`, `component` (`case_study_index`), `link_url` |
| `professional_nav_click` | Professional navigation in the hero, footer, professional pages, or article context | `component`, `link_url` |
| `recruiter_booking_click` | Recruiters page booking CTA | `component` (`professional_contact`), `source` (`recruiter_top`), page context. The calendar URL is omitted. |
| `recruiter_cta_click` | “For recruiters” links in the hero, navigation, footer, professional pages, and article context | `component`, `link_url` |
| `project_link_click` | Curated project, guide, article and registry links and the PostForge footer credit | `component`, `repository_id`, `link_url`, `project_target`, `source`, `mcp_name` |
| `github_cta_click` | GitHub CTA in About, footer, professional contact, or Open source | `component`, `link_url`; `repository_id` on owned project links on Open source |
| `article_cta_click` | Article LinkedIn CTA | `component`, `link_url` |
| `article_author_about_click` | Article author-box About link | `component`, `link_url` |
| `related_article_click` | Related article card/title/read link | `component`, `article_slug`, `link_url` |
| `article_card_click` | Generic article card/title/read link | `component`, `article_slug`, `link_url` |
| `article_scroll_depth` | Downward scrolling brings the viewport to 25%, 50%, or 75% of the article body | `article_slug`, `scroll_depth` |
| `article_completion` | Downward scrolling reaches 90% of the article body | `article_slug`, `scroll_depth` |
| `CLS`, `FCP`, `INP`, `LCP`, `TTFB` | Current Next.js `useReportWebVitals` callback | `metric_name`, `metric_value`, `metric_rating`, `metric_navigation_type` |

## Local verification

- `npm run smoke:analytics -- http://127.0.0.1:3011` requires the seeded local professional preview. It reads rendered links on all fixture routes and sends each through the application click handler to an in-memory collector. It checks all 15 click events, source and destination handling, one event per activation, and known case study and repository identifiers. CI runs it with the professional HTTP smoke test.
- `src/components/public/google-analytics.test.ts` covers route events, privacy boundaries, article event payloads, and each of the five Web Vitals reported by the installed Next.js version. The allowlist also accepts the legacy `FID` name. The current Next.js callback does not produce it.
- `src/components/public/post-view-tracker.test.ts` exercises scrolling, one-time depth milestones, completion, and the local article view request. The first-party `post_view` event uses `POST /api/analytics/post-view` and the site's analytics database. The route and service tests cover acceptance and persistence policy.
- This inventory covers events emitted by the application. Google tag lifecycle events and Vercel Speed Insights are provider-managed. Results from the mock collector verify site instrumentation and payloads. GA4 processing and organic reporting are checked separately.

## Notes

- `resume_download` measures activation of the public PDF link on /resume. Only the fixed same-origin /resume/pdf destination is recorded.
- Validate payloads with the local GA stub tests. Live reports that use search terms, UTM values, or clicked text will have no new values for those dimensions. Search-results event counts, click event counts, and controlled click attribution remain available when the manual stream is enabled.
- Clicks are not recruiter leads. Search Console impressions, citations, and contact events stay separate measures. See `docs/agent-ready-identity/monitoring-runbook.md`.
- Internal canonical URLs are not modified with UTM parameters.
- Campaign UTMs should be added only to campaign/source links where appropriate.

For the Projects index breakdown in GA4, register the event-scoped custom dimension **Case study ID** with parameter `case_study_id` before rollout. Report Event count filtered to `case_study_index_click`, broken down by that dimension. The parameter accepts only the six known project IDs. GA4 custom reporting starts at registration and does not backfill earlier activity.

Use `page_path` and `component` to separate the homepage, related articles, public footer and portfolio. On `/open-source`, MCP card clicks set `source` to `mcp_servers` to distinguish them from platform cards. Filter `project_target` by `registry`, `website`, `mcp_guide`, `documentation`, `article` or `repository`. The Publisher guide keeps its dedicated event and portfolio repository clicks keep `github_cta_click`. Registry clicks identify the curated server with `mcp_name`. Query strings and fragments are excluded.

For the Open source repository breakdown, register **Repository ID** as an event-scoped custom dimension for `repository_id` before rollout. Filter Event count to `github_cta_click`, page path `/open-source`, and break down by Repository ID (for example, `tgoliveira11/outpost`). The existing event remains one event per tracked click. The website only supplies repository identities for destinations in the curated portfolio and omits query strings and fragments.

For project discovery, register `project_target` as an event-scoped dimension
and compare `technical_details`, `website`, `documentation`, `repository` and `article` by page path.
Repository clicks on the portfolio itself keep the existing `github_cta_click`
event. Each click emits one custom event. Project destinations must match the
curated entry and the referring page. Queries and fragments are excluded.

## Publisher MCP operational counts

Admin Analytics shows 30 UTC days including today. The application atomically increments one local `publisher_daily_events` row per UTC day, allowed event and outcome. This data is separate from GA4 and post views. No SDK request, article, image, URL, IP, client identifier, key or user information is stored. These are best-effort operational counts, not an audit trail. The report window does not delete historical aggregates.

- `initialize`, `tools/list` and `prompts/list` count authenticated exchanges by HTTP result. `write_article` counts prompt retrievals.
- Each registered tool counts handler successes and errors. SDK validation failures before handler entry are excluded. The first upload segment uses `image_part_staged`. The final call records `articles_upload_image`.
- Successful submissions also increment `submit_immediate` or `submit_scheduled` with pending or approved outcome. Do not sum these with the tool count. Approval of a future post does not indicate a page view.
- `review_approved`, `review_rejected`, `review_conflict`, `key_created` and `key_revoked` describe human actions.
- `access_denied` and `key_throttled` cover credential checks inside the global budget. Missing or malformed credentials and edge blocks do not generate database writes.

Set `ARTICLE_MCP_METRICS_ENABLED=false` to stop these counters. Missing telemetry cannot change a publication decision.

## Public media delivery

The existing GA4 opt-in also gates `media_delivery`. On the first `pagehide`
of a public document with managed image timings, the browser sends at most
one non-interaction event. It covers SPA navigation within that document.
The event uses the site root and an empty referrer. No resource names, article
paths, query strings, raw timing descriptions or identifiers are included.

- `media_count` counts same-origin managed image requests in the Resource Timing buffer.
- `media_transfer_bytes` sums transfer sizes including response headers. `media_encoded_bytes` sums encoded body sizes.
- `media_local` counts zero-transfer entries with a nonempty encoded body, a browser cache indicator.
- `media_worker` counts zero-transfer entries with a worker start and nonempty body separately. These may involve a network revalidation. Include managed image preload links when calculating totals. Page-level transfer sizes omit requests made by the worker itself.
- `media_stored`, `media_generated`, `media_memory`, `media_revalidated` and `media_original` count the corresponding `media` Server-Timing descriptions. `media_unknown` covers missing or unrecognized descriptions.

Sum these numeric parameters as event-scoped custom metrics. Divide the sum
of `media_local` by the sum of `media_count` for an approximate local reuse
rate. Cached responses can repeat earlier timing labels. Buffer limits,
browser support and dropped page exits can reduce coverage. Use provider
metrics for billing and origin traffic.

## Independent consulting

The public consulting layout uses the existing manual GA4 gate and the
shared settings projection. If settings cannot be read, it disables analytics
instead of opening a database connection. No tracking scripts are added.

| Event | Trigger |
| --- | --- |
| consulting_view | Consulting overview navigation |
| service_view | Navigation to one of six known service paths |
| service_evidence_click | Internal proof link on a service page |
| project_discussion_click | LinkedIn contact action |
| consulting_booking_click | Calendar action, with the destination omitted |

Use service_id and referral_channel as event dimensions. Referrals describe
the previous hop, not guaranteed acquisition. Missing referrers fall under
direct. Google referrals do not identify AI Overviews. No search queries,
contact details, calendar identifiers or free-text inputs are collected here.
There is no submission form. Neither a click nor a scheduled conversation
emits consulting_lead_submitted. Use the [offline review](consulting.md)
for confirmed inquiries.
