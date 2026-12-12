import { generateKeyPairSync, type KeyObject } from "node:crypto";
import { createOutpost, ML_KEM_768_SUITE } from "@tgoliveira/outpost";
import { FakeEmailProvider, NoopEncryptor } from "@tgoliveira/outpost/adapters";
import {
  InMemoryApiKeyRepository,
  InMemoryAuditRepository,
  InMemoryOutboxRepository,
  InMemorySuppressionRepository,
  InMemoryWebhookEventRepository,
} from "@tgoliveira/outpost/testing";
import { afterEach, expect, it, vi } from "vitest";
import { readOutpostEncryption } from "./outpost-encryption";

function mlKemKeyPair() {
  const generate = generateKeyPairSync as (type: string) => {
    publicKey: KeyObject;
    privateKey: KeyObject;
  };
  return generate("ml-kem-768");
}

afterEach(() => vi.unstubAllEnvs());

it("keeps encryption opt-in and rejects unknown or incomplete settings", () => {
  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", undefined);
  expect(readOutpostEncryption()).toEqual({ mode: "none" });
  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", "typo");
  expect(() => readOutpostEncryption()).toThrow(/MODE/);
  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", "ml-kem-768");
  vi.stubEnv("OUTPOST_ML_KEM_KEY_ID", undefined);
  expect(() => readOutpostEncryption()).toThrow(/KEY_ID/);
});

it("reads legacy rows during transition and delivers resealed rows in strict mode", async () => {
  const { publicKey, privateKey } = mlKemKeyPair();
  const outbox = new InMemoryOutboxRepository();
  const provider = new FakeEmailProvider();
  const options = {
    repositories: {
      outbox,
      audit: new InMemoryAuditRepository(),
      suppressions: new InMemorySuppressionRepository(),
      apiKeys: new InMemoryApiKeyRepository(),
      webhookEvents: new InMemoryWebhookEventRepository(),
    },
    providers: [provider],
    recipientHmacKey: "disposable-test-hmac-key",
  };
  const to = "outpost-test@example.com";
  const message = { to, subject: "Test", text: "Synthetic message" };
  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", "none");
  const legacy = createOutpost({ ...options, encryption: readOutpostEncryption() });
  const first = await legacy.send({ ...message, idempotencyKey: "legacy-first" });
  const second = await legacy.send({ ...message, idempotencyKey: "legacy-second" });

  vi.stubEnv("OUTPOST_ML_KEM_KEY_ID", "test-key");
  vi.stubEnv("OUTPOST_ML_KEM_PUBLIC_KEY", publicKey.export({ format: "der", type: "spki" }).toString("base64"));
  vi.stubEnv("OUTPOST_ML_KEM_PRIVATE_KEY", privateKey.export({ format: "der", type: "pkcs8" }).toString("base64"));
  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", "ml-kem-768-transition");
  const transition = createOutpost({ ...options, encryption: readOutpostEncryption() });
  const fresh = await transition.send({ ...message, idempotencyKey: "fresh" });
  expect(await outbox.findById(first.id)).toMatchObject({ recipientSealed: { alg: "plain" } });
  expect(await outbox.findById(fresh.id)).toMatchObject({
    recipientSealed: { alg: ML_KEM_768_SUITE },
    bodySealed: { alg: ML_KEM_768_SUITE },
  });
  await transition.tickSend();
  expect(provider.sent).toHaveLength(3);

  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", "ml-kem-768");
  const strict = createOutpost({ ...options, encryption: readOutpostEncryption() });
  const plain = new NoopEncryptor();
  const input = {
    activeKeyId: "test-key",
    legacyOpeners: { plain, "aes-256-gcm": plain, "hybrid-rsa-aes-256-gcm": plain },
  };
  await expect(strict.migrateSeals(input)).resolves.toMatchObject({ migrated: 2, failed: 0 });
  await expect(strict.migrateSeals(input)).resolves.toMatchObject({ migrated: 0, failed: 0 });
  expect(await outbox.findById(second.id)).toMatchObject({
    recipientSealed: { alg: ML_KEM_768_SUITE },
    bodySealed: { alg: ML_KEM_768_SUITE },
  });
  await strict.send({ ...message, idempotencyKey: "strict" });
  await strict.tickSend();
  expect(provider.sent).toHaveLength(4);
});
