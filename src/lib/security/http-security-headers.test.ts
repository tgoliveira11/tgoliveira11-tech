import { describe, expect, it } from "vitest";
import { getContentSecurityPolicy, getSecurityHeaders } from "./http-security-headers";

describe("getSecurityHeaders", () => {
  it("includes baseline hardening headers", () => {
    const headers = getSecurityHeaders({ includeHsts: false });
    const keys = headers.map((header) => header.key);

    expect(keys).toContain("X-Content-Type-Options");
    expect(keys).toContain("Referrer-Policy");
    expect(keys).toContain("Permissions-Policy");
    expect(keys).toContain("X-Frame-Options");
  });

  it("adds HSTS only when enabled", () => {
    expect(getSecurityHeaders({ includeHsts: false }).some((h) => h.key === "Strict-Transport-Security")).toBe(
      false
    );
    expect(getSecurityHeaders({ includeHsts: true }).some((h) => h.key === "Strict-Transport-Security")).toBe(
      true
    );
  });
});

describe("getContentSecurityPolicy", () => {
  it("allows cached public scripts and limits external connections", () => {
    const policy = getContentSecurityPolicy();
    expect(policy).toContain("https://www.googletagmanager.com");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toContain("'unsafe-eval'");
  });

  it("requires a nonce for inline admin scripts", () => {
    const scriptPolicy = getContentSecurityPolicy("request-nonce").split("; ")
      .find((directive) => directive.startsWith("script-src"));
    expect(scriptPolicy).toBe("script-src 'self' 'nonce-request-nonce' 'strict-dynamic'");
  });
});
