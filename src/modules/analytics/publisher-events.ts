import "server-only";
import { asc, gte, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { publisherDailyEvents as events } from "./analytics.schema";

// Only fixed server-side event names may cross the telemetry boundary.
const allowed = new Set([
  "initialize", "tools/list", "prompts/list", "write_article", "access_denied", "key_throttled",
  "key_created", "key_revoked", "review_approved", "review_rejected", "review_conflict",
  "articles_list", "articles_get", "articles_create", "articles_update", "articles_duplicate",
  "articles_preview", "articles_revisions", "articles_restore", "articles_submit", "articles_withdraw",
  "articles_taxonomy", "articles_create_term", "articles_upload_image", "articles_edit_image",
  "articles_remove_image", "image_part_staged", "submit_immediate", "submit_scheduled",
]);

type Outcome = "success" | "error" | "pending" | "approved" | "blocked";

export async function countPublisherEvent(event: string, outcome: Outcome = "success") {
  if (!allowed.has(event) || process.env.ARTICLE_MCP_ENABLED !== "true" ||
    process.env.AUTH_API_KEYS_ENABLED !== "true" || process.env.ARTICLE_MCP_METRICS_ENABLED === "false") return;
  try {
    await db.insert(events).values({ day: new Date().toISOString().slice(0, 10), event, outcome })
      .onConflictDoUpdate({
        target: [events.day, events.event, events.outcome],
        set: { count: sql`${events.count} + 1` },
      });
  } catch {
    // Telemetry must never turn a committed write into a failed request.
  }
}

export async function publisherReport() {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 29);
  try {
    const rows = await db.select({
      event: events.event, outcome: events.outcome, count: sql<number>`sum(${events.count})`.mapWith(Number),
    }).from(events).where(gte(events.day, since.toISOString().slice(0, 10)))
      .groupBy(events.event, events.outcome).orderBy(asc(events.event), asc(events.outcome));
    return rows.filter(row => allowed.has(row.event));
  } catch {
    return null;
  }
}
