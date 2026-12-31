import { expect, it, vi } from "vitest";

vi.mock("@/components/public/public-layout", () => ({ PublicLayout: () => null }));
vi.mock("@/components/public/public-page-frame", () => ({ PublicPageFrame: () => null }));
vi.mock("@/modules/public/settings-revision", () => ({ readSharedSettings: vi.fn() }));
vi.mock("@/modules/public/blog-config", () => ({
  resolveBlogConfig: (values: Map<string, string>) => ({ analyticsEnabled: values.get("analyticsEnabled") !== "false" }),
}));
import { readSharedSettings } from "@/modules/public/settings-revision";
import ConsultingLayout from "./layout";

it.each(["true", "false"])("respects verified settings with editorial projection %s and fails closed", async mode => {
  vi.stubEnv("READER_SETTINGS_NAMESPACE", "test");
  vi.stubEnv("READER_EDITORIAL_SETTINGS", mode);
  try {
    for (const value of ["true", "false", null]) {
      vi.mocked(readSharedSettings).mockResolvedValueOnce(value ? new Map([["analyticsEnabled", value]]) : null);
      const page = await ConsultingLayout({ children: null });
      expect(page.props.config.analyticsEnabled).toBe(value === "true");
    }
  } finally {
    vi.unstubAllEnvs();
  }
});
