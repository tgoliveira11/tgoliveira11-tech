# Changelog

All notable changes to **tgoliveira11-tech** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.7.1] - 2026-12-31

- Adopt PostForge v0.7.1 with the existing portfolio canonical URL and reader adaptations.

- Respect verified analytics preferences on Consulting when editorial settings use the private catalog.

- Segment discovery maps, link consulting evidence and attribute consulting intent to approved entry channels.

- Preview the automatic canonical URL in the editor and retain custom destinations across slug changes.

- Require an admin session before each admin page reads data. Share passkey settings with login and end sign-out on a neutral page.
- Load article parsers on demand and compare upstream release changes in sync pull requests.

- Support zooming and panning images in articles and administrator previews.

- Let admins queue a saved MCP draft for separate human approval from Posts without making a copy.

- Add optional bounded retry for transient private catalog and editorial settings reads. Disabled by default.

- Prepare reader companions during catalog publication and skip SQL on verified article misses while preserving redirect resolution.

- Use the canonical www origin for passkey requests configured with the redirecting HTTPS apex. Keep the existing RP ID.

- Update Secure Auth to 0.16.3 so users can choose a passkey after password autofill without clicking the password field.

- Return to the public homepage on admin sign-out to prevent automatic reauthentication.

- Enable Next.js authentication interrupts so the admin guard can return HTTP 403 for pending and unauthorized sessions.

- Pin Secure Auth 0.16.2 and support password-manager autofill across separate email, password and MFA screens. Keep UUID 11 scoped to NextAuth 4.

- Align consulting discovery across professional pages and describe fit, first steps, success criteria and engagement options for all 13 services.
- Organize independent consulting into three areas with 13 service pages, professional case studies, contextual links, structured discovery, privacy-conscious analytics and an offline review tool.

- Organize Skills into eight searchable areas with role, case study, writing and independent project evidence.
- Link SelahKeep Capture MCP to its official registry entry and npm package.

- List SelahKeep Capture MCP in Projects with setup requirements and capture privacy limits.

- Give MCP reference links the full width of mobile project cards and keep scan labels readable.

- Pin domutils 4.1.2 under Cheerio to address HTML traversal advisories.

- Refresh SelahKeep with the interactive notebook demo, synchronized boards, on-device transcription and AI Capture.

- Feature LiqSense on Products with read-only lending risk, liquidity analysis and private alerts.

- Pair MCP Registry links with Glama, GatherHQ and a version-specific mcprush scan on server cards.

- Check published inline and social image references against the private generation before serving originals or variants.

- Coordinate redirect mutations with publication and skip live lookups for absent legacy paths.

- Ignore declared crawler impressions before analytics lookups and writes.

- Reuse guarded public projections for articles, discovery files and empty searches. Skip redirect SQL for environment file, repository and WordPress probes.

## [0.4.6] - 2026-12-22

### Changed

- Update the PostForge baseline to v0.4.0 while preserving the site-specific reader configuration.

- Add restricted catalog publishing, compressed private reads and a reversible production migration.
- Extend the guarded reader pilot to blog pagination and filters, gate production reads separately from writes and allow deferred profile navigation prefetch.
- Validate reader suspension on isolated hosted infrastructure. Normalize private Blob host casing and obtain strong write validators from metadata.
- Add a guarded catalog option for Home, taxonomy listings and their covers. Check withdrawal, concurrent writes and disconnected reads in CI.
- Separate profile reads from live editorial queries. Add optional versioned public settings, request-scoped taxonomy reads, deferred secondary links and parallel search. See [reader sleep study](docs/reader-sleep.md).
- Require a current publication reference for anonymous access to original images, including conditional requests.
- Reduce speculative reads and search round trips with the production subset of the reader pilot. Verify native and enhanced navigation.

### Added

- Add an isolated, opt-in [reader pilot](docs/reader-pilot.md) for measuring and reducing public database reads. All experimental controls default to the existing behavior. Production enables six independent controls without a database migration.

## [0.4.5] - 2026-12-21

### Changed

- Adopt PostForge v0.3.7 admin navigation without speculative requests and align Next.js and eslint-config-next on 16.5.3.
- Keep Selected Insights within the mobile viewport when cover images have wide intrinsic dimensions.
- Add collapsible category and searchable tag lists to Insights.
- Link a narrative career timeline to case studies and offer an executive résumé with a two-page PDF generated from public data.
- Share the homepage headline and responsive typography with For Recruiters and consolidate its links and role descriptions.
- Remove repeated career links and missing-information notices from Contact.

## [0.4.4] - 2026-12-21

### Changed

- Group footer links by profile, work and contact options. Keep topic links and individual project guides in their collections.
- Hide the competency filters and result count on the six-item Case Studies index.
- Separate mobile header actions from navigation and lead Open Source with platforms and libraries. Keep MCP servers first in the Projects overview.

### Fixed

- Open external web links in a separate tab with opener and referrer protection, including cached articles and the Publisher MCP guide.

## [0.4.3] - 2026-12-20

### Changed

- Unify project navigation, show all MCP servers and add compact category previews with complete collections and on-demand search.
- Align page headings and contextual navigation across the public portfolio, career pages and Insights.

## [0.4.2] - 2026-12-20

### Changed

- Apply the blue light and dark palettes across public pages and update the social preview. Admin and authentication styles remain independent.
- Add distinct local images to all Open Source cards, including MCP servers and external contributions.

### Fixed

- Keep Projects links actionable on WebKit touch screens when the disclosure loses focus before the click arrives.

## [0.4.1] - 2026-12-20

### Fixed

- Align public header controls and project filters, improve dark theme contrast and show the active project section. Pair the mobile portrait with the current role and retain the full vertical portrait on larger screens.

## [0.4.0] - 2026-12-20

### Added

- Feature Outpost and its local MCP, link all three MCP Registry entries and expose their guides in the public profile and AI discovery files. Track portfolio destinations and provide a separate registry check for editorial review.
- Add opt-in Outpost Server delivery and an admin-only canary for account email. See [migration](https://github.com/tgoliveira11/tgoliveira11-tech/blob/v0.4.0/docs/central-mail.md).
- Let admins choose **Never expires** for new Publisher MCP keys. The default remains 30 days.
- Feature PostForge alongside ZeroCost on the homepage and link the PostForge Publisher MCP card to its tool guide.

### Changed

- Reorganize professional navigation, experience, recruitment and editorial discovery. Add six case narratives, product and source collections, thirteen technical pages and journey tracking.
- Restore the public theme selector on all screen sizes. Use PUBLIC_SITE_THEME as a default that visitors can override.
- Remove personal location from public content, discovery metadata and the JSON profile. Consumers should tolerate missing location fields.
- Exclude embedded delivery from hosted central builds and bind account links to their Secure Auth token digest.
- Link the footer credit to the PostForge website and distinguish its clicks from portfolio links in analytics.

### Fixed

- Isolate hosted mail staging backups so reused dependency caches cannot block a production build.
- Use native section links for portfolio navigation from the homepage and ZeroCost article to keep a single fragment (#59).

## [0.3.5] - 2026-12-19

### Fixed

- Give the first blog cover a paint opportunity before preparing repeat navigation. Preserve live private revalidation.

## [0.3.4] - 2026-12-18

### Fixed

- Require a matching message origin as well as the exact blog window URL before accepting cover hints.

## [0.3.3] - 2026-12-18

### Fixed

- Start a live cover revalidation alongside short repeat navigations to the blog index. Preserve private cache rules and separate worker timings from local cache hits.

## [0.3.2] - 2026-12-18

### Fixed

- Register the lead blog cover preload in the document head so the browser can start it before blocking body scripts. Fetch first-page rows alongside the count.

## [0.3.1] - 2026-12-18

### Fixed

- Avoid duplicate mobile requests for the first stacked blog cover. Start its responsive preload early and overlap independent listing queries.

## [0.3.0] - 2026-12-18

### Added

- Generate private responsive WebP images for editor and MCP uploads. Verify and repair images before publication by default.
- Revalidate public images with ETags after checking visibility. Add a resumable backfill, aggregate analytics and Vercel transfer reporting.

### Changed

- Reuse short-lived public presentation metadata and avoid redundant editor refreshes on autosave.
- Standardize builds, project workflows and server runtimes on Node.js 26.x LTS.
- Reduce the size of static portraits, covers and icons with lossless PNG compression and serve responsive static cover sizes.

## [0.2.0] - 2026-12-18

### Added

- Track public Publisher guide events in GA4 and display private aggregate MCP activity in Admin Analytics.
- Add PostForge Publisher MCP with Markdown authoring, private image uploads, taxonomy, revision history, admin review, scheduling and a public tool reference.
- Feature
ZeroCost MCP on the homepage and in the new MCP Servers portfolio section. Connect related articles, documentation and project links through curated metadata, structured data and GA4 events.
- Show GA4 event counts for the last 30 complete days in Admin Analytics when reporting is configured.

### Changed

- Enforce the pinned PostForge version as the minimum for site releases, including recovery.
- Update pinned GitHub Actions to Node.js 24 and align the release and PostForge sync jobs with CI.
- Update the official Secure Auth package to 0.13.2.

### Fixed

- Harden local smoke requests and Secure Auth build and test fixtures.

### Security

- Require scoped Secure Auth machine keys and default to human approval. Apply migrations 0009 through 0012 before enabling the endpoint.
- Update transitive semver dependencies to 6.3.2 and 7.8.6 to address [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).
- Pin Vite to 8.1.7 in the Vitest development toolchain to address [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7).
- Add an opt-in, owner-only queue delivery check for validating Outpost encryption rollouts.
- Add opt-in ML-KEM-768 encryption for Outpost queue recipients and bodies, with a staged migration for existing rows.
- Enforce a content security policy and pin GitHub Actions to verified commit SHAs.
- Use the official Secure Auth 0.13.1 npm package while retaining the site's authentication configuration and existing database schema.
- Keep Secure Auth database diagnostics out of the public health response and enforce the configuration override allowlist when loading saved overrides.

## [0.1.4] - 2026-12-11

### Fixed

- Align release preparation and recovery with PostForge, and harden the theme bootstrap and test fixtures.

### Added

- Attribute Open source portfolio clicks to the repository selected in GA4.

- Expand the public code portfolio and review external open-source contributions before production publishing.

- Track each Projects index link individually in GA4 with a controlled case study ID.

- Add a chronological index with direct links to every case study on the Projects page.

- Add the GOL aircraft maintenance data platform case study to the Projects page.

- Add a 27-minute booking link on the recruiter page with a dedicated GA4 click event.

- Public professional pages for experience, skills, projects, résumé, recruiters, open source, and contact, plus `GET /profile.json`, fed by one résumé-backed profile module.
- Privacy-conscious analytics events for professional page views, professional navigation, and the recruiter call to action. A résumé download event is not emitted because the PDF stays unpublished.

### Changed

- Lead the About page actions with case studies and articles, followed by LinkedIn and GitHub links.

- Shorten the home hero role line to the job title.

- Lead the homepage with engineering leadership, make article and navigation destinations explicit, and surface the résumé beside recruiter contact actions.

- Paginate category, tag, and search results and limit the database work needed to select related and adjacent articles.
- Redesigned the homepage, public navigation, and recruiter page around professional positioning, selected work, and faster access to hiring information.

- Public positioning now follows the résumé: Engineering Lead at TELUS Digital, with Engineering Leader / Engineering Management as the headline. Director-level titles are role interests, not the current job title.
- Homepage, About, author cards, sitemap, `llms.txt`, and `llms-full.txt` use that same profile. Repository canonical origin stays `https://www.tgoliveira11.tech`.
- Open-source copy follows the 2026-12-10 public README review: PostForge is the template and upstream, this repository is the site, and next-secure-auth-starter is the secure-auth monorepo with a reference consumer-demo.

### Fixed

- Resolve private Blob OIDC credentials from the current Vercel Function request so managed assets can be delivered in production.

- Align public metadata, discovery files, and redirects on the production `www` origin. Redirect archive pages beyond the available results to the last page.
- Make the public skip link, mobile menu name, and article cover labels work with keyboard and assistive technology navigation. Track recruiter links consistently and distinguish the two LinkedIn placements on the recruiter page.
- Measure scroll milestones and completion against the article body after downward scrolling begins.

### Security

- Keep new draft uploads behind authenticated editor access and serve them publicly only while their owning post is published.
- Exclude raw search text and unsafe referral URLs from GA4 reporting. Enable GA4 only after configuring the property for manual collection.
- Reduce first-party post-view referrers to origins and stop persisting browser and OS version details while retaining existing report dimensions.
- Patched dependency advisories with the smallest compatible versions, starting at Next.js 16.4.5. Outpost is pinned to `2.1.1` and

Zod to `4.6.7`. secure-auth is a local build of commit `140a68792a96a19ddf2a17f2053679ad72f87bd9` from `next-secure-auth-starter` (`packages/secure-auth`), because the published `0.13.0` tarball still depends on Zod 3. `dist/` is gitignored and built by `scripts/build-secure-auth.mjs` before `dev`, `db:generate`, `db:studio`, `typecheck`, test, and `build`. Full and production `npm audit` then report 0 findings. `npm audit fix --force` was not used.

- Recorded the reviewed PostForge `0.1.2` ancestry without replacing the blog's site-specific SEO, analytics, authentication, branding, and content implementations, allowing future upstream sync runs to compare only new template commits.
- Prefer short-lived Vercel OIDC credentials for Blob uploads and deletes while retaining `BLOB_READ_WRITE_TOKEN` as a compatibility fallback.
- Rebalanced public CTAs and footer links around selected work, LinkedIn, GitHub, and RSS while preserving the site's engineering leadership, enterprise AI, architecture, product engineering, and technology strategy positioning.
- Tightened public and admin layout defaults around mobile-first rendering, including horizontal-safe public navigation and more resilient wrapping for long titles, tags, cards, and admin headers.
- Replace mobile public and Admin navigation with hamburger menus while preserving desktop public nav and Admin sidebar behavior.
- Align the public mobile hamburger beside the site title and hide public/Admin theme controls on mobile without reserving header space.
- Replace the About profile photo and regenerate favicon/app-icon assets from the updated portrait.
- Disable shared caching for RSS and AI-readable full-content endpoints so privacy edits are reflected immediately after deployment.

### Removed

- Removed public CV/résumé exposure from the site surface, download CTAs, custom PDF route headers, analytics event documentation, and the repository asset.
- Removed the public email address, `mailto:` contact action, and related analytics event; professional contact now routes through public profile links only.
- Removed employer-identifying references from published article content and historical post revisions.

### Security

- Updated compatible lockfile resolutions for `js-yaml` 4.3.1, Nano ID 3.3.18, and Undici 6.28.0/7.29.0, clearing the high-severity production dependency audit findings that blocked the upstream-sync PR.

## [0.1.3] - 2026-07-25

### Added

- Canonical editorial taxonomy for AI Engineering, Software & Solution Architecture, Engineering Leadership, Technology Strategy, and Career & Reflections.
- DB-backed content validation and dry-run taxonomy migration scripts.
- Default branded Open Graph image route for social previews.
- Google Analytics 4 measurement on public pages with SPA page views, site-search events, and Web Vitals forwarding.
- AI-readable public content maps at `/llms.txt` and `/llms-full.txt`.
- Conversion-oriented public analytics events for hero CTAs, Featured Insights, About visits, article entry, related articles, GitHub/LinkedIn CTAs, and article scroll/completion.
- Dry-run approved-content migrator for the site rework manuscripts (`npm run content:apply-site-rework`).
- Reference plan for the future `production-text-to-sql-reference` GitHub project.
- Static public cover images for the distributed cache, enterprise AI evaluation, and agentic observability articles.

### Changed

- Reposition public site identity around Thiago Goulart de Oliveira, AI platforms, cloud/solution architecture, and engineering leadership.
- Rework homepage, navigation, article metadata, RSS, sitemap taxonomy output, author CTA, and related-article logic around the new editorial IA.
- Expand the About page around engineering leadership, enterprise AI platforms, architecture, product/business context, leadership principles, selected work, and technical experience.
- Normalize public tag display/archive behavior to lowercase kebab-case with migration documentation.
- Define `https://www.tgoliveira11.tech` as the canonical default origin and redirect the apex hostname to `www`.
- Apply short no-store caching to public HTML routes and short shared caching to public metadata endpoints.
- Reorder footer links around LinkedIn, GitHub, and RSS, and remove the obsolete SK footer link.
- Use the approved square profile photo on About surfaces and apply circular presentation in CSS.
- Preserve RSS and AI-readable alternate links, canonical metadata, and advanced Googlebot indexing directives across public pages.
- Complete article metadata with canonical URLs, author profile links, Open Graph Article tags, fallback social images, Twitter cards, and BlogPosting JSON-LD.
- Sync PostForge upstream (`7359a65`): secure-auth v0.2/v0.3 env mappings (magic link, captcha, GitHub OAuth, invites, profile, HIBP), additional test coverage from template.
- Audit PostForge upstream `0.1.2` (`af7ebc1`) and document the selective sync strategy for preserving local SEO, analytics, AI discovery, auth, branding, and production content customizations.
- Shorten public navigation labels for Leadership, Strategy, and Articles while preserving route and archive names.
- Improve About-page text density and update the homepage About card title and CTA copy.

### Fixed

- Preserve static priority article aliases and legacy taxonomy URLs through canonical redirects or alias-aware archive resolution.
- Keep the public header navigation stable by replacing the cramped inline search form with a normal Search nav link and horizontal overflow handling.
- Clean production content validation issues by demoting legacy body H1 headings, restoring slug-aligned publication dates, canonicalizing the B2B mobility slug to 2026-07-24, and filling missing cover metadata.
- Assign production cover and Open Graph asset metadata for the distributed cache, enterprise AI evaluation, and agentic observability articles.
- Ignore generated coverage reports in ESLint flat config so validation stays warning-free.
- Remove homepage category-card line clamping so editorial descriptions render without ellipses.
- Add About-page Person and BreadcrumbList structured data.

### Security

- Upgrade Next.js, `eslint-config-next`, `next-auth`, `js-yaml`, `@tailwindcss/postcss`, `postcss`, and `sharp` resolution to clear high+ `npm audit` findings in CI.
- Scope the CI high+ npm audit gate to production dependencies while keeping full-tree dev-tool audit findings documented for manual review.


## [0.1.2] - 2026-07-02

### Changed

- Upgrade `@tgoliveira/secure-auth` to `0.5.0` with production security hardening: `server.environment`, Postgres rate limiting in production, and `security.trustForwardedHeaders` for Vercel/CDN deployments.
- OAuth 2FA completion flow: `/login/2fa/complete` page and `POST /api/auth/login/oauth-2fa-complete`.
- `/login/2fa` server page passes `initialUsernameEmail` for password-manager compatibility during 2FA.


## [0.1.1] - 2026-06-30

### Added

- Branch/PR/release workflow documentation, CI branch-name check, and manual GitHub Release pipeline.
- `@tgoliveira/secure-auth` 0.4.1 admin panel UI at `/admin/core/*` with role-based access (`ADMIN_EMAIL` or `users.role = admin`).
- `@tgoliveira/outpost` 1.2.0 operator admin at `/admin/outpost/*` (email queue, config, observability).

### Fixed

- Outpost admin API routes return JSON errors when Outpost env is missing or admin access is denied (instead of empty 500 responses).


## [0.1.0] - 2026-06-15

### Added

- Independent PostForge-based blog (`tgoliveira11-tech`) with Markdown publishing, admin workspace, and `@tgoliveira/secure-auth`.
- Public site: home, blog, tags, categories, search, RSS, sitemap, about.
- Legacy GitHub Pages URL redirects (`YYYY-MM-DD-slug` → `/blog/[slug]`) via `src/proxy.ts`.
- Local dev on port `3011`; Docker Postgres on host port `5434`.
- Upstream sync from [tgoliveira11/postforge](https://github.com/tgoliveira11/postforge).

[Unreleased]: https://github.com/tgoliveira11/tgoliveira11-tech/compare/v0.7.1...HEAD
[0.1.0]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.1.0
[0.1.1]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.1.1
[0.1.2]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.1.2
[0.1.3]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.1.3
[0.1.4]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.1.4
[0.2.0]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.2.0
[0.3.0]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.3.0
[0.3.1]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.3.1
[0.3.2]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.3.2
[0.3.3]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.3.3
[0.3.4]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.3.4
[0.3.5]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.3.5
[0.4.0]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.0
[0.4.1]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.1
[0.4.2]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.2
[0.4.3]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.3
[0.4.4]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.4
[0.4.5]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.5
[0.4.6]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.4.6
[0.7.1]: https://github.com/tgoliveira11/tgoliveira11-tech/releases/tag/v0.7.1
