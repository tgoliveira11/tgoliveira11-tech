import { afterEach, expect, it, vi } from "vitest";
import PublicLink, { disablePrefetch } from "./public-link";

afterEach(() => vi.unstubAllEnvs());

it("keeps opt-outs independent and respects an explicit opt-out", () => {
  for (const name of ["LINK", "SECONDARY", "TOPIC"]) vi.stubEnv("READER_" + name + "_PREFETCH", "");
  expect(PublicLink({ href: "/", prefetch: true }).props.prefetch).toBe(true);
  expect(PublicLink({ href: "/", prefetch: false }).props.prefetch).toBe(false);
  vi.stubEnv("READER_TOPIC_PREFETCH", "off");
  for (const href of ["/tags", "/tags/x", "/categories?q=a", { pathname: "/categories/foo" }]) {
    expect(disablePrefetch(href)).toBe(true);
  }
  expect(disablePrefetch("/tags-old")).toBe(false);
  vi.stubEnv("READER_SECONDARY_PREFETCH", "off");
  expect(disablePrefetch("/blog", true)).toBe(true);
  expect(disablePrefetch("/blog")).toBe(false);
  vi.stubEnv("READER_LINK_PREFETCH", "off");
  expect(disablePrefetch("/blog")).toBe(true);
});
