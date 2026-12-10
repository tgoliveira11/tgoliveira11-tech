import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createOutpost } from "@tgoliveira/outpost";
import { FakeEmailProvider, NoopLogger } from "@tgoliveira/outpost/adapters";
import {
  DrizzleApiKeyRepository,
  DrizzleAuditRepository,
  DrizzleOutboxRepository,
  DrizzleSuppressionRepository,
  DrizzleWebhookEventRepository,
  type OutpostDb,
} from "@tgoliveira/outpost/drizzle";
import { OutpostEmailProvider } from "@tgoliveira/secure-auth/outpost";
import postgres, { type Sql } from "postgres";
import { loadEnvFiles } from "@/lib/load-env";

loadEnvFiles();

const databaseUrl = process.env.DATABASE_URL;
const emptyName = "codex_sa_empty";
const upgradedName = "codex_sa_from_0006";

function databaseUrlFor(name: string): string {
  const url = new URL(databaseUrl ?? "postgres://localhost/postgres");
  url.pathname = `/${name}`;
  return url.toString();
}

function journalThrough(maxIdx: number): string {
  const dir = mkdtempSync(join(tmpdir(), "drizzle-through-"));
  cpSync("drizzle", dir, { recursive: true });
  const journalPath = join(dir, "meta/_journal.json");
  const journal = JSON.parse(readFileSync(journalPath, "utf8")) as {
    entries: Array<{ idx: number }>;
  };
  journal.entries = journal.entries.filter((entry) => entry.idx <= maxIdx);
  writeFileSync(journalPath, JSON.stringify(journal, null, 2));
  return dir;
}

async function applyMigrations(url: string, folder: string): Promise<void> {
  const sql = postgres(url, { max: 1 });
  try {
    await migrate(drizzle(sql), { migrationsFolder: folder });
  } finally {
    await sql.end({ timeout: 5 });
  }
}

describe.skipIf(!databaseUrl)("secure-auth migration and local outbox enqueue", () => {
  const tempDirs: string[] = [];
  let admin: Sql | null = null;
  let keptUserId = "";
  let keptOutboxId = "";

  beforeAll(async () => {
    const adminUrl = new URL(databaseUrl!);
    adminUrl.pathname = "/postgres";
    admin = postgres(adminUrl.toString(), { max: 1 });
    for (const name of [emptyName, upgradedName]) {
      await admin.unsafe(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
      await admin.unsafe(`CREATE DATABASE ${name}`);
    }

    await applyMigrations(databaseUrlFor(emptyName), "drizzle");

    const through0006 = journalThrough(6);
    tempDirs.push(through0006);
    const upgradedUrl = databaseUrlFor(upgradedName);
    await applyMigrations(upgradedUrl, through0006);

    const seeded = postgres(upgradedUrl, { max: 1 });
    try {
      const users = await seeded<{ id: string }[]>`
        insert into users (email, auth_provider)
        values ('kept-through-0007@example.com', 'credentials')
        returning id
      `;
      const outbox = await seeded<{ id: string }[]>`
        insert into outpost_outbox (
          idempotency_key, recipient_hmac, recipient_sealed, body_sealed, subject, provider
        )
        values (
          'pre-existing-outbox',
          'pre-existing-hmac',
          '{"v":1}'::jsonb,
          '{"v":1}'::jsonb,
          'already queued',
          'fake'
        )
        returning id
      `;
      keptUserId = users[0].id;
      keptOutboxId = outbox[0].id;
    } finally {
      await seeded.end({ timeout: 5 });
    }

    await applyMigrations(upgradedUrl, "drizzle");
  }, 120_000);

  afterAll(async () => {
    for (const dir of tempDirs) {
      rmSync(dir, { recursive: true, force: true });
    }
    if (!admin) return;
    for (const name of [emptyName, upgradedName]) {
      await admin.unsafe(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    }
    await admin.end({ timeout: 5 });
  });

  it("applies 0007 on an empty database", async () => {
    const sql = postgres(databaseUrlFor(emptyName), { max: 1 });
    try {
      const [preferences] = await sql<{ name: string | null }[]>`
        select to_regclass('public.user_preferences') as name
      `;
      const [broker] = await sql<{ name: string | null }[]>`
        select to_regclass('public.webauthn_broker_operations') as name
      `;
      const revision = await sql<{ column_default: string | null }[]>`
        select column_default
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'passkey_credentials'
          and column_name = 'counter_revision'
      `;
      const webhook = await sql<{ column_name: string }[]>`
        select column_name
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'outpost_webhook_events'
          and column_name in ('provider_event_id', 'verified_at', 'disposition')
      `;

      expect(preferences.name).toBe("user_preferences");
      expect(broker.name).toBe("webauthn_broker_operations");
      expect(revision[0]?.column_default).toContain("0");
      expect(webhook.map((row) => row.column_name).sort()).toEqual([
        "disposition",
        "provider_event_id",
        "verified_at",
      ]);
    } finally {
      await sql.end({ timeout: 5 });
    }
  });

  it("keeps rows that existed at 0006 when 0007 is applied", async () => {
    const sql = postgres(databaseUrlFor(upgradedName), { max: 1 });
    try {
      const [user] = await sql<{ email: string }[]>`
        select email from users where id = ${keptUserId}
      `;
      const [outbox] = await sql<{ state: string; subject: string }[]>`
        select state, subject from outpost_outbox where id = ${keptOutboxId}
      `;
      const [revision] = await sql<{ column_name: string }[]>`
        select column_name
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'passkey_credentials'
          and column_name = 'counter_revision'
      `;

      expect(user.email).toBe("kept-through-0007@example.com");
      expect(outbox).toEqual({ state: "queued", subject: "already queued" });
      expect(revision.column_name).toBe("counter_revision");
    } finally {
      await sql.end({ timeout: 5 });
    }
  });

  it("enqueues through Outpost and leaves the row queued without sending", async () => {
    const sql = postgres(databaseUrlFor(emptyName), { max: 1 });
    const fake = new FakeEmailProvider();
    try {
      const outpostDb = drizzle(sql) as unknown as OutpostDb;
      const outpost = createOutpost({
        repositories: {
          outbox: new DrizzleOutboxRepository(outpostDb),
          suppressions: new DrizzleSuppressionRepository(outpostDb),
          audit: new DrizzleAuditRepository(outpostDb),
          apiKeys: new DrizzleApiKeyRepository(outpostDb),
          webhookEvents: new DrizzleWebhookEventRepository(outpostDb),
        },
        providers: [fake],
        recipientHmacKey: "integration-test-hmac-key",
        logger: new NoopLogger(),
        encryption: { mode: "none" },
      });
      const provider = new OutpostEmailProvider(outpost);
      const message = {
        idempotencyKey: "verify-email-integration",
        to: "person@example.com",
        subject: "Verify your email",
        html: "<p>Verify</p>",
        text: "Verify",
        metadata: { template: "verify-email" },
      };

      await provider.send(message);
      await provider.send(message);

      const rows = await sql<{ state: string; subject: string; provider_message_id: string | null }[]>`
        select state, subject, provider_message_id
        from outpost_outbox
        where idempotency_key = 'verify-email-integration'
      `;
      const audit = await sql<{ event_type: string }[]>`
        select event_type from outpost_audit_events
      `;

      expect(fake.sent).toEqual([]);
      expect(rows).toEqual([
        {
          state: "queued",
          subject: "Verify your email",
          provider_message_id: null,
        },
      ]);
      expect(audit.map((row) => row.event_type)).toContain("enqueued");
    } finally {
      await sql.end({ timeout: 5 });
    }
  });
});
