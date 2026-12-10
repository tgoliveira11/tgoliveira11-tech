# Local pin

This directory is a local copy of `@tgoliveira/secure-auth` from the public repository
[next-secure-auth-starter](https://github.com/tgoliveira11/next-secure-auth-starter).

| Field | Value |
| --- | --- |
| Commit | `140a68792a96a19ddf2a17f2053679ad72f87bd9` |
| Path | `packages/secure-auth` |
| License | MIT (`LICENSE`, Copyright (c) 2026 Thiago Oliveira) |
| Package version field | `0.13.0` (the version declared at that commit) |
| Zod | exact `4.6.7` (upstream at this commit declared `^4.4.3`) |
| Outpost peer | exact `2.1.1` (upstream at this commit declared `^1.0.0`, optional) |

The published npm tarball `0.13.0` still depends on Zod 3. This copy follows the Git source at the commit above, which already depends on Zod 4. This package is not published.

`dist/` is a local build product. It is gitignored and is not part of the diff. `scripts/build-secure-auth.mjs` builds it with `tsup` `8.5.1`, the TypeScript already installed at the app root, and `@types/qrcode` `1.5.6`. Those versions are pinned in the root `package-lock.json`. The script runs before `dev`, `db:generate`, `db:studio`, `typecheck`, `test`, `test:coverage`, and `build`, so those commands do not need a previous typecheck. It does not need a `node_modules` directory inside this folder before `npm ci`. A stamp at `dist/.build-stamp` skips the build when the source and those toolchain packages are unchanged. `npm ci` may still create `vendor/secure-auth/node_modules/jose` when that dependency is not hoisted; that directory is gitignored.

## Why this is not an install-time build

`npm ci` in CI does not compile this package. The following `npm run typecheck`, `npm test`, and `npm run build` steps do. An install lifecycle (`prepare` or `postinstall`) was rejected:

- Putting the compiler on this package pulls its install set into the app. The upstream dev set includes Vitest 3 and Happy DOM, and a file dependency install of that set showed up in `npm audit`, including `npm audit --omit=dev`.
- A production `npm ci --omit=dev` would not include a dev-only compiler, so a `prepare` script would fail unless `tsup` were shipped as a runtime dependency.
- This environment's npm can skip dependency install scripts until they are allowed. A lifecycle build would not be a reliable local path even when CI runs scripts.

The tradeoff is that `npm ci` alone leaves `dist/` absent. The next standard script creates it. CI already runs those scripts after `npm ci`, so no workflow change is required.

## Local edits relative to the commit

- `dependencies.zod` is exact `4.6.7` (`>=4.6.6`, the same pin as Outpost 2.1.1).
- `peerDependencies["@tgoliveira/outpost"]` is exact `2.1.1`.
- Upstream `devDependencies` and the test, coverage, lint, and typecheck scripts are omitted. This app does not install or run that toolchain.
- Three upstream test files are omitted from this snapshot because Gitleaks classifies fixture strings in them as `generic-api-key`: `src/lib/__tests__/api-client.test.ts`, `src/lib/passkey/request-portable-vault-grant.test.ts`, and `src/server/routes/handlers/__tests__/passkey-portable-vault-grants-routes.test.ts`. The app's own auth and outbox integration tests stay in the app tree. Gitleaks is unchanged.
- `prepublishOnly` refuses publication.
- `publishConfig.access` was removed.
- This file was added.

Auth, MFA, session, passkey, and outbox behavior otherwise stays the upstream source. Schema changes required by this source are additive and live in `drizzle/0007_secure_auth_013_outpost_2.sql`. `drizzle/meta/0007_snapshot.json` is the Drizzle snapshot for that migration, chained from `0006`. A later `npm run db:generate` should not ask to recreate those objects. Outpost 2 tables `outpost_agent_actions` and `outpost_inbox_messages` are not part of this migration: this app does not export them as Drizzle tables, and `createOutpost` is not given an agent-action repository.
