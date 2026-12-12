# Outpost encryption rollout

Node.js 24.7 or later is required. Configure only server environment variables.
Set `OUTPOST_ML_KEM_KEY_ID` to a stable identifier, `OUTPOST_ML_KEM_PUBLIC_KEY`
to standard Base64 SPKI DER, and `OUTPOST_ML_KEM_PRIVATE_KEY` to standard Base64
PKCS#8 DER. Generate the ML-KEM-768 pair with Node's `generateKeyPairSync` in
a trusted environment. Store the private key as a sensitive production variable
and keep an encrypted recovery copy outside the database. Keep the existing
`OUTPOST_RECIPIENT_HMAC_KEY`.

1. Confirm the production database identity and point-in-time recovery. On the
   intended database, run `npx tsx scripts/outpost-migrate-seals.ts --status`.
   The command reports only counts by state and algorithm.
2. Deploy with `OUTPOST_ENCRYPTION_MODE=ml-kem-768-transition`. New messages
   are sealed with ML-KEM. This deployment can read existing `plain` rows and
   remains the compatibility rollback target once any new seal is written.
   Verify the deployment before changing stored rows.
3. Pause the Outpost worker and wait for in-flight sending to finish. With
   the same production database and keys, run
   `npx tsx scripts/outpost-migrate-seals.ts --apply`. It stops on failures,
   conflicts, in-flight sends, or audit errors and is safe to resume from the
   beginning after review. No real email is sent by this command. Verify that
   subsequent status and apply runs show no pending legacy rows. Retention-
   redacted rows can remain redacted.
4. Deploy with `OUTPOST_ENCRYPTION_MODE=ml-kem-768` and resume the worker.
   Verify queue reads and worker health. For rollback, restore transition mode
   with the same key. Keep earlier backups under the original retention and
   access controls because they can contain pre-migration data.

For a manual mail check, temporarily set `OUTPOST_DELIVERY_CHECK=1` and deploy.
The configured site administrator can queue one fixed test per active key,
addressed to their own signed-in email. Check the queue before using the manual
worker. Remove the flag and redeploy after verification.

The current configuration supports one active key pair. Retain it while its
envelopes are needed. Plan and test keyring support before rotating. The
Outpost protects the recipient and message body in the queue. Subject,
metadata, provider delivery and direct Secure Auth email are outside this
change.
