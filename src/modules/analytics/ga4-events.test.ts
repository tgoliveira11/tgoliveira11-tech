import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JWT } from "google-auth-library";
import { getGa4EventsReport } from "./ga4-events";

const { request } = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("google-auth-library", () => ({
  JWT: vi.fn(function () { return { request }; }),
}));

describe("GA4 events report", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("GA4_REPORTING_PROPERTY_ID", "123456");
    vi.stubEnv("GA4_REPORTING_CREDENTIALS", JSON.stringify({
      client_email: "report@example.test",
      private_key: "fixture",
    }));
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each(["GA4_REPORTING_PROPERTY_ID", "GA4_REPORTING_CREDENTIALS"])(
    "avoids external requests when %s is missing", async (name) => {
      vi.stubEnv(name, undefined);
      await expect(getGa4EventsReport()).resolves.toEqual({ state: "unconfigured" });
      expect(JWT).not.toHaveBeenCalled();
    },
  );

  it.each(["{}", "invalid JSON"])("handles invalid reporting credentials", async (value) => {
    vi.stubEnv("GA4_REPORTING_CREDENTIALS", value);
    await expect(getGa4EventsReport()).resolves.toEqual({ state: "unavailable" });
    expect(request).not.toHaveBeenCalled();
  });

  it("rejects invalid property identifiers before making a request", async () => {
    vi.stubEnv("GA4_REPORTING_PROPERTY_ID", "G-TEST");
    await expect(getGa4EventsReport()).resolves.toEqual({ state: "unavailable" });
    expect(request).not.toHaveBeenCalled();
  });

  it("reads only aggregate event counts for the last 30 complete days", async () => {
    request.mockResolvedValue({ data: { rows: [
      { dimensionValues: [{ value: "recruiter_booking_click" }], metricValues: [{ value: "12" }] },
      { dimensionValues: [{ value: "github_cta_click" }], metricValues: [{ value: "-2" }] },
      {},
    ] } });
    await expect(getGa4EventsReport()).resolves.toEqual({
      state: "ready", rows: [{ name: "recruiter_booking_click", count: 12 }],
    });
    expect(JWT).toHaveBeenCalledWith(expect.objectContaining({
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    }));
    expect(request).toHaveBeenCalledWith(expect.objectContaining({
      url: "https://analyticsdata.googleapis.com/v1beta/properties/123456:runReport",
      method: "POST",
      data: expect.objectContaining({
        dateRanges: [{ startDate: "30daysAgo", endDate: "yesterday" }],
        dimensions: [{ name: "eventName" }],
        metrics: [{ name: "eventCount" }],
      }),
    }));
  });

  it("distinguishes an empty report from an API failure", async () => {
    request.mockResolvedValueOnce({ data: {} }).mockRejectedValueOnce(new Error("Unavailable"));
    await expect(getGa4EventsReport()).resolves.toEqual({ state: "ready", rows: [] });
    await expect(getGa4EventsReport()).resolves.toEqual({ state: "unavailable" });
  });
});
