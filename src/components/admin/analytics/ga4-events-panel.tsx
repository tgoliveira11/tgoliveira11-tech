import { getGa4EventsReport } from "@/modules/analytics/ga4-events";

export async function Ga4EventsPanel() {
  const report = await getGa4EventsReport();

  return (
    <section aria-labelledby="ga4-events-heading" className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 id="ga4-events-heading" className="text-lg font-semibold">Google Analytics events</h2>
      <p className="text-sm text-[var(--muted)]">
        Top 50 events by count over the last 30 complete days in the configured GA4 property.
        Recent events may take time to appear.
      </p>
      {report.state === "unconfigured" ? (
        <p className="text-sm">GA4 reporting is not configured.</p>
      ) : report.state === "unavailable" ? (
        <p className="text-sm">The GA4 report is unavailable. Verify property access and try again.</p>
      ) : report.rows.length === 0 ? (
        <p className="text-sm">GA4 returned no events for this period.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th scope="col" className="p-2 text-left">Event</th>
                <th scope="col" className="p-2 text-right">Count</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map(({ name, count }) => (
                <tr key={name} className="border-b border-[var(--border)] last:border-0">
                  <td className="break-all p-2">{name}</td>
                  <td className="p-2 text-right tabular-nums">{count.toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
