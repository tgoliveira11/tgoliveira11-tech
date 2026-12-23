import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { SECURE_AUTH_PACKAGE_VERSION } from "@tgoliveira/secure-auth";
import { OutpostEmailProvider } from "@tgoliveira/secure-auth/outpost";
import {
  accountSessions,
  passkeyCredentials,
  userPreferences,
  userTwoFactorSettings,
  users,
  webauthnBrokerOperations,
} from "@tgoliveira/secure-auth/drizzle/schema";

describe("published Secure Auth and Outpost 2", () => {
  it("loads the pinned release with the site's dependency versions", () => {
    const lock = JSON.parse(readFileSync(resolve("package-lock.json"), "utf8"));
    const auth = lock.packages["node_modules/@tgoliveira/secure-auth"];
    expect(SECURE_AUTH_PACKAGE_VERSION).toBe("0.16.3");
    expect(lock.packages[""].dependencies["@tgoliveira/secure-auth"]).toBe(SECURE_AUTH_PACKAGE_VERSION);
    expect(auth.version).toBe(SECURE_AUTH_PACKAGE_VERSION);
    expect(auth.resolved).toBe(
      "https://registry.npmjs.org/@tgoliveira/secure-auth/-/secure-auth-0.16.3.tgz",
    );
    expect(auth.integrity).toMatch(/^sha512-/);
    expect(lock.packages["node_modules/@tgoliveira/outpost"].version).toBe("2.1.1");
    expect(lock.packages["node_modules/zod"].version).toBe("4.6.7");
    expect(lock.packages["node_modules/@tgoliveira/secure-auth/node_modules/zod"]).toBeUndefined();
  });

  it("keeps auth, session, MFA, and additive schema tables", () => {
    expect(users.email.name).toBe("email");
    expect(accountSessions.id.name).toBe("id");
    expect(userTwoFactorSettings.userId.name).toBe("user_id");
    expect(passkeyCredentials.counterRevision.name).toBe("counter_revision");
    expect(userPreferences.userId.name).toBe("user_id");
    expect(webauthnBrokerOperations.requestId.name).toBe("request_id");
  });

  it("forwards enqueue fields that Outpost 2 send accepts", async () => {
    const send = vi.fn(async () => ({
      id: "msg-1",
      state: "queued",
      idempotencyKey: "verify-email-token",
      deduplicated: false,
    }));
    const provider = new OutpostEmailProvider({ send } as never);

    await provider.send({
      idempotencyKey: "verify-email-token",
      to: "person@example.com",
      subject: "Verify your email",
      html: "<p>Verify</p>",
      text: "Verify",
      metadata: { template: "verify-email" },
    });

    expect(send).toHaveBeenCalledWith({
      idempotencyKey: "verify-email-token",
      to: "person@example.com",
      subject: "Verify your email",
      html: "<p>Verify</p>",
      text: "Verify",
      metadata: { template: "verify-email" },
    });
  });
});
