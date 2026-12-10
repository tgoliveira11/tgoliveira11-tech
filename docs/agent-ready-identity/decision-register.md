# Decision register

| ID | Decision | Rationale |
|----|----------|-----------|
| D1 | Current public title is Engineering Lead - AI Platforms & Agentic Systems at TELUS Digital. | That is the formal title on the 2026 résumé. |
| D2 | Headline is Engineering Leader · Engineering Management · Technical Program & Delivery Management. | Positioning from the résumé. Engineering Director is a role interest only. |
| D3 | Location is São Paulo, Brazil. | Current résumé. The previous site said Santos. Uruguay residency is not published. |
| D4 | Team scope is 20 distributed professionals, 16 in India and 4 in the US. | Résumé wording. The page states organization scope. |
| D5 | TecleTaxi scale is about 50 professionals in a multidisciplinary organization. The 2015 funding round has no amount. | The résumé does not give an engineering headcount or a funding amount. |
| D6 | Repository canonical origin stays `https://www.tgoliveira11.tech`. | `next.config.ts`, the blog-config default, and the author website already use it. Production HTML currently emits the apex host from the deployed `baseUrl`. That setting was not changed. |
| D7 | PDF résumé is not copied into the repo or any route. | Owner review of contact exposure is still required. HTML is the public résumé. |
| D8 | `/profile.json` and PDF are omitted from the XML sitemap. | HTML pages are the indexable documents. |
| D9 | Robots training rules were not changed. | No owner approval to change training versus retrieval policy. Admin, auth, and account disallows stay. |
| D10 | The identity diff did not upgrade dependencies or run `npm audit fix`. | Those findings were recorded first. The later dependency pass is D13. |
| D13 | Apply the smallest patched version that stays compatible, and do not use `npm audit fix --force`. | Next.js moves from 16.2.11 to 16.4.5, the first release outside the audited range. Direct Zod moves to 4.6.6. Nested Zod 3 in Outpost 1 and secure-auth stays, because the published fixes are not compatible with this app. |
| D14 | Keep Outpost 1.2.0 and secure-auth 0.5.0 after checking a coordinated upgrade. | Zod 3.25.76 is the newest stable 3.x and remains inside `< 4.6.6`. secure-auth 0.13.0 still peers Outpost `^1.0.0`. Outpost 2.1.1 still exports the symbols this app calls, but `npm install --package-lock-only` fails with ERESOLVE for Outpost 2.0.0 plus secure-auth 0.5.0 and for Outpost 2.1.1 plus secure-auth 0.13.0. Outpost 2 would also leave secure-auth's Zod 3 install in place. |
| D15 | Vendor secure-auth from Git commit `140a68792a96a19ddf2a17f2053679ad72f87bd9` and pin Outpost `2.1.1` plus Zod `4.6.7`. | The published tarball still depends on Zod 3. That commit already depends on Zod `^4.4.3` and is MIT. The local pin tightens Zod to `4.6.7` and the Outpost peer to exact `2.1.1`. A separate install with `--legacy-peer-deps=false` resolved that pair. `dist/` stays out of git. `scripts/build-secure-auth.mjs` runs before `dev`, `db:generate`, `db:studio`, and the validate scripts. Install-time `prepare` was not used: it would pull the upstream test toolchain into the audit, and `npm ci --omit=dev` would not have the compiler. Drizzle migration `0007` is additive and has snapshot `0007_snapshot.json`. |
| D11 | Record the 2026-12-10 OpenAI Web Search baseline and the README review, and do not treat either as a ranking or a full metadata audit. | Seven short responses exposed neither the name nor the domain. Public READMEs were reviewed; `liveMetadataChecked` stays false because stars, license, and commit metadata were not re-fetched. |
| D12 | Article context links are rendered by the site, not written into post rows. | Avoids production database edits. |
