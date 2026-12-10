# Release review

No release, tag, deploy, commit, or pull request is part of this change.

- `VERSION` and package version stay `0.1.3`.
- Privacy review: the PDF résumé stays out of the repository and out of every route until the owner approves file and contact exposure. Public pages do not publish an email address. `/resume` and `/contact` meta descriptions describe the pages only; the approval note and the note that email is absent stay in this review, not in those descriptions.
- Production database, Vercel, and external accounts were not modified.
- On Node 20.20.2, `npm audit` and `npm audit --omit=dev` both report 0 after Outpost `2.1.1` and the local secure-auth pin. See `findings-register.md` F1 and `audit-final.json`. The earlier 3-high result remains in `audit-after.json`.
- The repository canonical origin was not switched to the apex host that production metadata currently emits.

Before any later release:

1. Owner reviews the diff, the HTML claims, and the PDF decision.
2. Decide whether production `baseUrl` should remain the apex host.
3. Treat the dependency audit separately.
4. Run `npm run validate` on the reviewed tree.
