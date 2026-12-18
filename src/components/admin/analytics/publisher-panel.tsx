import { publisherReport } from "@/modules/analytics/publisher-events";

export async function PublisherPanel() {
  if (process.env.ARTICLE_MCP_ENABLED !== "true" || process.env.AUTH_API_KEYS_ENABLED !== "true" ||
    process.env.ARTICLE_MCP_METRICS_ENABLED === "false") return null;
  const rows = await publisherReport();
  return (
    <section className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="text-lg font-semibold">Publisher MCP</h2>
      <p className="text-sm text-[var(--muted)]">
        Last 30 UTC days including today. Counts reflect actions, not unique articles.
        Submission types break down successful submit calls. Approval can precede scheduled visibility.
      </p>
      {!rows ? <p>Publisher metrics unavailable.</p> : !rows.length ? <p>No activity yet.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr><th>Event</th><th>Outcome</th><th className="text-right">Count</th></tr></thead>
            <tbody>{rows.map(row => (
              <tr className="border-t border-[var(--border)]" key={row.event + row.outcome}>
                <td className="py-2 pr-3">{row.event}</td><td>{row.outcome}</td>
                <td className="text-right tabular-nums">{row.count.toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
