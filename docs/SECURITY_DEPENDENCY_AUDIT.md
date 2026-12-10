# Security dependency audit

How PostForge manages `npm audit` findings without risky bulk fixes.

## Running audits

```bash
npm run audit          # full tree (dev + prod)
npm run audit:prod     # production dependencies only
npm run audit:security # production high+ (CI gate)
npm run audit:ci       # moderate+ full tree for manual review
```

Before committing dependency changes, always run:

```bash
npm ls @tgoliveira/secure-auth drizzle-orm drizzle-kit next next-auth esbuild postcss uuid
npm audit
npm audit --omit=dev
npm run audit:security
npm run typecheck
npm test
npm run lint
npm run db:generate
npm run build
```

## Do not use `npm audit fix --force`

`npm audit fix --force` often proposes **breaking downgrades** (for example Next.js 9, next-auth 3.x, old drizzle-kit). Treat audit output as a signal, then fix the **root cause** with targeted upgrades or `overrides`.

CI gates high/critical production dependency vulnerabilities through `npm run audit:security`. Full-tree audit output is still reviewed manually because current Next.js ESLint plugins depend on `minimatch@3`, and the compatible ESLint 9 plugin stack has no published non-breaking fix for the dev-only `brace-expansion` advisory yet.

## Current overrides (PostForge)

Defined in `package.json`:

| Override | Why |
| --- | --- |
| `esbuild@^0.28.1` | Patches GHSA-67mh-4wv8-2f99 and GHSA-gv7w-rqvm-qjhr. `drizzle-kit@0.31.10` still bundles older esbuild transitively. |
| `drizzle-kit → @esbuild-kit/esm-loader → tsx` | Removes deprecated `@esbuild-kit/*` chain ([drizzle-orm#4852](https://github.com/drizzle-team/drizzle-orm/issues/4852)). Upstream fix lands in `drizzle-kit@beta` (Drizzle v1). |
| `postcss@^8.5.23` | Kept. Next.js 16.4.5 already depends on `postcss@8.5.23`. |
| `sharp@0.35.5` | Smallest 0.35 release outside the audited range below 0.35.5. |
| `uuid@^11.1.1` | Patches GHSA-w5hq-g745-h8pq. `next-auth@4.24.14` still depends on `uuid@^8.3.2`. |
| `js-yaml@4.3.2`, `cross-spawn@7.1.2`, `source-map-js@1.2.2`, `baseline-browser-mapping@2.11.0`, `browserslist@4.28.7`, `vite@8.1.6`, `@simplewebauthn/server@13.3.2` | Smallest patched versions inside the ranges already accepted by their parents. |
| `undici@6.29.1` under `@vercel/blob`, `undici@7.30.1` under `cheerio` | Keeps the two major lines separate. |
| `css-what@8.1.0` under `cheerio` | No patched 6.x release. Validated with the existing Cheerio tests and the local HTTP smoke. Cheerio was not downgraded. |
| `typescript-eslint@8.73.0` and `minimatch@11.0.10` | 8.73.0 is the first 8.x release that accepts Minimatch 11. 11.0.10 is the first 11.0 release outside 11.0.6–11.0.9. |
| `brace-expansion@1.1.21` below 1.1.21, and `@5.0.12` below 5.0.12 | Patches the 1.x copy. Minimatch 11.0.10 resolved Brace Expansion 5.1.4 through its own `^5.0.12` range. |

Remove overrides when upstream packages ship fixed versions on the versions PostForge uses.

## Updating `@tgoliveira/secure-auth`

The app depends on `file:vendor/secure-auth`, not the published npm tarball. Provenance is `vendor/secure-auth/PROVENANCE.md`.

1. Replace that directory from a pinned commit of `packages/secure-auth` in `next-secure-auth-starter`. Keep `LICENSE` and update `PROVENANCE.md`.
2. Keep Zod at an exact `>=4.6.6` release and the Outpost peer on the exact Outpost version this app installs.
3. Do not commit `vendor/secure-auth/dist`. `npm run dev`, `npm run db:generate`, `npm run db:studio`, and the validate scripts build it.
4. Run `npm install` so the root lockfile records the toolchain (`tsup`, `@types/qrcode`) and the package dependencies.
5. Run the validation commands above.
6. Smoke-test login, register, and `/admin` access.

Auth logic lives in the package — do not reimplement it in PostForge.

## Peer dependency conflicts

- Resolve by upgrading the **consumer** peer to the range the package declares.
- If a peer is optional (OAuth providers), missing env vars are fine; missing required peers are not.
- Prefer `overrides` only for **transitive** vulnerabilities with no upstream fix (see table above).

## Dependency classification

| Package | Kind | Notes |
| --- | --- | --- |
| `drizzle-orm` | `dependencies` | Runtime DB access |
| `drizzle-kit` | `devDependencies` | Migrations / generate only |
| `tsx` | `devDependencies` | CLI import script |
| `vitest` | `devDependencies` | Tests |
| `next` | `dependencies` | App framework |
| `@tgoliveira/secure-auth` | `dependencies` | Auth composition root |
| `next-auth` | `dependencies` | Required peer of secure-auth |

## Follow-ups owned elsewhere

| Issue | Owner | Notes |
| --- | --- | --- |
| `drizzle-kit` + `@esbuild-kit/esm-loader` | drizzle-team | Fixed in `drizzle-kit@beta`; migrate to Drizzle v1 when stable. |
| `next-auth` + `uuid@8` | next-auth / secure-auth | `next-auth@4.24.14` has no uuid 11 release yet; PostForge overrides uuid until upstream updates. |
| `next` + bundled `postcss` | Vercel | `next@16.3.0+` bundles `postcss@8.5.10+`; remove postcss override after upgrading Next stable. |
