import "server-only";
import { JWT } from "google-auth-library";

type EventRow = { name: string; count: number };
type EventsReport =
  | { state: "unconfigured" } | { state: "unavailable" }
  | { state: "ready"; rows: EventRow[] };

type ReportRow = {
  dimensionValues?: { value?: string }[];
  metricValues?: { value?: string }[];
};

export async function getGa4EventsReport(): Promise<EventsReport> {
  const property = process.env.GA4_REPORTING_PROPERTY_ID?.trim();
  const credentials = process.env.GA4_REPORTING_CREDENTIALS;
  if (!property || !credentials) return { state: "unconfigured" };
  if (!/^\d+$/.test(property)) return { state: "unavailable" };

  try {
    const { client_email, private_key } = JSON.parse(credentials);
    if (typeof client_email !== "string" || typeof private_key !== "string") {
      return { state: "unavailable" };
    }
    const client = new JWT({
      email: client_email,
      key: private_key,
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    });
    const { data } = await client.request<{ rows?: ReportRow[] }>({
      url: `https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`,
      method: "POST",
      timeout: 5000,
      retry: false,
      data: {
        dateRanges: [{ startDate: "30daysAgo", endDate: "yesterday" }],
        dimensionFilter: { filter: { fieldName: "hostName", inListFilter: {
          values: ["www.tgoliveira11.tech", "tgoliveira11.tech"],
        } } },
        dimensions: [{ name: "eventName" }],
        metrics: [{ name: "eventCount" }],
        orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
        limit: "50",
      },
    });
    const rows = (data.rows ?? []).flatMap((row) => {
      const name = row.dimensionValues?.[0]?.value;
      const count = Number(row.metricValues?.[0]?.value);
      return name && Number.isSafeInteger(count) && count >= 0 ? [{ name, count }] : [];
    });
    return { state: "ready", rows };
  } catch {
    // Google errors can include request details. Keep credentials and tokens out of logs.
    return { state: "unavailable" };
  }
}
