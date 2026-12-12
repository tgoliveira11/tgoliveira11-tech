import { createOutpost } from "@tgoliveira/outpost";
import { FakeEmailProvider, NoopEncryptor, NoopLogger } from "@tgoliveira/outpost/adapters";
import type { OutpostDb } from "@tgoliveira/outpost/drizzle";
import { sql } from "drizzle-orm";
import { db, closeDb } from "@/db/get-db";
import { requireEnv } from "@/lib/env";
import { loadEnvFiles } from "@/lib/load-env";
import { buildOutpostRepositories } from "@/lib/outpost/outpost-repositories";
import { readOutpostMlKemKeys } from "@/lib/outpost/outpost-encryption";

async function main() {
  loadEnvFiles();
  const command = process.argv[2];
  if (command === "--status") {
    const counts = await db.execute(sql`
      select state, recipient_sealed->>'alg' as recipient_alg,
        body_sealed->>'alg' as body_alg, count(*)::integer as count
      from outpost_outbox
      group by 1, 2, 3
      order by 1, 2, 3
    `);
    console.table(counts);
    return;
  }

  if (command !== "--apply") {
    throw new Error("Use --status or --apply");
  }
  const keys = readOutpostMlKemKeys();
  const outpostDb = db as unknown as OutpostDb;
  const outpost = createOutpost({
    repositories: buildOutpostRepositories(outpostDb),
    providers: [new FakeEmailProvider()],
    logger: new NoopLogger(),
    recipientHmacKey: requireEnv("OUTPOST_RECIPIENT_HMAC_KEY"),
    encryption: { mode: "ml-kem-768", ...keys },
  });
  const rejectUnsupportedSeal = {
    async open(): Promise<never> {
      throw new Error("Unsupported legacy cipher");
    },
  };
  let afterId: string | undefined;
  for (;;) {
    const page = await outpost.migrateSeals({
      activeKeyId: keys.activeKeyId,
      legacyOpeners: {
        plain: new NoopEncryptor(),
        "aes-256-gcm": rejectUnsupportedSeal,
        "hybrid-rsa-aes-256-gcm": rejectUnsupportedSeal,
      },
      afterId,
    });
    const { lastId, ...counts } = page;
    console.log(counts);
    if (page.failed || page.conflicts || page.skippedSending || page.auditFailed) {
      throw new Error("Outpost migration needs operator review");
    }
    if (page.done) break;
    if (!lastId || lastId === afterId) throw new Error("Outpost migration cursor did not advance");
    afterId = lastId;
  }
}

main()
  .catch(() => {
    console.error("Outpost seal operation failed. Review aggregate status and operator prerequisites.");
    process.exitCode = 1;
  })
  .finally(closeDb);
