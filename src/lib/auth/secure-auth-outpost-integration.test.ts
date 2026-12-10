import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { OutpostEmailProvider } from "@tgoliveira/secure-auth/outpost";
import {
  accountSessions,
  passkeyCredentials,
  userPreferences,
  userTwoFactorSettings,
  users,
  webauthnBrokerOperations,
} from "@tgoliveira/secure-auth/drizzle/schema";

const SOURCE_COMMIT = "140a68792a96a19ddf2a17f2053679ad72f87bd9";

describe("vendored secure-auth and Outpost 2", () => {
  it("pins the Git source, Zod 4.6.7, and Outpost 2.1.1", () => {
    const packageJson = JSON.parse(
      readFileSync(resolve("vendor/secure-auth/package.json"), "utf8"),
    ) as {
      license: string;
      version: string;
      dependencies: { zod: string };
      peerDependencies: { "@tgoliveira/outpost": string };
      localPin: { sourceCommit: string; doNotPublish: boolean };
      devDependencies?: unknown;
    };
    const provenance = readFileSync(resolve("vendor/secure-auth/PROVENANCE.md"), "utf8");
    const appPackage = JSON.parse(readFileSync(resolve("package.json"), "utf8")) as {
      scripts: {
        "build:secure-auth": string;
        predev: string;
        "predb:generate": string;
        "predb:studio": string;
        pretypecheck: string;
        pretest: string;
        "pretest:coverage": string;
        prebuild: string;
      };
      devDependencies: { tsup: string };
    };

    expect(packageJson.license).toBe("MIT");
    expect(packageJson.version).toBe("0.13.0");
    expect(packageJson.dependencies.zod).toBe("4.6.7");
    expect(packageJson.peerDependencies["@tgoliveira/outpost"]).toBe("2.1.1");
    expect(packageJson.localPin.sourceCommit).toBe(SOURCE_COMMIT);
    expect(packageJson.localPin.doNotPublish).toBe(true);
    expect(packageJson.devDependencies).toBeUndefined();
    expect(provenance).toContain(SOURCE_COMMIT);
    expect(provenance).toContain("4.6.7");
    expect(provenance).toContain("scripts/build-secure-auth.mjs");
    expect(appPackage.devDependencies.tsup).toBe("8.5.1");
    expect(appPackage.scripts["build:secure-auth"]).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts.predev).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts["predb:generate"]).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts["predb:studio"]).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts.pretypecheck).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts.pretest).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts["pretest:coverage"]).toBe("node scripts/build-secure-auth.mjs");
    expect(appPackage.scripts.prebuild).toBe("node scripts/build-secure-auth.mjs");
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
