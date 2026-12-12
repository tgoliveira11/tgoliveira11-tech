import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { enqueueOutpostDeliveryCheck } from "./delivery-check";

const { send, session, owner } = vi.hoisted(() => ({
  send: vi.fn(),
  session: vi.fn(),
  owner: vi.fn(),
}));
vi.mock("@/lib/outpost/outpost", () => ({ getOutpost: () => ({ send }) }));
vi.mock("@/modules/admin/authorization", () => ({ requireAdminSession: session, isAdminEmail: owner }));
vi.mock("next/navigation", () => ({
  forbidden: () => { throw new Error("forbidden"); },
  redirect: () => undefined,
}));

beforeEach(() => {
  vi.clearAllMocks();
  session.mockResolvedValue({ user: { email: "owner@example.com" } });
  owner.mockReturnValue(true);
  vi.stubEnv("OUTPOST_DELIVERY_CHECK", "1");
  vi.stubEnv("OUTPOST_ENCRYPTION_MODE", "ml-kem-768");
  vi.stubEnv("OUTPOST_ML_KEM_KEY_ID", "test-key");
});
afterEach(() => vi.unstubAllEnvs());

it("queues a fixed, idempotent message to the signed-in owner", async () => {
  await enqueueOutpostDeliveryCheck();
  expect(send).toHaveBeenCalledWith(expect.objectContaining({
    to: "owner@example.com",
    idempotencyKey: "outpost-delivery-check:test-key",
  }));
});

it("rejects other admins and rejects requests when the flag is off", async () => {
  owner.mockReturnValue(false);
  await expect(enqueueOutpostDeliveryCheck()).rejects.toThrow("forbidden");
  owner.mockReturnValue(true);
  vi.stubEnv("OUTPOST_DELIVERY_CHECK", undefined);
  await expect(enqueueOutpostDeliveryCheck()).rejects.toThrow("forbidden");
  expect(send).not.toHaveBeenCalled();
});
