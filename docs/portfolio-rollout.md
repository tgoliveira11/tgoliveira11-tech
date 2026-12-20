# Portfolio acceptance plan

1. P0. Preserve the editorial palette, portrait and sticky navigation. Test the three hiring paths above the fold and the eight sections in PDF order. Keep old fragment targets and keyboard access.
2. P0–P1. Build six filterable corporate cards and canonical interview pages under /projects. Verify all eight competency filters, scope, outcome, nine narrative blocks, conceptual diagrams, disclosure notes and return paths.
3. P0–P2. Separate /portfolio, /products and /open-source. Use one /portfolio/[slug] per repository. Check filters, maturity evidence, screenshots, licenses, external link isolation and MCP links.
4. P1. Verify three leadership dimensions before job examples, booking and professional resources. Check three curated articles, five compact links and blog taxonomy.
5. P2. Validate analytics with a local collector, route discovery, keyboard and responsive browser checks, CI and production. Use only confirmed public facts. Require owner confirmation for any disputed scope, status or availability.

## Scope and decisions

The owner confirmed the career figures, title, availability, editorial picks, use of public project screenshots and conceptual diagrams. Personal location is excluded by request, including from structured data, résumé, role entries and discovery documents. Retain remote eligibility. International teams describe project scope. Do not infer personal residence from them.

A hiring reader should reach experience, evidence and a conversation directly. A technical reader should be able to assess a decision, inspect the underlying project and follow the code or guide. Both paths use the same content records. No route migration, account change or production data migration is required.

## Delivery and acceptance matrix

| Review pages | Implementation sequence | Observable check |
| --- | --- | --- |
| 1–2 · P0 | Preserve the portrait, green palette and serif headings. Put Experience, Case Studies, Projects, Insights, search and For Recruiters in the sticky header. Keep the brand linked home. | Open Projects with Enter, tab into All projects, dismiss with Escape and check focus. Keep search labeled and priority links visible on mobile. Repeat with dark and light preferences and reload. |
| 3–4 · P0 | Introduce engineering leadership across AI and platforms. Show experience, four cases, three solutions, three insights, compact articles and contact before the footer. | Check all three hero actions above the fold. Verify 24+ years, distributed scope of 20, four cloud ecosystems and the earlier multidisciplinary scope of about 50. Check TELUS, GOL via CBYK, Zuri, TecleTaxi and Interfactory in context. |
| 5 · P0 | Build the case inventory from professional data. Distinguish accountability, challenge and effect. | All returns six. AI, Leadership, Architecture, Cloud, Data, Product, Delivery and Fintech each return matches. Keep fragment IDs addressable after filtering. |
| 6 · P1 | Publish one narrative per case with breadcrumb, abstract flow and disclosure. | Open each canonical path, inspect summary, challenge, scope, architecture, decisions, execution, outcomes, lessons and resources. Follow the return link to its original fragment. Avoid proprietary figures, internal diagrams and client data. |
| 7–8 · P0/P1 | Share technical notes across the full catalog, Products and Open Source. Include PostForge, Outpost and SelahKeep in Products. Separate accepted third-party work from owned projects. | Filter by type, competency and maturity, reset, follow all 13 details and check purpose, status, design choices, testing and limitations. External actions open isolated tabs with an accessible warning. Internal pages stay in the current tab. Check all three MCP records at the existing fragment. |
| 9 · P1 | Explain leadership dimensions before expandable job titles. Offer a short path from scope to conversation. | Locate remote availability, languages, résumé, LinkedIn, GitHub and Schedule an introduction. Inspect the booking URL without submitting an appointment. |
| 10 · P1 | Select text-to-SQL, architecture and mobility articles. Follow with five to eight distinct links and an invitation to connect. Put taxonomy on the blog. | Validate published-only ordering and fallback with fewer articles. Verify links to the blog, categories and tags. |
| 11 · P2 | Link four optimized first-party captures, conceptual diagrams, canonical URLs, sitemap, discovery text and analytics. | Compare rendered paths with canonical URLs, verify assets and run the local event collector. Inspect public HTML, profile and discovery text for accidental personal location. |

## Verification and deployment

1. Run `npm run validate` with isolated PostgreSQL and the CI seed. Use `npm run smoke:professional -- http://127.0.0.1:3011 --seeded` only with the exact fixture. Additional published articles change its expected pagination.
2. Run `npm run smoke:analytics -- http://127.0.0.1:3011` with the local collector. Exercise the full editorial selection separately. Capture 390 × 844 and 1280 × 900 views, check overflow and verify anchor offsets against the sticky header.
3. Review public evidence and the owner confirmations. Merge only the reviewed head after CI. Check the Vercel deployment for the exact merge SHA. Repeat HTTP and browser checks against the canonical host without submitting forms or sending synthetic analytics.
4. Compare navigation into experience, cases and products with downstream technical, résumé, contact and booking clicks. Review opportunity quality with the owner. A booking click alone does not establish a completed meeting. Never send article bodies, recruiter identities or query strings to analytics.
5. If routing, privacy or theme regressions occur, stop promotion, fix forward or revert the affected change through review. Keep the location removal in place. Recheck the affected path and discovery endpoints on the new deployment.
