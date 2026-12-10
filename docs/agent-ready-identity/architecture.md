# Professional identity architecture

The public professional surface reads one module, `src/modules/public/professional-profile.ts`. Pages, JSON-LD, sitemap entries, and the AI discovery files consume that module. Runtime canonical URLs use `getBlogConfig().baseUrl`. The repository default origin stays `https://www.tgoliveira11.tech`.

```mermaid
flowchart LR
  resume["Sanitized résumé extract"] --> canon["professional-profile.ts"]
  canon --> pages["HTML pages"]
  canon --> json["GET /profile.json"]
  canon --> seo["Person JSON-LD and llms files"]
  canon --> map["Sitemap HTML URLs"]
  config["blog baseUrl"] --> pages
  config --> json
  config --> seo
  config --> map
```

## Data rules

- Dates are `YYYY-MM`, or `null` when a role is current.
- `dataUpdatedAt` is `2026-12-10` and changes only when the public facts change.
- `actualRole.status` is `employment`. `targetRoles[].status` is `interest`.
- Skills carry practice (`hands-on`, `accountable-leadership`, `writing`), evidence ids, and a last-known period.
- Projects include limitations. Writing links are labeled when they are illustrative.
- The public JSON builder omits email and other contact fields that are not LinkedIn or GitHub.
- Zod validation lives in `professional-profile.schema.ts`. Referential checks live beside the data and throw from the profile route before a response is sent.

## Routes

HTML pages are the indexable documents. `/profile.json` is linked from the résumé and recruiter pages and from `llms.txt`. It is not in the XML sitemap. No PDF route exists.

Article pages add `ProfessionalContextLinks` from the article category and slug. That component does not write to the database.

## Editing

1. Update `professional-profile.ts`.
2. Keep evidence ids, role ids, and project ids referentially valid.
3. Run `src/modules/public/professional-profile.test.ts`.
4. Change `PROFESSIONAL_DATA_UPDATED_AT` only when a public fact changes.
