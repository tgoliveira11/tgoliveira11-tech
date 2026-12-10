# Monitoring runbook

## What can be measured

| Measure | Source | Cadence | Limit |
|---------|--------|---------|-------|
| Non-brand impressions and clicks | Search Console and Bing Webmaster | Monthly after indexation | Requires account access. Not set up here. |
| Profile accuracy | Diff public pages against `professional-profile.ts` | Each content change | Self-reported source, not a third-party audit. |
| Skill recall | Local term check in `matchDiscoveryTerms` | Each profile change | Term presence is not ranking. |
| Evidence coverage | `findProfessionalIntegrityErrors` | CI via `npm test` | Fails the test if ids break. |
| Geographic accuracy | Visible location São Paulo, Brazil | Each profile change | Does not publish residency claims. |
| Professional navigation | `professional_page_view`, `professional_nav_click`, `recruiter_cta_click` | GA4, production only after deploy | No personal identifiers in event parameters. Clicks are not leads. |
| Outbound LinkedIn and GitHub | Existing `linkedin_cta_click` and `github_cta_click` | GA4 | No new vendor. |

Baseline for external search, 2026-12-10, OpenAI Web Search: the seven anonymous queries returned short answers. Locale was not exposed. The full name and domain appeared in 0/7 exposed result sets, with no site citation. Rank and accuracy were not measurable. Re-run after deployment and indexing. This local diff is not evidence of a ranking change.

## Local analytics

Set blog setting `analyticsEnabled` to `false` before browser checks on the disposable database. The public layout renders Google Analytics only when that flag is true. `ANALYTICS_ENABLED` in the environment file is documented as not wired.

Vercel request logs can show paths and status codes. They are not a recruiter CRM, and they should not be copied into the repo if they contain addresses or identifiers.

## After deploy, separately authorized

1. Confirm the deployed `baseUrl` and the www host redirect still match the owner's choice.
2. Request indexing for the new HTML URLs.
3. Re-run the seven anonymous queries and store provider, time, locale, and whether a citation points at a real page.
4. Review Search Console coverage and exclude admin URLs if any appear.

## CI

`.github/workflows/ci.yml` runs `npm test`, which includes the professional profile tests and the local smoke fixture. Those tests do not call the network. `npm run validate` also runs them with coverage, then content validation and the production build. `npm run smoke:professional` is the localhost HTTP runner and is not part of CI or `npm run validate`.

The security job `npm run audit:security` is already in CI and still exits 1. The remaining production high findings are the Zod 3 copies inside Outpost and secure-auth. Do not weaken the gate to make this branch green.
