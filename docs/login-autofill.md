# Login and password manager maintenance

The site uses Secure Auth 0.16.3 with two-step login and saved-login submission.
Keep NextAuth 4 on UUID 11 and allow Secure Auth to use UUID 14. The route
marker is a rendering hint only. Never authorize a request from a header,
email draft, client session or query parameter. Keep the existing cookie
prefix, server challenge checks, CSRF protections and form POST rewrites.

## Regression checklist

- Record the package version and source. Run the published npm build separately
  from any candidate build. Never use a candidate result to approve a release
  of a different artifact.
- Check saved credentials on page load and manual selection in the extension
  separately. In both cases allow eight seconds with the pointer over the
  passkey button. Check that a deliberate Continue still advances immediately.
- Request /admin with a pending OAuth session. Expect HTTP 403 without admin
  content. Keep Next.js authInterrupts enabled while the guard uses forbidden().
- Use an authorized, isolated HTTPS host with a stable origin, matching
  callbacks and WebAuthn settings. Use one matching item per site in an
  unlocked Firefox Enpass extension with autofill on page load, sign-in
  after filling, OTP and passkey support enabled. Do not log credentials,
  assertions, cookies, tokens or codes.
- Inspect the initial HTML for a visitor. The email is a username field.
  The password is not required until the password step. Check the passkey
  choice after capability detection. Only the email draft may cross the
  document navigation in session storage. Never put it in the URL.
- With a saved email, hover over or focus the passkey option for eight
  seconds. Verify no navigation. Choose the passkey, confirm the platform
  prompt and expect a new MFA document without a password POST.
- After Continue, wait for password autofill and move directly to the
  passkey button without clicking the password field or pressing a key.
  Hover for eight seconds, choose the passkey and verify one successful
  assertion, zero password submissions and one MFA. Repeat after selecting
  the same saved item again on the email step.
- In a fresh tab, let a saved email advance to the password document.
  Verify saved password submission once and credential challenge rendering.
  Test CAPTCHA separately with manual completion. Never disable it to make
  autofill work.
- Return from OAuth with pending MFA. Expect the session email in the
  first document. A stale credentials challenge must not supply this email.
  Check a visible read-only username, a single numeric one-time-code input
  and preservation of leading zeros. Verify one POST after six digits and
  no access to admin until the server accepts the factor.
- Check manual submit during debounce, incorrect code, expired challenge
  and backup codes. An open backup section or an error must suppress OTP
  auto-submit. Confirm redirect to the configured destination without a
  manual reload. Verify logout returns to the public homepage. Wait at least eight seconds and check that no login POST occurs before verifying guest redirects.
- Run npm run validate with disposable fixtures and run the local consulting
  idle check against the production build. Mocked session, WebAuthn and
  browser tests do not certify the actual extension or an identity provider.

## Isolated Firefox and Enpass run, December 23, 2026

The official npm package 0.16.2 was tested with a paired Firefox profile,
a single fictitious account and real Enpass autofill on an isolated HTTPS
origin. Each successful flow submitted MFA once and returned to the public
homepage on logout without re-entry during a nine-second observation.

- Automatic saved login submitted the password once.
- Passkey after eight seconds of hover, passkey after selecting the same
  saved item and passkey from the password step all completed without
  submitting a password.
- Simulated OAuth return with real Enpass TOTP reached the admin dashboard.
  The external provider was not exercised.
- Selecting the already filled item without clearing the email and then
  pressing Continue exposed a limitation. Both hover sequences (before
  and after selection, or only after selection) retained Continue with
  no password navigation before the click. The next document showed
  the password field but no credentials were submitted within 22 seconds.
  Repeating both sequences with a QA-only proxy keeping the visible URL
  at /login also failed twice. Removing the query did not resolve this.
  As a control, Continue without reselecting the filled item completed
  password login and MFA once. The cause remains unresolved. Retest all
  four cases before approving deployment. Keep the proxy out of production.

### Follow-up with the Secure Auth maintainer

On the first isolated origin, replacing the read-only email input with
account text and a hidden username failed all three manual reselection
trials. A restored npm build failed the same control. On a second local
HTTPS origin with a separate synthetic item, automatic login passed.
Reselection failed twice at eight seconds but succeeded once at 35 seconds
with a single password submission, MFA and logout. This does not establish
a timeout threshold. A lab-only navigation using assign instead of replace
also failed at eight seconds. Neither experiment is part of this site.

### Reproducing the SelahKeep comparison

Use an isolated, trusted HTTPS origin with a recognized public suffix
and exactly one matching synthetic item. Map the dedicated QA hostname
to loopback only, verify resolution before use and remove the mapping
and QA certificate trust afterwards. Never send requests to a public
example service. Do not reuse production credentials or change vault settings.

With Firefox and Enpass paired, select the matching suggestion without
clearing the prefilled email. Confirm it closes, then verify a synthetic
Continue click and a submit event before the explicit click. Recalculate
the passkey button position and verify pointer entry. Continue must stay
visible and the password field hidden until the explicit choice. Measure
actual browser events. Never record field values, cookies or assertions.

The same official 0.16.2 build failed both eight-second repetitions on
the .test origin with the SelahKeep script. Native navigation, keeping
the same document and suppressing the early submit did not fix this
reliably. On the isolated .edu origin with a new matching QA item, all
three eight-second and both twelve-second trials passed. The intervals
between synthetic and explicit clicks were 8185, 8125, 8096, 12150 and
12088 ms. Each reached the dashboard with one password POST, one MFA
submission and no re-entry for ten seconds after logout. The origin and
item changed together. These results do not isolate an extension cause.

Keep a separate QA database per WebAuthn relying party. A fixture with
credentials from two domains produced an RP ID verification failure.
The original credentials were preserved. Only the current RP credential
was active in the isolated copy. Do not relax origin or RP verification.
Budget MFA attempts across runs and let rate limits expire naturally.

Both controls (no reselection and clearing the email before selection),
automatic password login, first-step passkey with and without reselection,
and simulated OAuth with real TOTP passed on the new origin. The original
origin verified the second-step passkey with no password submission. On
the new origin both controls appeared but automatic password sign-in
completed before passkey selection. Count that as a password run only.

On a separate run on the new origin, reselecting the same item, hovering
for eight seconds and choosing Continue opened the password step. Clicking
the password field immediately paused automatic submission. Enpass filled
the password, but choosing the passkey resulted in zero password POSTs,
one successful passkey verification and one MFA submission. The dashboard
opened and logout held for ten seconds. This test used an extra focus click.
No lab instrumentation, host mapping or test account is part of the app.

## Official 0.16.3 follow-up, December 23, 2026

With the same isolated origin and paired Firefox and Enpass profile, both
second-step passkey runs passed. After password autofill, the pointer went
directly to the passkey button. The measured hover intervals were 8.175
seconds without reselection and 8.174 seconds after selecting the same
item again. Neither run required clicking the password field. Each recorded
one successful passkey verification, zero password POSTs, one MFA submission,
dashboard access and ten seconds on the public homepage after sign-out.
