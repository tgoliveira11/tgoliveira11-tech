import {
  DrizzleApiKeyRepository,
  DrizzleAuditRepository,
  DrizzleOutboxRepository,
  DrizzleSuppressionRepository,
  DrizzleWebhookEventRepository,
  type OutpostDb,
} from "@tgoliveira/outpost/drizzle";

export function buildOutpostRepositories(outpostDb: OutpostDb) {
  return {
    outbox: new DrizzleOutboxRepository(outpostDb),
    suppressions: new DrizzleSuppressionRepository(outpostDb),
    audit: new DrizzleAuditRepository(outpostDb),
    apiKeys: new DrizzleApiKeyRepository(outpostDb),
    webhookEvents: new DrizzleWebhookEventRepository(outpostDb),
  };
}
